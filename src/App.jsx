import { useEffect, useState } from 'react'

const API_URL = 'http://localhost:5001/api'

const format = (v, decimals = 2) => {
  if (v === '' || v === null || v === undefined) return ''
  const cleaned = String(v).replace(/,/g, '')
  if (Number.isNaN(Number(cleaned))) return ''
  return Number(cleaned).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export default function App() {
  const rateOptions = ['4.0', '4.25', '4.5', '4.75', '5.0', '5.25', '5.5', '5.75', '6.0']
  const funeralCoverOptions = ['5', '6', '7', '8', '9', '10']

  const [clientName, setClientName] = useState('')
  const [brokerName, setBrokerName] = useState('')
  const [totalLoans, setTotalLoans] = useState('')
  const [members, setMembers] = useState('')
  const [lastExpensePerMember, setLastExpensePerMember] = useState('')
  const [creditRate, setCreditRate] = useState('')
  const [funeralRate, setFuneralRate] = useState('')
  const [avgDurationDays, setAvgDurationDays] = useState('')
  const [prorataSumAssured, setProrataSumAssured] = useState('')
  const [prorataRate, setProrataRate] = useState('')
  const [prorataDays, setProrataDays] = useState('')
  const [preparedBy, setPreparedBy] = useState('')
  const [res, setRes] = useState({})

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [])

  const parseNumeric = (value) => {
    if (value === '' || value === null || value === undefined) return 0
    return Number(String(value).replace(/,/g, '')) || 0
  }

  const handleNumericInput = (value, setter) => {
    const digits = String(value).replace(/[^\d]/g, '')
    if (!digits) {
      setter('')
      return
    }
    setter(Number(digits).toLocaleString('en-US'))
  }

  useEffect(() => {
    const run = async () => {
      const response = await fetch(`${API_URL}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalLoans: parseNumeric(totalLoans),
          noOfMembers: parseNumeric(members),
          lastExpense: parseNumeric(lastExpensePerMember),
          ratePerMille: parseNumeric(creditRate),
          groupFuneralCover: parseNumeric(funeralRate),
          averageDurationDays: avgDurationDays || 0,
          prorataSumAssured: prorataSumAssured || 0,
          prorataRate: prorataRate || 0,
          prorataDurationDays: prorataDays || 0,
        }),
      })
      const data = await response.json()
      setRes(data)
    }
    run().catch(() => setRes({}))
  }, [totalLoans, members, lastExpensePerMember, creditRate, funeralRate, avgDurationDays, prorataSumAssured, prorataRate, prorataDays])

  const openSlip = async () => {
    const requiredFields = [
      clientName,
      brokerName,
      totalLoans,
      members,
      lastExpensePerMember,
      creditRate,
      funeralRate,
      preparedBy,
    ]

    const hasEmptyRequired = requiredFields.some((v) => v === '' || v === null || v === undefined)
    if (hasEmptyRequired) {
      alert('Please fill in all required fields before generating the quotation.')
      return
    }

    const qRes = await fetch(`${API_URL}/generate-quotation-number`)
    const qData = await qRes.json()
    const dt = new Date()
    const d = `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`
    const formattedTotalPremium = `KES ${format(res.totalPremium || 0, 0)}`
    const formattedLoans = format(totalLoans, 0)
    const formattedMembers = format(members, 0)
    const formattedLastExpense = format(lastExpensePerMember, 0)
    const formattedLeSum = res.leSumAssured || ''
    const formattedFcl = format(res.fcl || 0, 0)
    const w = window.open('', '_blank')
    if (!w) return
    w.document.write(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Group Life Quotation - ${clientName || 'Client'}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      padding: 50px;
      background: linear-gradient(135deg, #f5fbf7 0%, #e8f5e9 100%);
      color: #1a1a1a;
      line-height: 1.7;
    }
    .quotation-container {
      max-width: 1100px;
      margin: 0 auto;
      background: white;
      padding: 50px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1), 0 8px 24px rgba(0, 0, 0, 0.06);
      border-radius: 16px;
      border: 1px solid rgba(21, 87, 36, 0.1);
      animation: qFadeIn 0.5s ease-out;
    }
    .quotation-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 40px;
      padding-bottom: 25px;
      border-bottom: 4px solid #155724;
    }
    .quotation-logo { display: flex; align-items: center; gap: 20px; }
    .logo-icon {
      width: 120px; height: 120px; display: flex; align-items: center; justify-content: center;
      border-radius: 8px; overflow: hidden; flex-shrink: 0;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }
    .logo-icon img { width: 100%; height: 100%; object-fit: contain; display: block; }
    .logo-text h2 { color: #155724; font-size: 2rem; margin: 0 0 8px 0; font-weight: 800; }
    .logo-text p { color: #666; font-size: 1rem; margin: 0; font-style: italic; }
    .quotation-info {
      text-align: right;
      background: linear-gradient(135deg, #f8f9fa 0%, #f1f3f5 100%);
      padding: 20px 25px;
      border-radius: 12px;
    }
    .quotation-info p { margin: 8px 0; color: #2d5a3d; font-size: 1.05rem; font-weight: 600; }
    .quotation-section { margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid rgba(21, 87, 36, 0.1); }
    .quotation-section:last-child { border-bottom: none; }
    .quotation-section { animation: qFadeInUp 0.5s ease-out; animation-fill-mode: both; }
    .quotation-section:nth-of-type(1) { animation-delay: 0.05s; }
    .quotation-section:nth-of-type(2) { animation-delay: 0.1s; }
    .quotation-section:nth-of-type(3) { animation-delay: 0.15s; }
    .quotation-section:nth-of-type(4) { animation-delay: 0.2s; }
    .quotation-section:nth-of-type(5) { animation-delay: 0.25s; }
    .quotation-section:nth-of-type(6) { animation-delay: 0.3s; }
    .quotation-section h3 {
      color: #155724; font-size: 1.7rem; font-weight: 800; text-align: center;
      margin-bottom: 20px; text-transform: uppercase; letter-spacing: 1px;
    }
    .quotation-section h4 { color: #1e7e34; font-size: 1.2rem; font-weight: 700; margin-bottom: 15px; }
    .quotation-section p { margin: 10px 0; }
    .quotation-table { width: 100%; border-collapse: collapse; margin: 20px 0; border: 1px solid rgba(0, 0, 0, 0.08); }
    .quotation-table th {
      background: linear-gradient(135deg, #155724 0%, #1e7e34 50%, #2e7d32 100%);
      color: white; padding: 12px; text-align: left; font-weight: 700;
      border-right: 1px solid rgba(255, 255, 255, 0.25);
    }
    .quotation-table td {
      padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.06); background: #fff;
      border-right: 1px solid rgba(0, 0, 0, 0.12);
    }
    .quotation-table th:last-child, .quotation-table td:last-child { border-right: none; }
    .quotation-table tbody tr { transition: background-color 0.2s ease; }
    .quotation-table tbody tr:hover { background: #f3faf4; }
    .scope-list { padding-left: 24px; line-height: 1.8; }
    .scope-list li { margin-bottom: 8px; }
    .scope-list ul { margin-top: 8px; padding-left: 22px; list-style-type: lower-alpha; }
    @keyframes qFadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes qFadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    @media (max-width: 900px) {
      body { padding: 16px; }
      .quotation-container { padding: 18px; border-radius: 10px; }
      .quotation-header { flex-direction: column; gap: 12px; align-items: center; text-align: center; }
      .quotation-logo { flex-direction: column; gap: 10px; }
      .logo-icon { width: 82px; height: 82px; }
      .logo-text h2 { font-size: 1.2rem; }
      .quotation-info { width: 100%; text-align: center; padding: 10px 12px; }
      .quotation-section h3 { font-size: 1.15rem; letter-spacing: 0.5px; }
      .quotation-section h4 { font-size: 1rem; }
      .quotation-table { display: block; overflow-x: auto; -webkit-overflow-scrolling: touch; white-space: nowrap; }
      .quotation-table th, .quotation-table td { font-size: 0.9rem; padding: 9px; }
      .scope-list { padding-left: 18px; }
      .scope-list li { font-size: 0.92rem; }
    }
  </style>
</head>
<body>
  <div class="quotation-container">
    <div class="quotation-header">
      <div class="quotation-logo">
        <div class="logo-icon">
          <img src="/dist/assets/logo.png" alt="The Monarch Insurance Logo" onerror="this.style.display='none'">
        </div>
        <div class="logo-text">
          <h2>The Monarch Insurance</h2>
          <p>A friend for life.</p>
        </div>
      </div>
      <div class="quotation-info">
        <p><strong>Date:</strong> ${d}</p>
        <p><strong>Quotation No:</strong> ${qData.quotationNumber || ''}</p>
      </div>
    </div>

    <div class="quotation-section">
      <h3>CREDIT LIFE QUOTATION SLIP</h3>
    </div>

    <div class="quotation-section">
      <p><strong>To:</strong> ${brokerName || ''}</p>
      <p><strong>Client Details:</strong> ${clientName || ''}</p>
      <p><strong>Total Credit Loans:</strong> Kes. <strong>${formattedLoans}</strong></p>
      <p><strong>No. of Members:</strong> <strong>${formattedMembers}</strong></p>
      <p><strong>Last Expense (Spouse):</strong> N/A</p>
      <p><strong>Last Expense (Dependants):</strong> N/A</p>
      <p><strong>Profit Share:</strong> Without Profit</p>
    </div>

    <div class="quotation-section">
      <h4>PROVISION OF GROUP LIFE & GROUP PERSONAL ACCIDENT FOR ${clientName || ''}</h4>
      <table class="quotation-table">
        <thead>
          <tr>
            <th>Risk Class</th>
            <th>Benefit Type</th>
            <th>Level of Cover</th>
            <th>Sum Assured</th>
            <th>Premium</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td rowspan="3">Group Life Assurance - illness & Natural Risks<br>LOANS BALANCE</td>
            <td>Death</td>
            <td>1 x Outstanding Loan excluding Arrears</td>
            <td><strong>${formattedLoans}</strong></td>
            <td rowspan="3"><strong>${formattedTotalPremium}</strong></td>
          </tr>
          <tr>
            <td>Permanent & Total Disability(Accelerated)</td>
            <td>1 x Outstanding Loan excluding Arrears</td>
            <td><strong>${formattedLoans}</strong></td>
          </tr>
          <tr>
            <td>Funeral Expense</td>
            <td><strong>KES ${formattedLastExpense}</strong></td>
            <td><strong>${formattedLeSum}</strong></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="quotation-section">
      <h4>SCOPE OF COVER</h4>
      <ol class="scope-list">
        <li>Death arising from Accident, illnessand Natural Risks will be payable on outstanding loan balance.</li>
        <li>Permanent & Total Disability arising from Accident, illnessand Natural Risks will be payable on outstanding loan balance</li>
        <li>This cover contains Terrorism and Political Violence Cover at NO EXTRA COST</li>
        <li>Incase of variation on Claims Settlement, we provided credits or debits advises, whichever is favorable at that point in time</li>
        <li>Free Cover Limit of <strong>${formattedFcl}/=</strong></li>
        <li>Cover on 24 hours worldwide basis domestic and international terrain</li>
        <li>Age Limit: 18 - 70 Years for Principle Members on entry</li>
        <li>No exclusion on HIV/AIDS, passive war, terrorism, Invasion, Act of Foreign Enemy, Hostility or Warlike operation, Civil War, Rebellion, Revolution, Insurrection, Military or usurped power or popular rising martial law, strike, riot, civil commotion or mutiny.</li>
        <li>We cover passive risk of terrorism and political risks at no additional costs</li>
        <li>The quote is subject to variation depending on the submission of data, medicals, and financial underwriting for the insured.</li>
      </ol>
    </div>

    <div class="quotation-section">
      <h4>CLAIMS PROCEDURES</h4>
      <ol class="scope-list">
        <li>A completed claim form, burial permit and copy of ID will be required for settlement of Funeral Claims within 48hours</li>
        <li>Death and Critical Illness claims will be settled within 5 days upon submission of the required documents</li>
        <li><strong>Death Claim:</strong>
          <ol type="a">
            <li>Original death certificate</li>
            <li>Letter of surrender of ID Card</li>
            <li>Duly completed Monarch claim form</li>
            <li>Loan statement</li>
          </ol>
        </li>
        <li><strong>Permanent & Total Disability Claim:</strong>
          <ol type="a">
            <li>Medicals from the member's personal doctor confirming the member's disability</li>
            <li>Duly completed Monarch claim form</li>
            <li>Independent opinion of Monarch's appointed doctor to validate disability.</li>
            <li>Loan statement</li>
          </ol>
        </li>
      </ol>
    </div>

    <div class="quotation-section">
      <p><strong>Prepared by:</strong> ${preparedBy || 'N/A'}</p>
      <p><strong>Signed for and behalf of:</strong> The Monarch Insurance Company Ltd</p>
      <p><strong>Department:</strong> Life and Pensions Department</p>
    </div>
  </div>
</body>
</html>
    `)
    w.document.close()
  }

  return (
    <div className="app">
      <div className="container">
        <div className="form-header-with-logo">
          <div className="form-logo">
            <img src="/dist/assets/logo.png" alt="The Monarch Insurance Logo" />
          </div>
          <h1>Group Life Insurance Quotation</h1>
        </div>

        <form className="quotation-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-section">
            <h2>Basic Information</h2>
            <div className="form-row">
              <div className="form-group blue-input"><label>Product</label><input type="text" value="Group Life" readOnly className="readonly" /></div>
              <div className="form-group yellow-input"><label>Client Name</label><input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} /></div>
              <div className="form-group yellow-input"><label>Broker Name</label><input type="text" value={brokerName} onChange={(e) => setBrokerName(e.target.value)} /></div>
            </div>
          </div>

          <div className="form-section">
            <h2>Summary Statistics</h2>
            <div className="form-row">
              <div className="form-group yellow-input"><label>Total Loans</label><input type="text" inputMode="numeric" value={totalLoans} onChange={(e) => handleNumericInput(e.target.value, setTotalLoans)} /></div>
              <div className="form-group yellow-input"><label>No. of Members</label><input type="text" inputMode="numeric" value={members} onChange={(e) => handleNumericInput(e.target.value, setMembers)} /></div>
            </div>
          </div>

          <div className="form-section">
            <h2>Policy Type</h2>
            <div className="form-row">
              <div className="form-group blue-input"><label>Type</label><input type="text" value="Without Profit" readOnly className="readonly" /></div>
              <div className="form-group yellow-input"><label>Last Expense (Main Member)</label><input type="text" inputMode="numeric" value={lastExpensePerMember} onChange={(e) => handleNumericInput(e.target.value, setLastExpensePerMember)} /></div>
              <div className="form-group blue-input"><label>Last Expense Type</label><input type="text" value="Standalone" readOnly className="readonly" /></div>
            </div>
          </div>

          <div className="form-section">
            <h2>Calculated Benefits Summary</h2>
            <div className="form-row">
              <div className="form-group auto-filled"><label>Death Sum Assured</label><input type="text" value={res.deathSumAssured || ''} readOnly className="readonly" /></div>
              <div className="form-group auto-filled"><label>PTD Sum Assured</label><input type="text" value={res.ptdSumAssured || ''} readOnly className="readonly" /></div>
              <div className="form-group auto-filled"><label>LE Sum Assured</label><input type="text" value={res.leSumAssured || ''} readOnly className="readonly" /></div>
            </div>
            <div className="form-row">
              <div className="form-group auto-filled"><label>FCL</label><input type="text" value={res.fcl || ''} readOnly className="readonly" /></div>
            </div>
          </div>

          <div className="form-section">
            <h2>Premium Calculation</h2>
            <div className="form-row">
              <div className="form-group yellow-input">
                <label>Rate per mille Group Life range</label>
                <select value={creditRate} onChange={(e) => setCreditRate(e.target.value)}>
                  <option value="">Select rate...</option>
                  {rateOptions.map((rate) => (
                    <option key={rate} value={rate}>{rate}</option>
                  ))}
                </select>
              </div>
              <div className="form-group yellow-input">
                <label>Group Funeral cover</label>
                <select value={funeralRate} onChange={(e) => setFuneralRate(e.target.value)}>
                  <option value="">Select cover...</option>
                  {funeralCoverOptions.map((rate) => (
                    <option key={rate} value={rate}>{rate}</option>
                  ))}
                </select>
              </div>
              <div className="form-group auto-filled"><label>GLA Premium</label><input type="text" value={res.totalPremium || ''} readOnly className="readonly" /></div>
            </div>
            <div className="form-row">
              <div className="form-group auto-filled"><label>Taxes</label><input type="text" value={res.taxes || ''} readOnly className="readonly" /></div>
              <div className="form-group auto-filled"><label>Total Premium</label><input type="text" value={res.totalPremium || ''} readOnly className="readonly" /></div>
            </div>
          </div>

          <div className="form-section">
            <h2>Free Cover Limit Rules</h2>
            <table className="fcl-rules-table">
              <thead>
                <tr>
                  <th>Number of lives eligible for membership to be covered</th>
                  <th>Free Cover Limit Multiple of Average Sum Assured</th>
                  <th>Maximum Free Cover (KShs)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>10 - 25</td><td>1.5</td><td>5,000,000</td></tr>
                <tr><td>26 - 50</td><td>2</td><td>7,500,000</td></tr>
                <tr><td>51 - 200</td><td>3</td><td>10,000,000</td></tr>
                <tr><td>201 - 600</td><td>4</td><td>15,000,000</td></tr>
                <tr><td>601 - Upwards</td><td>5</td><td>20,000,000</td></tr>
              </tbody>
            </table>
          </div>

          <div className="form-section" style={{ marginTop: '20px' }}>
            <div className="form-row">
              <div className="form-group yellow-input">
                <label>Prepared By</label>
                <input type="text" value={preparedBy} onChange={(e) => setPreparedBy(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="form-section" style={{ borderBottom: 'none', marginTop: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
              <button
                type="button"
                className="submit-button"
                onClick={openSlip}
              >
                Generate Group Life Quotation Slip
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
