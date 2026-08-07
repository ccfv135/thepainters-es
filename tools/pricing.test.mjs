import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularPresupuesto, derivarSuperficiePared } from '../functions/lib/pricing.js';

const pricingConfig = {
  version: 'test',
  base_rates_m2: { interior_wall: { min: 6.5, max: 9.0 }, facade: { min: 11.0, max: 16.0 } },
  condition_multiplier: { excelente: 1.0, bueno: 1.08, regular: 1.25, malo: 1.5 },
  prep_add_m2: { alisado: 7.0, tratamiento_humedad: 9.0 },
  access_multiplier: { baja: 1.0, media: 1.15, alta: 1.35 },
  occupied_home_multiplier: 1.1,
  minimum_job: 450,
  travel_by_postcode: { '03189': 0, default: 90 },
  range_spread: 0.15,
  vat_rate: 0.21,
};

const baseAssessment = {
  condition: 'bueno',
  prep_required: [],
  access_difficulty: 'baja',
  issues: [],
  confidence: 0.9,
  area_plausible: true,
};

test('cálculo base: interior en buen estado, sin extras', () => {
  const r = calcularPresupuesto(
    { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' },
    baseAssessment,
    pricingConfig
  );
  assert.ok(r.showPrice);
  assert.ok(r.rangeMin < r.rangeMax);
  // 60 * 6.5 * 1.08 = 421.2 antes de ensanche/IVA -> queda por debajo del mínimo de obra en el extremo bajo
  assert.ok(r.rangeMin > 0);
});

test('se aplica el suelo de obra mínima cuando el cálculo queda por debajo', () => {
  const r = calcularPresupuesto(
    { surfaceType: 'interior_wall', surfaceM2: 5, occupied: false, postalCode: '03189' },
    baseAssessment,
    pricingConfig
  );
  assert.equal(r.minimumApplied, true);
});

test('el rango se ensancha cuando la confianza del VLM es baja', () => {
  const input = { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' };
  const alta = calcularPresupuesto(input, { ...baseAssessment, confidence: 0.95 }, pricingConfig);
  const baja = calcularPresupuesto(input, { ...baseAssessment, confidence: 0.5 }, pricingConfig);
  const anchoAlta = alta.rangeMax - alta.rangeMin;
  const anchoBaja = baja.rangeMax - baja.rangeMin;
  assert.ok(anchoBaja > anchoAlta, `esperado ${anchoBaja} > ${anchoAlta}`);
});

test('humedad en issues suprime el precio', () => {
  const r = calcularPresupuesto(
    { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' },
    { ...baseAssessment, issues: ['humedad'] },
    pricingConfig
  );
  assert.equal(r.showPrice, false);
  assert.equal(r.flags.humedad, true);
});

test('confianza por debajo de 0.5 suprime el precio aunque no haya humedad', () => {
  const r = calcularPresupuesto(
    { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' },
    { ...baseAssessment, confidence: 0.3 },
    pricingConfig
  );
  assert.equal(r.showPrice, false);
});

test('area_plausible=false levanta el flag areaFlag sin suprimir el precio por sí solo', () => {
  const r = calcularPresupuesto(
    { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' },
    { ...baseAssessment, area_plausible: false },
    pricingConfig
  );
  assert.equal(r.flags.areaFlag, true);
  assert.equal(r.showPrice, true);
});

test('multiplicador de estado: malo encarece más que bueno', () => {
  const input = { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' };
  const bueno = calcularPresupuesto(input, { ...baseAssessment, condition: 'bueno' }, pricingConfig);
  const malo = calcularPresupuesto(input, { ...baseAssessment, condition: 'malo' }, pricingConfig);
  assert.ok(malo.rangeMax > bueno.rangeMax);
});

test('multiplicador de acceso difícil encarece el resultado', () => {
  const input = { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' };
  const facil = calcularPresupuesto(input, { ...baseAssessment, access_difficulty: 'baja' }, pricingConfig);
  const dificil = calcularPresupuesto(input, { ...baseAssessment, access_difficulty: 'alta' }, pricingConfig);
  assert.ok(dificil.rangeMax > facil.rangeMax);
});

test('preparación (alisado) añade una partida al desglose y sube el precio', () => {
  const input = { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' };
  const sinPrep = calcularPresupuesto(input, baseAssessment, pricingConfig);
  const conPrep = calcularPresupuesto(input, { ...baseAssessment, prep_required: ['alisado'] }, pricingConfig);
  assert.ok(conPrep.rangeMax > sinPrep.rangeMax);
  assert.ok(conPrep.breakdown.some(b => b.label === 'alisado'));
});

test('desplazamiento por código postal fuera de zona se suma al precio', () => {
  const input = { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' };
  const cerca = calcularPresupuesto(input, baseAssessment, pricingConfig);
  const lejos = calcularPresupuesto({ ...input, postalCode: '28001' }, baseAssessment, pricingConfig);
  assert.ok(lejos.rangeMax > cerca.rangeMax);
  assert.ok(lejos.breakdown.some(b => b.label === 'Desplazamiento' && b.min === 90));
});

test('vivienda ocupada aplica su recargo', () => {
  const base = { surfaceType: 'interior_wall', surfaceM2: 60, postalCode: '03189' };
  const libre = calcularPresupuesto({ ...base, occupied: false }, baseAssessment, pricingConfig);
  const ocupada = calcularPresupuesto({ ...base, occupied: true }, baseAssessment, pricingConfig);
  assert.ok(ocupada.rangeMax > libre.rangeMax);
});

test('el resultado incluye IVA (rangeMax es notablemente mayor que la suma bruta del desglose)', () => {
  const r = calcularPresupuesto(
    { surfaceType: 'interior_wall', surfaceM2: 60, occupied: false, postalCode: '03189' },
    baseAssessment,
    pricingConfig
  );
  const brutoMax = r.breakdown.reduce((s, b) => s + b.max, 0);
  assert.ok(r.rangeMax >= brutoMax, 'el rango con IVA no debería ser menor que el bruto del desglose');
});

test('derivarSuperficiePared: usa wallM2 directo si se declara', () => {
  const r = derivarSuperficiePared({ wallM2: 50 });
  assert.equal(r.surfaceM2, 50);
  assert.equal(r.assumptions.length, 0);
});

test('derivarSuperficiePared: deriva de m² de suelo con altura por defecto', () => {
  const r = derivarSuperficiePared({ rooms: [{ floorM2: 25 }] });
  // perímetro de una estancia cuadrada de 25 m² = 4*5=20m; pared = 20*2.6 = 52
  assert.equal(r.surfaceM2, 52);
  assert.ok(r.assumptions.some(a => a.includes('2.60')));
});

test('derivarSuperficiePared: suma varias estancias y respeta la altura declarada', () => {
  const r = derivarSuperficiePared({ rooms: [{ floorM2: 25, height: 3 }, { floorM2: 9 }] });
  // sala 1: perim 20 * 3 = 60 ; sala 2: perim 12 * 2.6 = 31.2 -> total 91.2
  assert.equal(r.surfaceM2, 91.2);
});

test('derivarSuperficiePared: sin wallM2 ni estancias, lanza error', () => {
  assert.throws(() => derivarSuperficiePared({}));
});

test('surfaceType desconocido lanza error explícito', () => {
  assert.throws(() => {
    calcularPresupuesto(
      { surfaceType: 'inventado', surfaceM2: 60, occupied: false, postalCode: '03189' },
      baseAssessment,
      pricingConfig
    );
  }, /surfaceType desconocido/);
});
