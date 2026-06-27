import data from './atsmData.json'

export const META = data.meta

// Tolerance for the "within limit" badge on the invoice variance.
// Derived from project requirement (not from the Excel sheet) — change here if the
// spec tolerance differs.  ASSUMPTION: ±5.0 kg/m³.
export const VARIANCE_LIMIT = 5.0

const { minTemp, maxTemp, tempStep, minDensity, maxDensity } = data.meta

// Number -> table key.  The JSON keys are produced with the shortest decimal form
// (e.g. "5", "5.25", "5.5", "5.75").  JS Number#toString yields the same form,
// so a parsed numeric temperature maps directly onto a key.
function tempKey(t) {
  return Number(t).toString()
}

// Returns ~0 remainder check that tolerates floating-point noise.
function isMultipleOf(value, step) {
  const ratio = value / step
  return Math.abs(ratio - Math.round(ratio)) < 1e-6
}

/**
 * Look up the corrected density @ 15°C for an observed density and temperature.
 * Pure table lookup — inputs are constrained to the grid the Excel sheet defines
 * (temperature in 0.25 steps, density in whole numbers), so no interpolation.
 *
 * @returns {{ ok: true, corrected: number } | { ok: false, error: string }}
 */
export function lookupCorrectedDensity(observedDensity, observedTemp) {
  if (!Number.isFinite(observedDensity) || !Number.isFinite(observedTemp)) {
    return { ok: false, error: 'Enter valid numeric values.' }
  }

  if (!Number.isInteger(observedDensity)) {
    return { ok: false, error: 'Observed density must be a whole number.' }
  }
  if (observedDensity < minDensity || observedDensity > maxDensity) {
    return { ok: false, error: `Observed density must be between ${minDensity} and ${maxDensity} kg/m³.` }
  }

  if (observedTemp < minTemp || observedTemp > maxTemp) {
    return { ok: false, error: `Temperature must be between ${minTemp} and ${maxTemp} °C.` }
  }
  if (!isMultipleOf(observedTemp, tempStep)) {
    return { ok: false, error: 'Temperature must be in increments of .00, .25, .50 or .75.' }
  }

  const row = data.table[tempKey(observedTemp)]
  if (!row) {
    return { ok: false, error: 'Temperature not found in reference table.' }
  }

  const corrected = row[observedDensity - minDensity]
  if (corrected === undefined || corrected === null) {
    return { ok: false, error: 'No reference value for this combination.' }
  }

  return { ok: true, corrected }
}

/**
 * Variance of the invoice density against the corrected density.
 * Positive = corrected density is higher than the invoiced figure.
 */
export function invoiceVariance(corrected, invoiceDensity) {
  const variance = corrected - invoiceDensity
  return {
    variance,
    withinLimit: Math.abs(variance) <= VARIANCE_LIMIT,
  }
}
