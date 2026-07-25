/* Step order mirrors FSD Section 5 (Modules in the LOS Journey), steps 5.1–5.18 */
const APP_STEPS = [
  { key: 'leadGen', order: 0, label: 'Client / Application Generation' },
  { key: 'dedupe', order: 1, label: 'Internal Dedupe' },
  { key: 'familyReference', order: 2, label: 'Family & Reference Details' },
  { key: 'address', order: 3, label: 'Address Details' },
  { key: 'digitalKyc', order: 4, label: 'Digital KYC – Aadhaar' },
  { key: 'employment', order: 5, label: 'Employment Details' },
  { key: 'kycQC', order: 6, label: 'KYC QC Checks' },
  { key: 'bankStatementAA', order: 7, label: 'Bank Statement – Account Aggregator' },
  { key: 'bankStatementAnalysis', order: 8, label: 'Bank Statement Analysis' },
  { key: 'bureauPull', order: 9, label: 'Bureau Pull – Experian' },
  { key: 'offerGeneration', order: 10, label: 'Score Card & Loan Offer' },
  { key: 'applicationReview', order: 11, label: 'Application Review' },
  { key: 'modifyOffer', order: 12, label: 'Modify Offer Details' },
  { key: 'documentDocket', order: 13, label: 'Document Docket Generation' },
  { key: 'eSign', order: 14, label: 'Document e-Sign – Digio' },
  { key: 'bankAccountVerification', order: 15, label: 'Bank Account Verification' },
  { key: 'eNach', order: 16, label: 'e-NACH Registration' },
  { key: 'disbursement', order: 17, label: 'Disbursement – Kotak Bank' },
];
const LAST_STEP_ORDER = APP_STEPS[APP_STEPS.length - 1].order;

function currentStepOrder(app) {
  if (app.status === 'Disbursed') return LAST_STEP_ORDER + 1;
  const step = APP_STEPS.find(s => s.key === app.stage);
  return step ? step.order : 0;
}
function stageDisplayLabel(app) {
  if (app.status === 'Disbursed') return 'Disbursed';
  const step = APP_STEPS.find(s => s.key === app.stage);
  return step ? step.label : app.stage;
}
function parseCity(address) {
  const parts = address.split(', ');
  return parts.length >= 2 ? parts[parts.length - 2] : address;
}

