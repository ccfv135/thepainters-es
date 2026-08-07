(function () {
  "use strict";

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  function initContactMap() {
    var el = document.querySelector("[data-contact-map]");
    if (!el || !window.L) return;

    var brand = window.__BRAND__ || {};
    var lat = (brand.contact && brand.contact.lat) || 37.9361442;
    var lng = (brand.contact && brand.contact.lng) || -0.7359259;

    var latInput = document.querySelector("[data-map-lat]");
    var lngInput = document.querySelector("[data-map-lng]");

    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "marker-icon-2x.png",
      iconUrl: "marker-icon.png",
      shadowUrl: "marker-shadow.png"
    });

    var map = L.map(el, { scrollWheelZoom: false }).setView([lat, lng], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18
    }).addTo(map);

    var marker = L.marker([lat, lng], { draggable: true }).addTo(map);

    function updateInputs(latlng) {
      if (latInput) latInput.value = latlng.lat.toFixed(6);
      if (lngInput) lngInput.value = latlng.lng.toFixed(6);
    }
    updateInputs(marker.getLatLng());

    marker.on("dragend", function () {
      updateInputs(marker.getLatLng());
    });

    map.on("click", function (e) {
      marker.setLatLng(e.latlng);
      updateInputs(e.latlng);
    });

    setTimeout(function () { map.invalidateSize(); }, 300);
  }

  function boot() {
    safe(initContactMap, "initContactMap");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
