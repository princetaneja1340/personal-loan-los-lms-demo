function renderProducts(container) {
  const sole = PRODUCT_CONFIG.sole;
  const co = PRODUCT_CONFIG.coLending;

  const rows = [
    ['Product Code', 'productCode'],
    ['Applicable Lending Model', 'applicableModel'],
    ['Min / Max Loan Amount', 'loanAmountRange'],
    ['Min / Max Tenure', 'tenureRange'],
    ['ROI Type', 'roiType'],
    ['ROI Range (illustrative)', 'roiRange'],
    ['Repayment Schedule Calculation', 'repaymentCalc'],
    ['Day Count Convention', 'dayCountConvention'],
    ['Processing Fee', 'processingFee'],
    ['Charges', 'charges'],
    ['Penalty', 'penalty'],
    ['Repayment Strategy — Non-NPA', 'repaymentStrategyNonNpa'],
    ['Repayment Strategy — NPA', 'repaymentStrategyNpa'],
    ['Foreclosure', 'foreclosure'],
    ['Settlement', 'settlement'],
    ['NPA Bucketing (DPD Segmentation)', 'npaBucketing'],
    ['EMI Due Date', 'emiDueDate'],
    ['Grace Period (Overdue)', 'gracePeriod'],
    ['Partial Prepayment', 'partialPrepayment'],
    ['EMI Rounding Rule', 'emiRounding'],
    ['Minimum EMI Amount', 'minEmiAmount'],
  ];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Loan Product Configuration</h1>
        <div class="page-subtitle">Personal Loan product parameters for Sole Lending and Co-Lending</div>
      </div>
    </div>

    <div class="card-grid">
      <div class="card card-accent">
        <div class="card-heading">${escapeHtml(sole.productName)}</div>
        <div class="kv-list">
          ${rows.map(([label, key]) => `
            <div class="kv-row"><span class="kv-label">${label}</span><span class="kv-value" style="text-align:right;max-width:60%">${escapeHtml(sole[key])}</span></div>
          `).join('')}
        </div>
      </div>
      <div class="card card-accent">
        <div class="card-heading">${escapeHtml(co.productName)}</div>
        <div class="kv-list">
          ${rows.map(([label, key]) => `
            <div class="kv-row"><span class="kv-label">${label}</span><span class="kv-value" style="text-align:right;max-width:60%">${escapeHtml(co[key])}</span></div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="card card-accent section-gap" style="margin-top:22px">
      <div class="card-heading">Why Co-Lending?</div>
      <div class="kv-list">
        <div class="kv-row"><span class="kv-label">Priority Sector Lending (PSL)</span><span class="kv-value" style="text-align:right;max-width:65%">RBI-recognized route for banks to meet PSL obligations in underserved/thin-file segments</span></div>
        <div class="kv-row"><span class="kv-label">Last-Mile Reach</span><span class="kv-value" style="text-align:right;max-width:65%">NBFC partners bring on-ground presence and underwriting expertise banks can't easily build alone</span></div>
        <div class="kv-row"><span class="kv-label">Risk Diversification</span><span class="kv-value" style="text-align:right;max-width:65%">Sharing funding (and proportional risk) reduces balance-sheet exposure to unfamiliar segments</span></div>
        <div class="kv-row"><span class="kv-label">Faster Market Entry</span><span class="kv-value" style="text-align:right;max-width:65%">Enter new segments/geographies without building channel infrastructure from scratch</span></div>
        <div class="kv-row"><span class="kv-label">Capital Efficiency</span><span class="kv-value" style="text-align:right;max-width:65%">Funding only 80% of each loan (vs. 100% sole) lets the bank originate more volume with the same capital</span></div>
      </div>
    </div>
  `;
}
