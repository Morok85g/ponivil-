import { CASTLE_ZONES, DEFAULT_PRESET_ID, DEFAULT_CASTLE_DECOR, getCastleZone, getCastleFason, getCastlePreset } from '../config/castleDecor.js';

// Состояние отделки замка (Этап 2a). Только данные + storage, без рендера.
const CastleStateImpl = (() => {
  const STORAGE_KEY = 'pony_castle_decor_v1';
  const VERSION = 1;

  function defaultZones() {
    const base = (typeof DEFAULT_CASTLE_DECOR !== 'undefined' && DEFAULT_CASTLE_DECOR) ? DEFAULT_CASTLE_DECOR : null;
    const out = {};
    const zones = (typeof CASTLE_ZONES !== 'undefined') ? CASTLE_ZONES : [];
    for (const z of zones) {
      const d = base && base[z.id] ? base[z.id] : { fason: null, color: null };
      out[z.id] = { fason: d.fason, color: d.color };
    }
    return out;
  }

  let state = { version: VERSION, zones: defaultZones() };

  function isValidZone(zoneId) {
    return !!(typeof getCastleZone === 'function' && getCastleZone(zoneId));
  }
  function isValidFason(zoneId, fasonId) {
    return !!(typeof getCastleFason === 'function' && getCastleFason(zoneId, fasonId));
  }

  function getZone(zoneId) {
    if (!isValidZone(zoneId)) return null;
    if (!state.zones[zoneId]) state.zones[zoneId] = { fason: null, color: null };
    return state.zones[zoneId];
  }

  function setFason(zoneId, fasonId) {
    if (!isValidZone(zoneId)) return false;
    if (!isValidFason(zoneId, fasonId)) return false;
    const z = getZone(zoneId);
    z.fason = fasonId;
    return true;
  }

  function setColor(zoneId, color) {
    if (!isValidZone(zoneId)) return false;
    if (typeof color !== 'string' || !color) return false;
    const z = getZone(zoneId);
    z.color = color;
    return true;
  }

  function applyPreset(presetId) {
    const preset = (typeof getCastlePreset === 'function') ? getCastlePreset(presetId) : null;
    if (!preset || !preset.zones) return false;
    const zones = (typeof CASTLE_ZONES !== 'undefined') ? CASTLE_ZONES : [];
    for (const z of zones) {
      const pz = preset.zones[z.id];
      if (!pz) continue;
      if (pz.fason && isValidFason(z.id, pz.fason)) {
        if (!state.zones[z.id]) state.zones[z.id] = { fason: null, color: null };
        state.zones[z.id].fason = pz.fason;
      }
      if (typeof pz.color === 'string' && pz.color) {
        if (!state.zones[z.id]) state.zones[z.id] = { fason: null, color: null };
        state.zones[z.id].color = pz.color;
      }
    }
    return true;
  }

  function resetToDefault() {
    state = { version: VERSION, zones: defaultZones() };
    const presetId = (typeof DEFAULT_PRESET_ID !== 'undefined') ? DEFAULT_PRESET_ID : null;
    if (presetId) applyPreset(presetId);
    return true;
  }

  function getSnapshot() {
    return { version: state.version, zones: JSON.parse(JSON.stringify(state.zones)) };
  }

  function loadFromStorage() {
    try {
      if (typeof localStorage === 'undefined') { resetToDefault(); return false; }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { resetToDefault(); saveToStorage(); return true; }
      const data = JSON.parse(raw);
      if (!data || data.version !== VERSION || typeof data.zones !== 'object') {
        resetToDefault(); saveToStorage(); return true;
      }
      const zones = (typeof CASTLE_ZONES !== 'undefined') ? CASTLE_ZONES : [];
      const next = defaultZones();
      for (const z of zones) {
        const dz = data.zones[z.id];
        if (!dz || typeof dz !== 'object') continue;
        if (dz.fason && isValidFason(z.id, dz.fason)) next[z.id].fason = dz.fason;
        if (typeof dz.color === 'string' && dz.color) next[z.id].color = dz.color;
      }
      state = { version: VERSION, zones: next };
      return true;
    } catch (e) {
      resetToDefault();
      try { saveToStorage(); } catch (e2) {}
      return false;
    }
  }

  function saveToStorage() {
    try {
      if (typeof localStorage === 'undefined') return false;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  // init default
  resetToDefault();

  return {
    getZone,
    setFason,
    setColor,
    applyPreset,
    resetToDefault,
    getSnapshot,
    loadFromStorage,
    saveToStorage,
  };
})();

export const CastleState = CastleStateImpl;
