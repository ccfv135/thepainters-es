// Motor de precios determinista para el presupuestador visual (A2). Función pura, sin I/O:
// toda la config viene inyectada, nada de fetch/D1/R2 aquí — así es testeable de verdad
// (ver tools/pricing.test.mjs).

const ALTURA_PARED_DEFECTO = 2.6;

/**
 * Deriva m² de pared a partir de la superficie declarada por el cliente. Acepta
 * dos formas, ambas válidas (spec §5.2): m² de pared directos, o una lista de
 * estancias con m² de suelo (+ altura opcional) de las que se deriva el perímetro
 * asumiendo una forma aproximadamente cuadrada — es una aproximación deliberada,
 * no una medición, y se refleja como supuesto explícito de cara al usuario.
 *
 * @param {object} surfaces
 * @param {number} [surfaces.wallM2] - m² de pared directos, si el usuario los conoce
 * @param {Array<{floorM2:number, height?:number}>} [surfaces.rooms] - estancias por m² de suelo
 * @returns {{ surfaceM2: number, assumptions: string[] }}
 */
export function derivarSuperficiePared(surfaces) {
  if (surfaces.wallM2 > 0) {
    return { surfaceM2: surfaces.wallM2, assumptions: [] };
  }
  const rooms = Array.isArray(surfaces.rooms) ? surfaces.rooms : [];
  if (rooms.length === 0) throw new Error('surfaces debe incluir wallM2 o al menos una estancia con floorM2');

  const assumptions = [];
  let alturaUsada = null;
  let total = 0;
  for (const room of rooms) {
    if (!(room.floorM2 > 0)) throw new Error('floorM2 debe ser mayor que 0 en cada estancia');
    const altura = room.height > 0 ? room.height : ALTURA_PARED_DEFECTO;
    if (!room.height) alturaUsada = ALTURA_PARED_DEFECTO;
    const perimetro = 4 * Math.sqrt(room.floorM2); // aproximación: estancia cuadrada
    total += perimetro * altura;
  }
  if (alturaUsada) assumptions.push(`Altura de techo estimada en ${alturaUsada.toFixed(2)} m`);
  assumptions.push('Superficie de pared estimada a partir de los m² de suelo, asumiendo una forma de estancia aproximadamente cuadrada');
  return { surfaceM2: Math.round(total * 10) / 10, assumptions };
}

/**
 * @param {object} input
 * @param {string} input.surfaceType - "interior_wall" | "facade" | "decorative"
 * @param {number} input.surfaceM2 - m² de pared a pintar (ya derivados, no de suelo)
 * @param {boolean} input.occupied - vivienda habitada durante la obra
 * @param {string} input.postalCode
 * @param {object} assessment - salida validada del VLM
 * @param {string} assessment.condition - "excelente" | "bueno" | "regular" | "malo"
 * @param {string[]} assessment.prep_required
 * @param {string} assessment.access_difficulty - "baja" | "media" | "alta"
 * @param {string[]} assessment.issues
 * @param {number} assessment.confidence - 0..1
 * @param {boolean|null} assessment.area_plausible
 * @param {object} pricingConfig - contenido de config/pricing.json
 */
export function calcularPresupuesto(input, assessment, pricingConfig) {
  const { surfaceType, surfaceM2, occupied, postalCode } = input;
  const { condition, prep_required = [], access_difficulty, issues = [], confidence, area_plausible } = assessment;

  const baseRate = pricingConfig.base_rates_m2[surfaceType];
  if (!baseRate) throw new Error(`surfaceType desconocido: ${surfaceType}`);
  if (!(surfaceM2 > 0)) throw new Error('surfaceM2 debe ser mayor que 0');

  const condMult = pricingConfig.condition_multiplier[condition] ?? 1;
  const accessMult = pricingConfig.access_multiplier[access_difficulty] ?? 1;
  const occupiedMult = occupied ? pricingConfig.occupied_home_multiplier : 1;

  const prepPerM2 = prep_required.reduce((sum, key) => sum + (pricingConfig.prep_add_m2[key] || 0), 0);
  const travel = pricingConfig.travel_by_postcode[postalCode] ?? pricingConfig.travel_by_postcode.default ?? 0;

  const pinturaMin = surfaceM2 * baseRate.min * condMult * accessMult * occupiedMult;
  const pinturaMax = surfaceM2 * baseRate.max * condMult * accessMult * occupiedMult;
  const prepTotal = surfaceM2 * prepPerM2;

  let subtotalMin = pinturaMin + prepTotal + travel;
  let subtotalMax = pinturaMax + prepTotal + travel;

  const minimumApplied = subtotalMin < pricingConfig.minimum_job;
  subtotalMin = Math.max(subtotalMin, pricingConfig.minimum_job);
  subtotalMax = Math.max(subtotalMax, pricingConfig.minimum_job);

  // El rango se ensancha cuanta menos confianza tenga el VLM: con confianza 1.0 el
  // ensanche es range_spread; con confianza 0.0, el doble.
  const spreadEfectivo = pricingConfig.range_spread * (2 - confidence);
  const rangeMinPreVat = subtotalMin * (1 - spreadEfectivo);
  const rangeMaxPreVat = subtotalMax * (1 + spreadEfectivo);

  const vat = 1 + pricingConfig.vat_rate;
  const rangeMin = Math.round(rangeMinPreVat * vat);
  const rangeMax = Math.round(rangeMaxPreVat * vat);

  const humedad = issues.includes('humedad');
  const areaFlag = area_plausible === false;
  const showPrice = confidence >= 0.5 && !humedad;

  const breakdown = [
    { label: `Pintura (${surfaceM2} m²)`, min: Math.round(pinturaMin), max: Math.round(pinturaMax) },
  ];
  for (const key of prep_required) {
    const rate = pricingConfig.prep_add_m2[key];
    if (rate) breakdown.push({ label: key, min: Math.round(surfaceM2 * rate), max: Math.round(surfaceM2 * rate) });
  }
  if (travel > 0) breakdown.push({ label: 'Desplazamiento', min: travel, max: travel });

  return {
    rangeMin,
    rangeMax,
    vatIncluded: true,
    breakdown,
    minimumApplied,
    showPrice,
    flags: { areaFlag, humedad },
    pricingVersion: pricingConfig.version,
  };
}
