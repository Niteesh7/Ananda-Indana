import { useState } from 'react'
import { lookupCorrectedDensity, invoiceVariance, META, VARIANCE_LIMIT } from './lookup'

const emptyForm = { invoice: '', observed: '', temp: '' }

export default function App() {
  const [form, setForm] = useState(emptyForm)
  const [result, setResult] = useState(null) // { corrected, variance, withinLimit, hasInvoice }
  const [error, setError] = useState('')

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  function handleCalculate(e) {
    e.preventDefault()
    setError('')
    setResult(null)

    const observed = Number(form.observed)
    const temp = Number(form.temp)

    if (form.observed.trim() === '' || form.temp.trim() === '') {
      setError('Observed density and temperature are required.')
      return
    }

    const lookup = lookupCorrectedDensity(observed, temp)
    if (!lookup.ok) {
      setError(lookup.error)
      return
    }

    const hasInvoice = form.invoice.trim() !== ''
    const invoice = Number(form.invoice)
    const variance = hasInvoice && Number.isFinite(invoice)
      ? invoiceVariance(lookup.corrected, invoice)
      : null

    setResult({
      corrected: lookup.corrected,
      hasInvoice: variance !== null,
      variance: variance?.variance,
      withinLimit: variance?.withinLimit,
    })
  }

  function handleReset() {
    setForm(emptyForm)
    setResult(null)
    setError('')
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand-left">
          <span className="logo-mark" aria-hidden="true">IO</span>
          <div className="brand-text">
            <span className="brand-name">IndianOil</span>
            <span className="brand-tag">The Energy Of India</span>
          </div>
          <h1 className="app-title">53B Density Correction Tool &amp; UG Tank-Dip Tool</h1>
        </div>
        <div className="brand-right">Anand Indhana</div>
      </header>

      <main className="content">
        <div className="grid">
          {/* Inputs */}
          <section className="card">
            <div className="card-head card-head--blue">Inputs</div>
            <form className="card-body" onSubmit={handleCalculate}>
              <label className="field">
                <span className="field-label">Invoice Density (kg/m³)</span>
                <input
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="Example: 742.50"
                  value={form.invoice}
                  onChange={update('invoice')}
                />
                <span className="field-hint">Enter invoice density</span>
              </label>

              <label className="field">
                <span className="field-label">Observed Density (kg/m³)</span>
                <input
                  type="number"
                  step="1"
                  inputMode="numeric"
                  placeholder="Enter observed density"
                  value={form.observed}
                  onChange={update('observed')}
                />
                <span className="field-hint">
                  Whole numbers only ({META.minDensity} – {META.maxDensity})
                </span>
              </label>

              <label className="field">
                <span className="field-label">Observed Temperature (°C)</span>
                <input
                  type="number"
                  step="0.25"
                  inputMode="decimal"
                  placeholder="Example: 31.25"
                  value={form.temp}
                  onChange={update('temp')}
                />
                <span className="field-hint">Allowed increments: .00, .25, .50, .75</span>
              </label>

              {error && <p className="error">{error}</p>}

              <div className="actions">
                <button type="submit" className="btn btn--primary">⊕ Calculate</button>
                <button type="button" className="btn btn--ghost" onClick={handleReset}>↻ Reset</button>
              </div>
            </form>
          </section>

          {/* Result */}
          <section className="card">
            <div className="card-head card-head--orange">Result</div>
            <div className="card-body result-body">
              <h2 className="result-title">CORRECTED DENSITY @ {META.correctedAt}°C</h2>

              {result ? (
                <>
                  <div className="result-value">{result.corrected.toFixed(2)}</div>
                  <div className="result-unit">kg/m³</div>

                  {result.hasInvoice && (
                    <>
                      <hr className="divider" />
                      <div className="variance-label">Invoice Variance</div>
                      <div className={`variance-value ${result.withinLimit ? 'ok' : 'over'}`}>
                        {result.variance >= 0 ? '+' : ''}
                        {result.variance.toFixed(2)} kg/m³
                      </div>
                      <div className="variance-badge">
                        {result.withinLimit ? 'WITHIN LIMIT' : 'OVER LIMIT'}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <p className="result-placeholder">Enter values and press Calculate.</p>
              )}
            </div>
          </section>
        </div>

        {/* Valid inputs reference */}
        <section className="card valid-card">
          <div className="valid-title">Valid Inputs</div>
          <div className="valid-grid">
            <div>
              <div className="valid-head">Density Range</div>
              <div className="valid-val">{META.minDensity} – {META.maxDensity} kg/m³</div>
            </div>
            <div>
              <div className="valid-head">Temperature Range</div>
              <div className="valid-val">
                {META.minTemp.toFixed(2)} – {META.maxTemp.toFixed(2)} °C
              </div>
            </div>
            <div>
              <div className="valid-head">Allowed Increments</div>
              <div className="valid-val">0.00 • 0.25 • 0.50 • 0.75</div>
            </div>
            <div>
              <div className="valid-head">Variance Limit</div>
              <div className="valid-val">± {VARIANCE_LIMIT.toFixed(2)} kg/m³</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        IndianOil • ASTM Density Correction Lookup Tool
      </footer>
    </div>
  )
}
