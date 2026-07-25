function renderLoanAccountsList(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Loan Accounts</h1>
        <div class="page-subtitle">${LOAN_ACCOUNTS.length} loan accounts on book</div>
      </div>
    </div>

    <div class="table-toolbar">
      <input class="search-input" id="loanSearch" type="text" placeholder="Search by customer name or loan ID...">
      <div class="btn-row">
        <select class="search-input" id="loanModelFilter" style="min-width:160px">
          <option value="">All Lending Models</option>
          <option value="Sole">Sole Lending</option>
          <option value="Co-Lending">Co-Lending</option>
        </select>
        <select class="search-input" id="loanStatusFilter" style="min-width:160px">
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Overdue">Overdue</option>
          <option value="Closed">Closed</option>
          <option value="Settled">Settled</option>
        </select>
      </div>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Loan ID</th>
            <th>Customer Name</th>
            <th>Product</th>
            <th>Outstanding Balance</th>
            <th>DPD / Bucket</th>
          </tr>
        </thead>
        <tbody id="loanTbody"></tbody>
      </table>
    </div>
  `;

  const tbody = container.querySelector('#loanTbody');
  const searchInput = container.querySelector('#loanSearch');
  const modelFilter = container.querySelector('#loanModelFilter');
  const statusFilter = container.querySelector('#loanStatusFilter');

  const renderRows = () => {
    const q = searchInput.value.trim().toLowerCase();
    const model = modelFilter.value;
    const status = statusFilter.value;
    const list = LOAN_ACCOUNTS.filter(l => {
      const client = getClientById(l.clientId);
      const matchesQ = !q || client.name.toLowerCase().includes(q) || l.loanAccountNo.includes(q);
      const matchesModel = !model || l.lendingModel === model;
      const matchesStatus = !status || l.status === status;
      return matchesQ && matchesModel && matchesStatus;
    });

    tbody.innerHTML = list.map(l => {
      const client = getClientById(l.clientId);
      const summary = loanAccountSummary(l);
      const bucket = dpdBucketInfo(l.status, l.dpd);
      return `
        <tr class="clickable" onclick="navigate('#/accounts/${l.id}')">
          <td class="cell-primary">#${l.loanAccountNo}</td>
          <td>${escapeHtml(client.name)}</td>
          <td>${escapeHtml(productDisplayName(l.productName, l.lendingModel))}</td>
          <td>${formatINR(summary.outstandingPrincipal)}</td>
          <td><span class="pill ${bucket.pill}"><span class="dot"></span>${bucket.label}</span></td>
        </tr>`;
    }).join('') || `<tr><td colspan="5"><div class="empty-state">No loan accounts match your filters</div></td></tr>`;
  };

  [searchInput, modelFilter, statusFilter].forEach(el => el.addEventListener('input', renderRows));
  renderRows();
}

function renderLoanAccountDetail(container, loanId) {
  const account = getLoanAccountById(loanId);
  if (!account) { container.innerHTML = notFoundBlock('Loan Account', '#/accounts'); return; }
  const client = getClientById(account.clientId);
  const summary = loanAccountSummary(account);
  const bucket = dpdBucketInfo(account.status, account.dpd);
  const isCoLending = account.lendingModel === 'Co-Lending';
  const lastTxn = summary.lastTxn;

  const tabs = [
    { key: 'details', label: 'Loan Details' },
    ...(isCoLending ? [{ key: 'ledger', label: 'Co-Lending Ledger' }] : []),
    { key: 'schedule', label: 'Schedule' },
    { key: 'transactions', label: 'Transactions' },
    { key: 'dpdNpa', label: 'DPD & NPA' },
    { key: 'charges', label: 'Charges' },
    { key: 'servicing', label: 'Servicing Requests' },
    { key: 'lifecycle', label: 'Lifecycle Events' },
    { key: 'notes', label: 'Notes' },
  ];

  container.innerHTML = `
    <div class="breadcrumb">
      <a href="#/clients/${client.id}">${escapeHtml(client.name)}</a><span class="sep">›</span><span class="current">Loan Account</span>
    </div>

    <div class="detail-header-card">
      <div class="detail-header-top">
        <div class="detail-header-identity">
          <div class="avatar-lg">${initials(client.name)}</div>
          <div class="identity-block">
            <h1>${escapeHtml(productDisplayName(account.productName, account.lendingModel))}</h1>
            <div class="identity-meta">
              <span>Loan Account No: <b>${account.loanAccountNo}</b></span>
              <span>Disbursement Date: <b>${formatDate(account.disbursementDate)}</b></span>
              <span>Branch: <b>${escapeHtml(account.branch)}</b></span>
              <span>External ID: <b>-NA-</b></span>
            </div>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" onclick="alert('Demo only — this action is not wired up.')">Make Repayment</button>
          <button class="btn btn-outline" onclick="alert('Demo only — this action is not wired up.')">Part Payment</button>
          <button class="btn btn-ghost" onclick="alert('Demo only — this action is not wired up.')">&#8942;</button>
        </div>
      </div>

      <div class="stat-strip">
        <div class="stat-strip-ring">${circularGauge(summary.pctPaid, { size: 64, stroke: 7, color: '#0c3c8d', label: summary.pctPaid + '%', fontSize: 13 })}</div>
        <div class="stat-strip-item">
          <div class="stat-strip-label">Amount Disbursed</div>
          <div class="stat-strip-value">${formatINR(summary.amountDisbursed)}</div>
        </div>
        <div class="stat-strip-item">
          <div class="stat-strip-label">Amount Paid</div>
          <div class="stat-strip-value">${formatINR(summary.amountPaid)}</div>
        </div>
        <div class="stat-strip-item">
          <div class="stat-strip-label">ROI ${isCoLending ? '(Blended)' : ''}</div>
          <div class="stat-strip-value">${summary.roi.toFixed(2)}%</div>
        </div>
        <div class="stat-strip-item">
          <div class="stat-strip-label">Tenure</div>
          <div class="stat-strip-value">${summary.tenureMonths} Months</div>
        </div>
        <div class="stat-strip-item">
          <div class="stat-strip-label">Loan Status</div>
          <div style="margin-bottom:6px"><span class="pill ${bucket.pill}"><span class="dot"></span>${bucket.label}</span></div>
          <div class="stat-strip-lines">
            ${lastTxn ? `Recent Transaction: <b>${lastTxn.type}</b><br>On: <b>${formatDate(lastTxn.date)}</b> · Amount: <b>${formatINR(lastTxn.amount)}</b>` : 'No transactions yet'}
          </div>
        </div>
        <div class="stat-strip-item">
          <div class="stat-strip-label">Upcoming</div>
          <div class="stat-strip-lines">
            ${summary.nextDueDate ? `Next Due On: <b>${summary.nextDueDate}</b><br>Due Amount: <b>${formatINR(summary.nextDueAmount)}</b>` : 'No dues pending'}
          </div>
        </div>
      </div>

      <div class="tab-bar" id="loanTabBar">
        ${tabs.map((t, i) => `<button class="${i === 0 ? 'active' : ''}" data-tab="${t.key}">${t.label}</button>`).join('')}
      </div>
    </div>

    <div id="loanTabPanels">
      <div class="tab-panel" data-panel="details">${loanDetailsPanel(account, client)}</div>
      ${isCoLending ? `<div class="tab-panel" data-panel="ledger" style="display:none">${ledgerPanel(account, summary)}</div>` : ''}
      <div class="tab-panel" data-panel="schedule" style="display:none">${schedulePanel(account)}</div>
      <div class="tab-panel" data-panel="transactions" style="display:none">${transactionsPanel(account)}</div>
      <div class="tab-panel" data-panel="dpdNpa" style="display:none">${dpdNpaPanel(account, bucket, isCoLending)}</div>
      <div class="tab-panel" data-panel="charges" style="display:none">${chargesPanel(account)}</div>
      <div class="tab-panel" data-panel="servicing" style="display:none">${servicingPanel(account)}</div>
      <div class="tab-panel" data-panel="lifecycle" style="display:none">${lifecyclePanel(account, summary, isCoLending)}</div>
      <div class="tab-panel" data-panel="notes" style="display:none">${loanNotesPanel(account, client)}</div>
    </div>
  `;

  container.querySelectorAll('#loanTabBar button').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('#loanTabBar button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      container.querySelectorAll('.tab-panel').forEach(p => {
        p.style.display = p.dataset.panel === tab ? '' : 'none';
      });
    });
  });

  // Schedule sub-tabs (Repayment Schedule / Original Schedule)
  const subtabBar = container.querySelector('#scheduleSubtabs');
  if (subtabBar) {
    subtabBar.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        subtabBar.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }
}

function loanDetailsPanel(account, client) {
  return `
    <div class="card-grid">
      <div class="card card-accent">
        <div class="card-heading">Loan Details</div>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-label">Loan Account Number</span><span class="kv-value">#${account.loanAccountNo}</span></div>
          <div class="kv-row"><span class="kv-label">Loan Amount</span><span class="kv-value blue">${formatINR(account.principal)}</span></div>
          <div class="kv-row"><span class="kv-label">Interest Rate</span><span class="kv-value">${blendedRoi(account.lenders).toFixed(2)}%</span></div>
          <div class="kv-row"><span class="kv-label">Tenure</span><span class="kv-value">${account.tenureMonths} Months</span></div>
        </div>
      </div>
      <div class="card card-accent">
        <div class="card-heading">Basic Details</div>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-label">Customer Name</span><span class="kv-value">${escapeHtml(client.name)}</span></div>
          <div class="kv-row"><span class="kv-label">Loan Type</span><span class="kv-value">Individual</span></div>
          <div class="kv-row"><span class="kv-label">Customer ID</span><span class="kv-value">#${client.customerId}</span></div>
          <div class="kv-row"><span class="kv-label">Product Name</span><span class="kv-value">${escapeHtml(productDisplayName(account.productName, account.lendingModel))}</span></div>
        </div>
      </div>
    </div>`;
}

function ledgerPanel(account, summary) {
  const split = lenderLedgerSplit(account);
  return `
    <div class="card card-accent">
      <div class="card-heading">Co-Lending Ledger Split — ${account.lenders[0].name} / ${account.lenders[1].name}</div>
      <div class="lender-split">
        ${split.map((l, i) => `
          <div class="lender-card">
            <div class="lender-name">${l.name}<span class="lender-badge ${i === 1 ? 'secondary' : ''}">${l.share}% Share</span></div>
            <div class="kv-list">
              <div class="kv-row"><span class="kv-label">Principal Disbursed</span><span class="kv-value">${formatINR(l.principalDisbursed)}</span></div>
              <div class="kv-row"><span class="kv-label">Principal Outstanding</span><span class="kv-value blue">${formatINR(l.principalOutstanding)}</span></div>
              <div class="kv-row"><span class="kv-label">Amount Paid to Date</span><span class="kv-value">${formatINR(l.amountPaid)}</span></div>
              <div class="kv-row"><span class="kv-label">Lender ROI</span><span class="kv-value">${l.roi.toFixed(2)}% p.a.</span></div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="disclosure-note">
        <b>Ledger Note:</b> Balances above are apportioned between ${account.lenders[0].name} and ${account.lenders[1].name}
        in the contracted ${account.lenders[0].share}:${account.lenders[1].share} co-lending ratio. The blended rate of interest applied
        to the customer (${summary.roi.toFixed(2)}% p.a.) is the funding-share-weighted average of each lender's individual rate.
      </div>
    </div>`;
}

function schedulePanel(account) {
  const rows = generateSchedule(account);
  const cols = ['Period', 'Days', 'Date', 'Paid Date', 'EMI Paid Date', 'Principal', 'Principal Outstanding', 'Interest', 'Interest Accruable', 'Grace Rate', 'Fees', 'Penalties', 'Due', 'Paid', 'Outstanding'];
  return `
    <div class="subtab-bar" id="scheduleSubtabs">
      <button class="active">Repayment Schedule</button>
      <button>Original Schedule</button>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              <td>${r.period}</td>
              <td>${r.days}</td>
              <td>${r.date}</td>
              <td>${r.paidDate}</td>
              <td>${r.emiPaidDate}</td>
              <td>${r.principal !== null ? formatINR(r.principal) : '-'}</td>
              <td>${r.principalOutstanding !== null ? formatINR(r.principalOutstanding) : '-'}</td>
              <td>${r.interest !== null ? formatINR(r.interest) : '-'}</td>
              <td>${r.interestAccruable !== null ? formatINR(r.interestAccruable) : '-'}</td>
              <td>${r.graceRate !== null ? r.graceRate + '%' : '-'}</td>
              <td>${formatINR(r.fees)}</td>
              <td>${formatINR(r.penalties || 0)}</td>
              <td class="cell-primary">${formatINR(r.due)}</td>
              <td>${formatINR(r.paid)}</td>
              <td>${formatINR(r.outstanding)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
}

/* NACH presentation log (5.4/6.4): a bounce entry preceding the current overdue EMI */
function nachBounceEntries(account) {
  if (account.status !== 'Overdue') return [];
  const summary = loanAccountSummary(account);
  if (!summary.nextDueDate) return [];
  const rng = seededRng(account.id + ':bounce');
  const reason = rngPick(rng, ['Insufficient Funds', 'Account Frozen', 'Mandate Limit Exceeded']);
  return [{
    date: summary.nextDueDate, type: 'NACH Presentation — Bounce', mode: 'e-NACH', amount: summary.nextDueAmount,
    ref: `PRES${account.loanAccountNo}`, reason,
  }];
}

function transactionsPanel(account) {
  const txns = [...nachBounceEntries(account), ...generateTransactions(account)];
  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Date</th><th>Type</th><th>Mode</th><th>Reference</th><th>Amount</th></tr></thead>
        <tbody>
          ${txns.length ? txns.map(t => `
            <tr>
              <td>${formatDate(t.date)}</td>
              <td class="cell-primary">${t.type}${t.reason ? ` <span class="text-secondary">(${t.reason})</span>` : ''}</td>
              <td>${t.mode}</td>
              <td>${t.ref}</td>
              <td>${formatINR(t.amount)}</td>
            </tr>`).join('') : `<tr><td colspan="5"><div class="empty-state">No transactions yet</div></td></tr>`}
        </tbody>
      </table>
    </div>`;
}

function chargesPanel(account) {
  const app = getApplicationById(account.applicationId);
  const fee = app && app.offer && app.offer.processingFee ? app.offer.processingFee : Math.round(account.principal * 0.01);
  const waivers = (account.servicingEvents || []).filter(e => e.type === 'Waiver');
  return `
    <div class="card card-accent section-gap">
      <div class="card-heading">Charges</div>
      <div class="kv-list">
        <div class="kv-row"><span class="kv-label">Processing Fee</span><span class="kv-value">${formatINR(fee)}</span></div>
        <div class="kv-row"><span class="kv-label">Penal Charges (per instance)</span><span class="kv-value">${formatINR(500)}</span></div>
        <div class="kv-row"><span class="kv-label">Bounce Charges (per instance)</span><span class="kv-value">${formatINR(400)}</span></div>
        <div class="kv-row"><span class="kv-label">Foreclosure Charges</span><span class="kv-value">4% on principal outstanding</span></div>
      </div>
    </div>
    <div class="card card-accent">
      <div class="card-heading">Waivers</div>
      ${waivers.length ? `
        <div class="kv-list">
          ${waivers.map(w => `
            <div class="kv-row" style="align-items:flex-start">
              <span class="kv-label" style="min-width:110px">${formatDate(w.date)}</span>
              <span class="kv-value" style="text-align:left;font-weight:500">${formatINR(w.amount)} waived — ${escapeHtml(w.detail)}</span>
            </div>
          `).join('')}
        </div>` : `<div class="empty-state">No waivers recorded on this account</div>`}
    </div>`;
}

/* 6.5 — DPD and NPA Logic */
function dpdNpaPanel(account, bucket, isCoLending) {
  const isNpa = account.dpd > 90;
  const classificationDate = account.dpd > 0 ? addDays('2026-07-25', -account.dpd) : null;
  return `
    <div class="card card-accent">
      <div class="card-heading">DPD &amp; NPA Classification</div>
      <div class="kv-list">
        <div class="kv-row"><span class="kv-label">Days Past Due (DPD)</span><span class="kv-value">${account.dpd}</span></div>
        <div class="kv-row"><span class="kv-label">Bucket</span><span class="kv-value"><span class="pill ${bucket.pill}"><span class="dot"></span>${bucket.label}</span></span></div>
        <div class="kv-row"><span class="kv-label">Grace Period</span><span class="kv-value">3 days post EMI due date before DPD counting begins</span></div>
        <div class="kv-row"><span class="kv-label">DPD Counting Started</span><span class="kv-value">${classificationDate ? formatDate(classificationDate) : '—'}</span></div>
        <div class="kv-row"><span class="kv-label">Repayment Apportionment Order</span><span class="kv-value">${isNpa ? 'Principal → Interest → Charges → Penalty (NPA)' : 'Interest → Principal → Charges → Penalty (Non-NPA)'}</span></div>
        <div class="kv-row"><span class="kv-label">Interest Income Recognition</span><span class="kv-value">${isNpa ? '⛔ Stopped, per IRAC norms' : '✅ Ongoing'}</span></div>
      </div>
      ${isCoLending ? `<div class="disclosure-note" style="margin-top:16px">DPD is computed once on the shared loan account since both lenders follow the same repayment schedule. Each lender independently classifies and provisions for NPA on its own book using this DPD figure, per RBI IRAC norms.</div>` : ''}
    </div>`;
}

/* 6.7, 6.12, 6.13, 6.14 — Servicing Requests */
function servicingPanel(account) {
  const events = account.servicingEvents || [];
  const categories = ['Part-Payment', 'Waiver', 'Excess Refund', 'Repayment Cancellation'];
  return `
    <div class="card card-accent">
      <div class="card-heading">Servicing Requests</div>
      ${events.length ? `
        <div class="table-wrap" style="box-shadow:none;border:1px solid var(--color-border)">
          <table class="data-table">
            <thead><tr><th>Type</th><th>Date</th><th>Amount</th><th>Detail</th></tr></thead>
            <tbody>
              ${events.map(e => `
                <tr>
                  <td class="cell-primary">${escapeHtml(e.type)}</td>
                  <td>${formatDate(e.date)}</td>
                  <td>${formatINR(e.amount)}</td>
                  <td style="white-space:normal;max-width:420px">${escapeHtml(e.detail)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>` : `<div class="empty-state">No Part-Payment, Waiver, Excess Refund or Repayment Cancellation requests on this account (categories tracked: ${categories.join(', ')})</div>`}
    </div>`;
}

/* 6.8, 6.9, 6.10, 6.11, 6.15, 6.16 — Lifecycle Events */
function lifecyclePanel(account, summary, isCoLending) {
  const events = account.lifecycleEvents || [];
  const foreclosureEligible = account.installmentsPaid >= 6 && account.status === 'Active';
  const foreclosureCharge = Math.round(summary.outstandingPrincipal * 0.04);
  return `
    <div class="card card-accent section-gap">
      <div class="card-heading">Lifecycle Events</div>
      ${events.length ? `
        <div class="kv-list">
          ${events.map(e => `
            <div class="kv-row" style="align-items:flex-start">
              <span class="kv-label" style="min-width:150px">${escapeHtml(e.type)} · ${formatDate(e.date)}</span>
              <span class="kv-value" style="text-align:left;font-weight:500">
                <span class="pill ${statusPillClass(e.status)}" style="margin-bottom:4px"><span class="dot"></span>${escapeHtml(e.status)}</span><br>
                ${escapeHtml(e.detail)}
              </span>
            </div>
          `).join('')}
        </div>` : `<div class="empty-state">No Foreclosure, Reschedule, Write-off, Cancellation or Settlement events recorded on this account</div>`}
    </div>
    <div class="card card-accent">
      <div class="card-heading">Eligibility Reference</div>
      <div class="kv-list">
        <div class="kv-row"><span class="kv-label">Foreclosure</span><span class="kv-value">${foreclosureEligible ? `✅ Eligible — quote today: ${formatINR(summary.outstandingPrincipal + foreclosureCharge)} (outstanding + 4% charge)` : account.status === 'Active' ? '❌ Not yet — allowed after 6 EMIs' : 'N/A for current account status'}</span></div>
        <div class="kv-row"><span class="kv-label">Cancellation</span><span class="kv-value">Not applicable — outside the 24–48 hour cooling-off window from disbursement</span></div>
      </div>
      ${isCoLending ? `<div class="disclosure-note" style="margin-top:16px">Foreclosure, Reschedule, Write-off and Settlement above defined thresholds require joint sign-off from both ${account.lenders[0].name} and ${account.lenders[1].name} before being actioned.</div>` : ''}
    </div>`;
}

function loanNotesPanel(account, client) {
  const notes = [
    { date: account.disbursementDate, text: `Loan disbursed to ${client.name} for ${formatINR(account.principal)}.` },
  ];
  if (account.status === 'Overdue') notes.push({ date: account.disbursementDate, text: `Account flagged overdue at ${account.dpd} DPD. Collections follow-up initiated.` });
  if (account.status === 'Closed' || account.status === 'Settled') notes.push({ date: account.disbursementDate, text: `Loan account marked as ${account.status.toLowerCase()}.` });
  return `
    <div class="card card-accent">
      <div class="card-heading">Notes & Activity</div>
      <div class="kv-list">
        ${notes.map(n => `
          <div class="kv-row" style="align-items:flex-start">
            <span class="kv-label" style="min-width:110px">${formatDate(n.date)}</span>
            <span class="kv-value" style="text-align:left;font-weight:500">${escapeHtml(n.text)}</span>
          </div>
        `).join('')}
      </div>
    </div>`;
}