function renderApplicationsList(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Loan Applications</h1>
        <div class="page-subtitle">${APPLICATIONS.length} applications in the pipeline</div>
      </div>
    </div>

    <div class="table-toolbar">
      <input class="search-input" id="appSearch" type="text" placeholder="Search by applicant name or application no...">
      <div class="btn-row">
        <select class="search-input" id="appModelFilter" style="min-width:160px">
          <option value="">All Lending Models</option>
          <option value="Sole">Sole Lending</option>
          <option value="Co-Lending">Co-Lending</option>
        </select>
        <select class="search-input" id="appStatusFilter" style="min-width:160px">
          <option value="">All Statuses</option>
          <option value="In Progress">In Progress</option>
          <option value="Approved">Approved</option>
          <option value="Disbursed">Disbursed</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Applicant Name</th>
            <th>Application No</th>
            <th>Product</th>
            <th>Loan Amount</th>
            <th>Current Stage</th>
            <th>Status</th>
            <th>Applied On</th>
          </tr>
        </thead>
        <tbody id="appTbody"></tbody>
      </table>
    </div>
  `;

  const tbody = container.querySelector('#appTbody');
  const searchInput = container.querySelector('#appSearch');
  const modelFilter = container.querySelector('#appModelFilter');
  const statusFilter = container.querySelector('#appStatusFilter');

  const renderRows = () => {
    const q = searchInput.value.trim().toLowerCase();
    const model = modelFilter.value;
    const status = statusFilter.value;
    const list = APPLICATIONS.filter(a => {
      const client = getClientById(a.clientId);
      const matchesQ = !q || client.name.toLowerCase().includes(q) || a.appNo.includes(q);
      const matchesModel = !model || a.lendingModel === model;
      const matchesStatus = !status || a.status === status;
      return matchesQ && matchesModel && matchesStatus;
    }).sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate));

    tbody.innerHTML = list.map(a => {
      const client = getClientById(a.clientId);
      return `
        <tr class="clickable" onclick="navigate('#/applications/${a.id}')">
          <td class="cell-primary">${escapeHtml(client.name)}</td>
          <td>#${a.appNo.slice(-6)}</td>
          <td>${escapeHtml(productDisplayName('Personal Loan', a.lendingModel))}</td>
          <td>${formatINR(a.loanAmount)}</td>
          <td>${escapeHtml(stageDisplayLabel(a))}</td>
          <td><span class="pill ${statusPillClass(a.status)}"><span class="dot"></span>${a.status}</span></td>
          <td>${formatDate(a.appliedDate)}</td>
        </tr>`;
    }).join('') || `<tr><td colspan="7"><div class="empty-state">No applications match your filters</div></td></tr>`;
  };

  [searchInput, modelFilter, statusFilter].forEach(el => el.addEventListener('input', renderRows));
  renderRows();
}

function renderApplicationDetail(container, appId) {
  const app = getApplicationById(appId);
  if (!app) { container.innerHTML = notFoundBlock('Application', '#/applications'); return; }
  const client = getClientById(app.clientId);
  const currentOrder = currentStepOrder(app);
  const isCoLending = app.lendingModel === 'Co-Lending';
  const roi = blendedRoi(app.lenders);

  container.innerHTML = `
    <div class="breadcrumb">
      <a href="#/applications">Loan Applications</a><span class="sep">/</span><span class="current">#${app.appNo.slice(-6)}</span>
    </div>

    <div class="detail-header-card">
      <div class="detail-header-top">
        <div class="detail-header-identity">
          <div class="avatar-lg">${initials(client.name)}</div>
          <div class="identity-block">
            <h1>${escapeHtml(client.name)}</h1>
            <div class="identity-meta">
              <span>Customer ID: <b>${client.customerId}</b></span>
              <a href="#/clients/${client.id}">View Client</a>
            </div>
          </div>
          <div class="identity-divider"></div>
          <div class="identity-block">
            <div class="identity-title-row">
              <h1>${productDisplayName('Personal Loan', app.lendingModel)}</h1>
              <span class="pill ${statusPillClass(app.status)}"><span class="dot"></span>${app.status.toUpperCase()}</span>
            </div>
            <div class="identity-meta">
              <span>Application No: <b>${app.appNo}</b></span>
              <span>Assigned To: <b>${escapeHtml(app.assignedTo)}</b></span>
              <span>Current Stage: <b>${escapeHtml(stageDisplayLabel(app))}</b></span>
            </div>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-outline" onclick="alert('Demo only — this action is not wired up.')">Hold Application</button>
          <button class="btn btn-ghost" onclick="alert('Demo only — this action is not wired up.')">&#8942;</button>
        </div>
      </div>

      <div class="tab-bar" id="appTabBar">
        <button class="active" data-tab="journey">Onboarding Journey</button>
        <button data-tab="applicants">Applicants</button>
        <button data-tab="documents">Document List</button>
        <button data-tab="notes">Notes</button>
      </div>
    </div>

    <div id="appTabPanels">
      <div class="tab-panel" data-panel="journey">
        <div class="app-detail-layout">
          <div class="step-sidebar" id="stepSidebar">
            ${APP_STEPS.map(step => stepSidebarItem(step, app, currentOrder)).join('')}
          </div>
          <div class="detail-content-card" id="stepContent"></div>
        </div>
      </div>

      <div class="tab-panel" data-panel="applicants" style="display:none">
        ${applicantsPanel(app, client)}
      </div>

      <div class="tab-panel" data-panel="documents" style="display:none">
        ${documentsPanel(app, currentOrder, isCoLending)}
      </div>

      <div class="tab-panel" data-panel="notes" style="display:none">
        ${notesPanel(app)}
      </div>
    </div>
  `;

  // Tab switching
  container.querySelectorAll('#appTabBar button').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('#appTabBar button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      container.querySelectorAll('.tab-panel').forEach(p => {
        p.style.display = p.dataset.panel === tab ? '' : 'none';
      });
    });
  });

  // Step switching
  const initialStep = APP_STEPS.find(s => s.order === Math.min(currentOrder, LAST_STEP_ORDER)) || APP_STEPS[0];
  let activeStepKey = initialStep.key;
  const renderContent = () => {
    container.querySelector('#stepContent').innerHTML = stepContent(activeStepKey, app, client, isCoLending, roi, currentOrder);
  };
  container.querySelectorAll('.step-item').forEach(el => {
    el.addEventListener('click', () => {
      container.querySelectorAll('.step-item').forEach(s => s.classList.remove('active'));
      el.classList.add('active');
      activeStepKey = el.dataset.key;
      renderContent();
    });
  });
  container.querySelector(`.step-item[data-key="${activeStepKey}"]`)?.classList.add('active');
  renderContent();
}

function stepSidebarItem(step, app, currentOrder) {
  let iconClass = 'pending';
  let iconGlyph = '';
  if (step.order < currentOrder) { iconClass = ''; iconGlyph = '✓'; }
  else if (step.order === currentOrder) {
    if (app.status === 'Rejected') { iconClass = 'failed'; iconGlyph = '✕'; }
    else { iconClass = 'current'; iconGlyph = '●'; }
  } else {
    iconGlyph = '';
  }
  return `
    <div class="step-item" data-key="${step.key}">
      <span class="step-icon ${iconClass}">${iconGlyph}</span>
      <span>${step.label}</span>
    </div>`;
}

function sectionHeader(title, subtitle) {
  return `<div class="section-title">${title}</div><div class="section-subtitle">${subtitle}</div>`;
}

function notStartedSection(label) {
  return `
    ${sectionHeader(label, 'This step has not been reached yet')}
    <div class="empty-state">Not started — application is currently at an earlier step.</div>`;
}

function stepContent(key, app, client, isCoLending, roi, currentOrder) {
  const step = APP_STEPS.find(s => s.key === key);
  const reached = app.status === 'Disbursed' || step.order <= currentOrder;
  if (!reached) return notStartedSection(step.label);

  const isCurrent = app.status !== 'Disbursed' && step.order === currentOrder;
  switch (key) {
    case 'leadGen': return leadGenSection(app, client);
    case 'dedupe': return dedupeSection(app, client, isCoLending);
    case 'familyReference': return familyReferenceSection(app, client);
    case 'address': return addressSection(app, client);
    case 'digitalKyc': return digitalKycSection(app, client, isCurrent);
    case 'employment': return employmentSection(app);
    case 'kycQC': return kycQCSection(app);
    case 'bankStatementAA': return bankStatementAASection(app);
    case 'bankStatementAnalysis': return bankStatementAnalysisSection(app);
    case 'bureauPull': return bureauPullSection(app, client);
    case 'offerGeneration': return offerSection(app, isCoLending, roi);
    case 'applicationReview': return applicationReviewSection(app, isCoLending, isCurrent);
    case 'modifyOffer': return modifyOfferSection(app);
    case 'documentDocket': return documentDocketSection(app, isCoLending);
    case 'eSign': return eSignSection(app);
    case 'bankAccountVerification': return bankAccountVerificationSection(app, client);
    case 'eNach': return eNachSection(app, isCoLending);
    case 'disbursement': return disbursementSection(app, isCoLending);
    default: return '';
  }
}

/* 5.1 — Client / Application Generation */
function leadGenSection(app, client) {
  const rng = seededRng(app.id + ':leadgen');
  const age = ageFromDob(client.dob, app.appliedDate);
  const liveliness = rngInt(rng, 84, 99);
  const city = parseCity(client.address);
  return `
    ${sectionHeader('Client / Application Generation', 'Basic details, OTP authentication and selfie liveliness check')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Name</span><span class="kv-value">${escapeHtml(client.name)}</span></div>
      <div class="kv-row"><span class="kv-label">Mobile Number</span><span class="kv-value">${client.mobile} — ✅ OTP Verified</span></div>
      <div class="kv-row"><span class="kv-label">Email Address</span><span class="kv-value">${escapeHtml(client.email)} — ✅ Verified</span></div>
      <div class="kv-row"><span class="kv-label">PAN</span><span class="kv-value">${client.pan}</span></div>
      <div class="kv-row"><span class="kv-label">Date of Birth / Age</span><span class="kv-value">${formatDate(client.dob)} (${age} yrs) — ${age >= 21 && age <= 60 ? '✅ Within band (21–60)' : '❌ Outside eligible band'}</span></div>
      <div class="kv-row"><span class="kv-label">Location / City</span><span class="kv-value">${escapeHtml(city)} — ✅ Serviceable city</span></div>
      <div class="kv-row"><span class="kv-label">Selfie Liveliness Score (Karza)</span><span class="kv-value">${liveliness}% — ${liveliness >= 80 ? '✅ Passed' : '⚠️ Below threshold, routed to manual review'}</span></div>
    </div>`;
}

/* 5.2 — Internal Dedupe */
function dedupeSection(app, client, isCoLending) {
  const priorLoan = LOAN_ACCOUNTS.find(l => l.clientId === client.id && l.applicationId !== app.id);
  const operatingBook = isCoLending ? 'Muffin NBFC' : 'ABC Bank';
  let layer1;
  if (priorLoan) {
    layer1 = `Match found — existing Client Record with a prior loan (#${priorLoan.loanAccountNo}, status: ${priorLoan.status}). Since the prior loan is not active, the check proceeds to Rule 2 (in-progress application check).`;
  } else {
    layer1 = `No match found on ${operatingBook}'s book — proceeds as a fresh application.`;
  }
  return `
    ${sectionHeader('Internal Dedupe', 'Checks whether the applicant already exists as a client in the system')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Layer 1 — ${escapeHtml(operatingBook)}'s Book</span><span class="kv-value" style="text-align:left;max-width:60%">${layer1}</span></div>
      ${isCoLending ? `<div class="kv-row"><span class="kv-label">Layer 2 — ABC Bank Bilateral Dedupe API</span><span class="kv-value">Clear — No Active Obligation</span></div>` : ''}
      <div class="kv-row"><span class="kv-label">In-Progress Application Check</span><span class="kv-value">None found</span></div>
      <div class="kv-row"><span class="kv-label">Outcome</span><span class="kv-value blue">${priorLoan ? 'New Application (Existing Client)' : 'New Application (New Client)'}</span></div>
    </div>`;
}

/* 5.3 — Family & Reference Details */
function familyReferenceSection(app, client) {
  const family = familyMember(app.id);
  const refs = referenceContacts(app.id, client.mobile);
  return `
    ${sectionHeader('Family & Reference Details', 'Family details and mandatory reference contacts')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Family Member</span><span class="kv-value">${family.name} (${family.relation}) — ${family.mobile}</span></div>
    </div>
    <div class="card-heading" style="margin-top:18px">Reference Contacts</div>
    <div class="kv-list">
      ${refs.map((r, i) => `<div class="kv-row"><span class="kv-label">Reference ${i + 1}</span><span class="kv-value">${r.name} (${r.relation}) — ${r.mobile}</span></div>`).join('')}
    </div>`;
}

/* 5.4 — Address Details */
function addressSection(app, client) {
  const rng = seededRng(app.id + ':address');
  const currentOwnership = rngPick(rng, OWNERSHIP_TYPES);
  const sameAsCurrent = rng() < 0.7;
  const permanentOwnership = sameAsCurrent ? currentOwnership : rngPick(rng, OWNERSHIP_TYPES);
  const workLocality = rngPick(rng, WORK_LOCALITIES);
  const city = parseCity(client.address);
  return `
    ${sectionHeader('Address Details', 'Current, Permanent and Work addresses')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Current Address</span><span class="kv-value" style="text-align:right;max-width:60%">${escapeHtml(client.address)}</span></div>
      <div class="kv-row"><span class="kv-label">Current Address — Ownership</span><span class="kv-value">${currentOwnership}</span></div>
      <div class="kv-row"><span class="kv-label">Permanent Address</span><span class="kv-value" style="text-align:right;max-width:60%">${sameAsCurrent ? 'Same as Current' : escapeHtml(client.address)}</span></div>
      <div class="kv-row"><span class="kv-label">Permanent Address — Ownership</span><span class="kv-value">${permanentOwnership}</span></div>
      <div class="kv-row"><span class="kv-label">Work Address</span><span class="kv-value" style="text-align:right;max-width:60%">${escapeHtml(workLocality)}, ${escapeHtml(city)}</span></div>
    </div>`;
}

/* 5.5 — Digital KYC (Aadhaar) */
function digitalKycSection(app, client, isCurrent) {
  const k = app.kyc;
  const failed = app.status === 'Rejected' && isCurrent;
  const rng = seededRng(app.id + ':aadhaar');
  const masked = `XXXX XXXX ${rngDigits(rng, 4)}`;
  if (failed) {
    return `
      ${sectionHeader('Digital KYC – Aadhaar', 'Aadhaar-based e-KYC via Karza')}
      <div class="kv-list">
        <div class="kv-row"><span class="kv-label">Aadhaar Number</span><span class="kv-value">${masked}</span></div>
        <div class="kv-row"><span class="kv-label">Aadhaar OTP Verification</span><span class="kv-value">❌ Failed</span></div>
        <div class="kv-row"><span class="kv-label">UIDAI Status</span><span class="kv-value">❌ Suspended / Invalid</span></div>
        <div class="kv-row"><span class="kv-label">Outcome</span><span class="kv-value"><span class="pill pill-red"><span class="dot"></span>Rejected</span></span></div>
      </div>
      <div class="disclosure-note" style="background:#fdeceb;border-color:#f3c6c2;color:#7a2a22;margin-top:16px">
        Application rejected — Aadhaar found suspended/invalid by UIDAI. Per policy, this is a hard rejection reason code
        rather than a routing to manual review.
      </div>`;
  }
  return `
    ${sectionHeader('Digital KYC – Aadhaar', 'Aadhaar-based e-KYC via Karza (OTP-authenticated XML fetch)')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Aadhaar Number</span><span class="kv-value">${masked}</span></div>
      <div class="kv-row"><span class="kv-label">Aadhaar OTP Verification</span><span class="kv-value">✅ Verified</span></div>
      <div class="kv-row"><span class="kv-label">Name (from Aadhaar XML)</span><span class="kv-value">${escapeHtml(client.name)}</span></div>
      <div class="kv-row"><span class="kv-label">DOB (from Aadhaar XML)</span><span class="kv-value">${formatDate(client.dob)}</span></div>
      <div class="kv-row"><span class="kv-label">Gender</span><span class="kv-value">${client.gender}</span></div>
      <div class="kv-row"><span class="kv-label">Photo</span><span class="kv-value">✅ Retrieved</span></div>
      <div class="kv-row"><span class="kv-label">Overall KYC Status</span><span class="kv-value"><span class="pill ${statusPillClass(k.status)}"><span class="dot"></span>${k.status}</span></span></div>
    </div>`;
}

/* 5.6 — Employment Details */
function employmentSection(app) {
  const e = app.employment;
  return `
    ${sectionHeader('Employment Details', 'Income and employment information provided by the applicant')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Employment Type</span><span class="kv-value">${e.type}</span></div>
      <div class="kv-row"><span class="kv-label">Employer / Business Name</span><span class="kv-value">${escapeHtml(e.employer)}</span></div>
      <div class="kv-row"><span class="kv-label">Designation</span><span class="kv-value">${escapeHtml(e.designation)}</span></div>
      <div class="kv-row"><span class="kv-label">Monthly Income</span><span class="kv-value blue">${formatINR(e.monthlyIncome)}</span></div>
      <div class="kv-row"><span class="kv-label">Work Experience</span><span class="kv-value">${e.experienceYears} years</span></div>
      <div class="kv-row"><span class="kv-label">Negative Employer List Check</span><span class="kv-value">✅ Passed</span></div>
    </div>`;
}

/* 5.7 — KYC QC Checks */
function kycQCSection(app) {
  const rng = seededRng(app.id + ':kycqc');
  const nameScore = rngInt(rng, 84, 99);
  const addressScore = rngInt(rng, 76, 98);
  return `
    ${sectionHeader('KYC QC Checks', 'Applicant-entered details cross-verified against Aadhaar KYC data')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Name Match Score (vs Aadhaar)</span><span class="kv-value">${nameScore}% — ${nameScore >= 80 ? '✅ Passed' : '⚠️ Below threshold'}</span></div>
      <div class="kv-row"><span class="kv-label">Address Match Score (vs Aadhaar)</span><span class="kv-value">${addressScore}% — ${addressScore >= 70 ? '✅ Passed' : '⚠️ Below threshold'}</span></div>
      <div class="kv-row"><span class="kv-label">Checked Via</span><span class="kv-value">Karza — Name &amp; Address Match</span></div>
    </div>`;
}

/* 5.8 — Bank Statement (Account Aggregator) */
function bankStatementAASection(app) {
  const rng = seededRng(app.id + ':aa');
  const bank = rngPick(rng, BANK_NAMES);
  return `
    ${sectionHeader('Bank Statement – Account Aggregator', 'Digitally fetched via the AA framework with explicit customer consent')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Consent Status</span><span class="kv-value">✅ Given</span></div>
      <div class="kv-row"><span class="kv-label">Bank Selected</span><span class="kv-value">${bank}</span></div>
      <div class="kv-row"><span class="kv-label">Fetch Status</span><span class="kv-value">✅ Success</span></div>
      <div class="kv-row"><span class="kv-label">Statement Duration Fetched</span><span class="kv-value">Last 6 months</span></div>
    </div>`;
}

/* 5.9 — Bank Statement Analysis */
function bankStatementAnalysisSection(app) {
  const b = app.bankStatement;
  const oti = Math.min(75, 22 + app.bureau.existingLoans * 9 + b.bounces * 4);
  return `
    ${sectionHeader('Bank Statement Analysis', `Analysis period: ${b.statementPeriod}`)}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Average Monthly Balance</span><span class="kv-value blue">${formatINR(b.avgMonthlyBalance)}</span></div>
      <div class="kv-row"><span class="kv-label">Average Monthly Credits</span><span class="kv-value blue">${formatINR(b.avgMonthlyCredit)}</span></div>
      <div class="kv-row"><span class="kv-label">Cheque / ECS Bounces (6m)</span><span class="kv-value">${b.bounces} ${b.bounces > 3 ? '⚠️ Above threshold' : ''}</span></div>
      <div class="kv-row"><span class="kv-label">Obligation-to-Income (OTI) Ratio</span><span class="kv-value">${oti}% ${oti > 50 ? '⚠️ Above threshold' : '✅ Within threshold'}</span></div>
      <div class="kv-row"><span class="kv-label">Statement Period Analyzed</span><span class="kv-value">${b.statementPeriod}</span></div>
    </div>`;
}

/* 5.10 — Bureau Pull (Experian) */
function bureauPullSection(app, client) {
  const b = app.bureau;
  const color = b.score >= 750 ? '#2e9e5b' : b.score >= 650 ? '#a5610a' : '#c0362c';
  const priorLoan = LOAN_ACCOUNTS.find(l => l.clientId === client.id && l.applicationId !== app.id && l.status === 'Settled');
  return `
    ${sectionHeader('Bureau Pull – Experian', 'Credit bureau report fetched ahead of final scoring')}
    <div style="display:flex;gap:36px;align-items:center;flex-wrap:wrap">
      ${circularGauge(Math.round((b.score / 900) * 100), { size: 120, stroke: 10, color, label: b.score, fontSize: 26 })}
      <div class="kv-list" style="flex:1;min-width:260px">
        <div class="kv-row"><span class="kv-label">Bureau</span><span class="kv-value">${b.bureauName}</span></div>
        <div class="kv-row"><span class="kv-label">Score</span><span class="kv-value" style="color:${color}">${b.score} / 900</span></div>
        <div class="kv-row"><span class="kv-label">Enquiries (Last 6 months)</span><span class="kv-value">${b.enquiries6m}</span></div>
        <div class="kv-row"><span class="kv-label">Existing Loans</span><span class="kv-value">${b.existingLoans}</span></div>
        <div class="kv-row"><span class="kv-label">Active NPA / Write-off / Settlement Flag</span><span class="kv-value">${priorLoan ? `⚠️ Yes — prior loan #${priorLoan.loanAccountNo} reported Settled` : 'No'}</span></div>
      </div>
    </div>`;
}

/* 5.11 — Score Card and Loan Offer Generation */
function offerSection(app, isCoLending, roi) {
  const o = app.offer;
  const score = Math.round((app.bureau.score / 900) * 100);
  const base = `
    ${sectionHeader('Score Card & Loan Offer Generation', 'Composite score computed from KYC, employment, bank statement and bureau data')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Composite Eligibility Score</span><span class="kv-value blue">${score} / 100</span></div>
      <div class="kv-row"><span class="kv-label">Approved / Proposed Amount</span><span class="kv-value blue">${o.approvedAmount ? formatINR(o.approvedAmount) : formatINR(app.loanAmount) + ' (proposed)'}</span></div>
      <div class="kv-row"><span class="kv-label">Tenure</span><span class="kv-value">${o.tenureMonths} Months</span></div>
      <div class="kv-row"><span class="kv-label">Rate of Interest ${isCoLending ? '(Blended)' : ''}</span><span class="kv-value">${roi.toFixed(2)}% p.a.</span></div>
      <div class="kv-row"><span class="kv-label">Estimated EMI</span><span class="kv-value">${o.emi ? formatINR(o.emi) : '—'}</span></div>
      <div class="kv-row"><span class="kv-label">Processing Fee</span><span class="kv-value">${o.processingFee ? formatINR(o.processingFee) : '—'}</span></div>
    </div>`;

  if (!isCoLending) return base;

  return base + `
    <div style="margin-top:22px">
      <div class="card-heading" style="margin-bottom:10px">Co-Lending Split — Blended ROI Breakdown</div>
      <div class="lender-split">
        ${app.lenders.map((l, i) => `
          <div class="lender-card">
            <div class="lender-name">${l.name}<span class="lender-badge ${i === 1 ? 'secondary' : ''}">${l.share}% Share</span></div>
            <div class="kv-list">
              <div class="kv-row"><span class="kv-label">Funding Share</span><span class="kv-value">${formatINR(Math.round(app.loanAmount * l.share / 100))}</span></div>
              <div class="kv-row"><span class="kv-label">Lender ROI</span><span class="kv-value">${l.roi.toFixed(2)}% p.a.</span></div>
              <div class="kv-row"><span class="kv-label">Policy Threshold</span><span class="kv-value">✅ Cleared</span></div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="disclosure-note">
        <b>Dual-Lender Disclosure:</b> This loan is funded jointly by ${app.lenders[0].name} and ${app.lenders[1].name}
        under a Co-Lending arrangement in an ${app.lenders[0].share}:${app.lenders[1].share} funding ratio, in accordance with
        applicable co-lending guidelines. The blended rate of interest of <b>${roi.toFixed(2)}% p.a.</b> shown to the borrower is
        the weighted average of each lender's individual rate based on their funding share. Interest income, principal
        repayment and risk are apportioned between the lenders in the same ${app.lenders[0].share}:${app.lenders[1].share} ratio.
        The offer required clearing both lenders' individual policy thresholds, not just one.
      </div>
    </div>`;
}

/* 5.12 — Application Review */
function applicationReviewSection(app, isCoLending, isCurrent) {
  const passedBureau = app.bureau.score >= 700;
  const passedBank = app.bankStatement.bounces <= 1;
  let signoff;
  if (!isCoLending) {
    signoff = `<div class="kv-row"><span class="kv-label">ABC Bank Reviewer</span><span class="kv-value">${escapeHtml(app.assignedTo)} — ${isCurrent ? 'Under Review' : '✅ Approved'}</span></div>`;
  } else if (isCurrent) {
    signoff = `
      <div class="kv-row"><span class="kv-label">ABC Bank Sign-off</span><span class="kv-value">✅ Approved</span></div>
      <div class="kv-row"><span class="kv-label">Muffin NBFC Sign-off</span><span class="kv-value">⏳ Pending Review</span></div>`;
  } else {
    signoff = `
      <div class="kv-row"><span class="kv-label">ABC Bank Sign-off</span><span class="kv-value">✅ Approved</span></div>
      <div class="kv-row"><span class="kv-label">Muffin NBFC Sign-off</span><span class="kv-value">✅ Approved</span></div>`;
  }
  const decision = app.status === 'Rejected' ? 'Declined' : (isCurrent ? 'Pending Final Decision' : 'Recommended for Approval');
  return `
    ${sectionHeader('Application Review', 'Manual credit review of the consolidated application')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Reviewed By</span><span class="kv-value">${escapeHtml(app.assignedTo)}</span></div>
      <div class="kv-row"><span class="kv-label">Decision</span><span class="kv-value">${decision}</span></div>
      <div class="kv-row"><span class="kv-label">Bureau Score Check</span><span class="kv-value">${passedBureau ? '✅ Passed' : '⚠️ Below Threshold'}</span></div>
      <div class="kv-row"><span class="kv-label">Bank Statement Check</span><span class="kv-value">${passedBank ? '✅ Passed' : '⚠️ Flagged'}</span></div>
      ${signoff}
    </div>
    ${isCoLending ? `<div class="disclosure-note" style="margin-top:16px">Applications above the high-value threshold require sequential/dual sign-off from both ABC Bank and Muffin NBFC before proceeding, since both lenders share funding and risk on this loan.</div>` : ''}`;
}

/* 5.13 — Modify Offer Details */
const MODIFIED_OFFER_APPS = ['APP-000521', 'APP-000526'];
function modifyOfferSection(app) {
  const rng = seededRng(app.id + ':modify');
  const emiDueDate = rngInt(rng, 1, 10);
  const wasModified = MODIFIED_OFFER_APPS.includes(app.id);
  const o = app.offer;
  if (!wasModified) {
    return `
      ${sectionHeader('Modify Offer Details', 'Reviewer/agent adjustments to the generated offer, if any')}
      <div class="kv-list">
        <div class="kv-row"><span class="kv-label">Offer Modified?</span><span class="kv-value">No — accepted as originally generated</span></div>
        <div class="kv-row"><span class="kv-label">Customer's Preferred EMI Due Date</span><span class="kv-value">${emiDueDate}${emiDueDate === 1 ? 'st' : emiDueDate === 2 ? 'nd' : emiDueDate === 3 ? 'rd' : 'th'} of the month</span></div>
      </div>`;
  }
  const originalAmount = Math.round((o.approvedAmount || app.loanAmount) * 0.92 / 1000) * 1000;
  const originalTenure = o.tenureMonths - 6;
  return `
    ${sectionHeader('Modify Offer Details', 'Reviewer/agent adjustments to the generated offer')}
    <div class="table-wrap" style="box-shadow:none;border:1px solid var(--color-border)">
      <table class="data-table">
        <thead><tr><th>Parameter</th><th>Original</th><th>Modified</th></tr></thead>
        <tbody>
          <tr><td class="cell-primary">Loan Amount</td><td>${formatINR(originalAmount)}</td><td class="kv-value blue">${formatINR(o.approvedAmount)}</td></tr>
          <tr><td class="cell-primary">Tenure</td><td>${originalTenure} Months</td><td class="kv-value blue">${o.tenureMonths} Months</td></tr>
        </tbody>
      </table>
    </div>
    <div class="kv-list" style="margin-top:14px">
      <div class="kv-row"><span class="kv-label">Customer's Preferred EMI Due Date</span><span class="kv-value">${emiDueDate}${emiDueDate === 1 ? 'st' : emiDueDate === 2 ? 'nd' : emiDueDate === 3 ? 'rd' : 'th'} of the month</span></div>
      <div class="kv-row"><span class="kv-label">Modification Reason</span><span class="kv-value">Tenure extended within eligible band at customer's request to lower EMI burden</span></div>
    </div>`;
}

/* 5.14 — Document Docket Generation */
function documentDocketSection(app, isCoLending) {
  const docs = [
    { name: 'Sanction Letter', status: 'Generated' },
    { name: 'Key Facts Statement (KFS)', status: 'Generated' },
    { name: 'Terms & Conditions', status: 'Generated' },
    { name: 'Repayment Schedule (RPS)', status: 'Generated' },
  ];
  return `
    ${sectionHeader('Document Docket Generation', 'Sanction Letter, KFS, T&C and Repayment Schedule')}
    <div class="table-wrap" style="box-shadow:none;border:1px solid var(--color-border)">
      <table class="data-table">
        <thead><tr><th>Document</th><th>Status</th></tr></thead>
        <tbody>
          ${docs.map(d => `<tr><td class="cell-primary">${escapeHtml(d.name)}</td><td><span class="pill ${statusPillClass(d.status)}"><span class="dot"></span>${d.status}</span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>
    ${isCoLending ? `<div class="disclosure-note" style="margin-top:16px">Sanction Letter and KFS explicitly disclose both ABC Bank's and Muffin NBFC's names and their respective 80:20 funding shares, per co-lending disclosure norms. The Repayment Schedule itself is structurally identical to Sole Lending — the 80:20 split is a backend ledger computation, not shown on the customer-facing schedule.</div>` : ''}`;
}

/* 5.15 — Document e-Sign (Digio) */
function eSignSection(app) {
  const rng = seededRng(app.id + ':esign');
  const certId = `DIGIO-${rngDigits(rng, 10)}`;
  return `
    ${sectionHeader('Document e-Sign – Digio', 'Aadhaar OTP-based e-Sign on the full document docket')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">e-Sign Status</span><span class="kv-value"><span class="pill pill-green"><span class="dot"></span>Signed</span></span></div>
      <div class="kv-row"><span class="kv-label">Authentication Method</span><span class="kv-value">Aadhaar OTP (via Digio)</span></div>
      <div class="kv-row"><span class="kv-label">Digio Certificate ID</span><span class="kv-value">${certId}</span></div>
      <div class="kv-row"><span class="kv-label">Documents Signed</span><span class="kv-value">Sanction Letter, KFS, T&amp;C, RPS (all 4 of 4)</span></div>
    </div>`;
}

/* 5.16 — Bank Account Verification */
function bankAccountVerificationSection(app, client) {
  const rng = seededRng(app.id + ':bankacct');
  const bank = rngPick(rng, BANK_NAMES);
  const acctNo = maskedNumber(rng, 2, 12);
  const ifsc = `${bank.replace(/[^A-Z]/g, '').slice(0, 4).padEnd(4, 'X')}0${rngDigits(rng, 6)}`;
  return `
    ${sectionHeader('Bank Account Verification', 'Penny-drop verification of the EMI debit / disbursement account via Karza')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Bank</span><span class="kv-value">${bank}</span></div>
      <div class="kv-row"><span class="kv-label">Account Number</span><span class="kv-value">${acctNo}</span></div>
      <div class="kv-row"><span class="kv-label">IFSC</span><span class="kv-value">${ifsc}</span></div>
      <div class="kv-row"><span class="kv-label">Penny-Drop Status</span><span class="kv-value">✅ Success — Account Active</span></div>
      <div class="kv-row"><span class="kv-label">Account Holder Name Match</span><span class="kv-value">✅ Matches ${escapeHtml(client.name)}</span></div>
    </div>`;
}

/* 5.17 — e-NACH Registration */
function eNachSection(app, isCoLending) {
  const rng = seededRng(app.id + ':enach');
  const method = rngPick(rng, ['Net Banking', 'Debit Card', 'Aadhaar OTP']);
  const mandateRef = `MNDT${rngDigits(rng, 12)}`;
  const registeredEntity = isCoLending ? 'Muffin NBFC (collecting on behalf of both lenders)' : 'ABC Bank';
  return `
    ${sectionHeader('e-NACH Registration', 'Mandate authorizing automatic future EMI debits')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Mandate Status</span><span class="kv-value"><span class="pill pill-green"><span class="dot"></span>Active</span></span></div>
      <div class="kv-row"><span class="kv-label">Mandate Reference No.</span><span class="kv-value">${mandateRef}</span></div>
      <div class="kv-row"><span class="kv-label">Authorization Method</span><span class="kv-value">${method}</span></div>
      <div class="kv-row"><span class="kv-label">Registered In Favor Of</span><span class="kv-value">${registeredEntity}</span></div>
      <div class="kv-row"><span class="kv-label">Registered Via</span><span class="kv-value">NPCI-integrated e-NACH provider</span></div>
    </div>`;
}

/* 5.18 — Disbursement (Kotak Bank) */
function disbursementSection(app, isCoLending) {
  const loanAccount = LOAN_ACCOUNTS.find(l => l.applicationId === app.id);
  const disbursedDate = loanAccount ? loanAccount.disbursementDate : app.appliedDate;
  const amount = app.offer.approvedAmount || app.loanAmount;
  const legs = isCoLending
    ? app.lenders.map(l => ({ name: l.name, amount: Math.round(amount * l.share / 100), share: l.share }))
    : [{ name: app.lenders[0].name, amount, share: 100 }];
  return `
    ${sectionHeader('Disbursement – Kotak Bank', 'Final step of the LOS journey — sanctioned amount disbursed via Kotak Bank\'s payout API')}
    <div class="kv-list">
      <div class="kv-row"><span class="kv-label">Disbursement Status</span><span class="kv-value"><span class="pill pill-green"><span class="dot"></span>Success</span></span></div>
      <div class="kv-row"><span class="kv-label">Disbursement Date</span><span class="kv-value">${formatDate(disbursedDate)}</span></div>
      <div class="kv-row"><span class="kv-label">Total Disbursed Amount</span><span class="kv-value blue">${formatINR(amount)}</span></div>
      <div class="kv-row"><span class="kv-label">Payout Vendor</span><span class="kv-value">Kotak Bank</span></div>
    </div>
    ${isCoLending ? `
    <div style="margin-top:22px">
      <div class="card-heading" style="margin-bottom:10px">Disbursement Legs — Pooled Account</div>
      <div class="lender-split">
        ${legs.map((l, i) => `
          <div class="lender-card">
            <div class="lender-name">${l.name}<span class="lender-badge ${i === 1 ? 'secondary' : ''}">${l.share}% Share</span></div>
            <div class="kv-list">
              <div class="kv-row"><span class="kv-label">Leg Amount</span><span class="kv-value">${formatINR(l.amount)}</span></div>
              <div class="kv-row"><span class="kv-label">Status</span><span class="kv-value">✅ Reflected</span></div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="disclosure-note">Both disbursement legs were funded into a pooled account and disbursed to the customer together, reflected in both lenders' books within the RBI-mandated 24-hour reconciliation window.</div>
    </div>` : ''}
    <div class="bottom-action-bar">
      ${loanAccount ? `<a class="btn btn-primary" href="#/accounts/${loanAccount.id}">View Loan Account →</a>` : ''}
    </div>`;
}

function applicantsPanel(app, client) {
  const e = app.employment;
  return `
    <div class="card-grid">
      <div class="card card-accent">
        <div class="card-heading">Applicant Profile</div>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-label">Name</span><span class="kv-value">${escapeHtml(client.name)}</span></div>
          <div class="kv-row"><span class="kv-label">Customer ID</span><span class="kv-value">${client.customerId}</span></div>
          <div class="kv-row"><span class="kv-label">Mobile</span><span class="kv-value">${client.mobile}</span></div>
          <div class="kv-row"><span class="kv-label">Email</span><span class="kv-value">${escapeHtml(client.email)}</span></div>
          <div class="kv-row"><span class="kv-label">PAN</span><span class="kv-value">${client.pan}</span></div>
        </div>
      </div>
      <div class="card card-accent">
        <div class="card-heading">Employment Snapshot</div>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-label">Employer</span><span class="kv-value">${escapeHtml(e.employer)}</span></div>
          <div class="kv-row"><span class="kv-label">Designation</span><span class="kv-value">${escapeHtml(e.designation)}</span></div>
          <div class="kv-row"><span class="kv-label">Monthly Income</span><span class="kv-value blue">${formatINR(e.monthlyIncome)}</span></div>
        </div>
      </div>
    </div>`;
}

function documentsPanel(app, currentOrder, isCoLending) {
  const docketStep = APP_STEPS.find(s => s.key === 'documentDocket');
  const reached = app.status === 'Disbursed' || docketStep.order <= currentOrder;
  return `<div class="card card-accent">${reached ? documentDocketSection(app, isCoLending) : notStartedSection('Document Docket Generation')}</div>`;
}

function notesPanel(app) {
  const notes = [
    { by: app.assignedTo, date: app.appliedDate, text: 'Application received and KYC initiated.' },
    { by: app.assignedTo, date: app.appliedDate, text: `Purpose of loan verified as "${app.purpose}". Proceeding with document collection.` },
  ];
  if (app.status === 'Rejected') notes.push({ by: app.assignedTo, date: app.appliedDate, text: 'Application declined due to policy and bureau checks not being met.' });
  if (app.status === 'Disbursed') notes.push({ by: app.assignedTo, date: app.appliedDate, text: 'Loan approved, sanction letter generated and funds disbursed successfully.' });
  return `
    <div class="card card-accent">
      <div class="card-heading">Notes & Activity</div>
      <div class="kv-list">
        ${notes.map(n => `
          <div class="kv-row" style="align-items:flex-start">
            <span class="kv-label" style="min-width:110px">${formatDate(n.date)}</span>
            <span class="kv-value" style="text-align:left;font-weight:500">${escapeHtml(n.text)} <span class="text-secondary">— ${escapeHtml(n.by)}</span></span>
          </div>
        `).join('')}
      </div>
    </div>`;
}
