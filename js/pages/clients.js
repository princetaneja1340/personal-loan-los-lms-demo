function renderClientsList(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Clients</h1>
        <div class="page-subtitle">${CLIENTS.length} clients on record</div>
      </div>
    </div>

    <div class="table-toolbar">
      <input class="search-input" id="clientSearch" type="text" placeholder="Search by name, mobile or PAN...">
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Client Name</th>
            <th>Mobile</th>
            <th>PAN</th>
            <th>Applications</th>
            <th>Loan Accounts</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="clientsTbody"></tbody>
      </table>
    </div>
  `;

  const tbody = container.querySelector('#clientsTbody');
  const renderRows = (list) => {
    tbody.innerHTML = list.map(c => {
      const apps = getApplicationsByClient(c.id).length;
      const loans = getLoanAccountsByClient(c.id).length;
      return `
        <tr class="clickable" onclick="navigate('#/clients/${c.id}')">
          <td class="cell-primary">${escapeHtml(c.name)}</td>
          <td>${escapeHtml(c.mobile)}</td>
          <td>${escapeHtml(c.pan)}</td>
          <td>${apps}</td>
          <td>${loans}</td>
          <td><span class="pill ${statusPillClass(c.status)}"><span class="dot"></span>${c.status}</span></td>
        </tr>`;
    }).join('') || `<tr><td colspan="6"><div class="empty-state">No clients found</div></td></tr>`;
  };
  renderRows(CLIENTS);

  container.querySelector('#clientSearch').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    const filtered = CLIENTS.filter(c =>
      c.name.toLowerCase().includes(q) || c.mobile.toLowerCase().includes(q) || c.pan.toLowerCase().includes(q)
    );
    renderRows(filtered);
  });
}

function renderClientDetail(container, clientId) {
  const client = getClientById(clientId);
  if (!client) { container.innerHTML = notFoundBlock('Client', '#/clients'); return; }

  const apps = getApplicationsByClient(clientId);
  const loans = getLoanAccountsByClient(clientId);

  container.innerHTML = `
    <div class="breadcrumb">
      <a href="#/clients">Clients</a><span class="sep">/</span><span class="current">${escapeHtml(client.name)}</span>
    </div>

    <div class="detail-header-card" style="padding-bottom:20px">
      <div class="detail-header-top">
        <div class="detail-header-identity">
          <div class="avatar-lg">${initials(client.name)}</div>
          <div class="identity-block">
            <h1>${escapeHtml(client.name)}</h1>
            <div class="identity-meta">
              <span>Customer ID: <b>${client.customerId}</b></span>
              <span>Mobile: <b>${client.mobile}</b></span>
              <span>PAN: <b>${client.pan}</b></span>
            </div>
          </div>
        </div>
        <span class="pill ${statusPillClass(client.status)}"><span class="dot"></span>${client.status}</span>
      </div>
    </div>

    <div class="card-grid section-gap">
      <div class="card card-accent">
        <div class="card-heading">Profile Information</div>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-label">Full Name</span><span class="kv-value">${escapeHtml(client.name)}</span></div>
          <div class="kv-row"><span class="kv-label">Date of Birth</span><span class="kv-value">${formatDate(client.dob)}</span></div>
          <div class="kv-row"><span class="kv-label">Gender</span><span class="kv-value">${client.gender}</span></div>
          <div class="kv-row"><span class="kv-label">Email</span><span class="kv-value">${escapeHtml(client.email)}</span></div>
          <div class="kv-row"><span class="kv-label">Mobile</span><span class="kv-value">${client.mobile}</span></div>
          <div class="kv-row"><span class="kv-label">PAN</span><span class="kv-value">${client.pan}</span></div>
        </div>
      </div>
      <div class="card card-accent">
        <div class="card-heading">Address</div>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-label">Registered Address</span><span class="kv-value" style="text-align:right;max-width:60%">${escapeHtml(client.address)}</span></div>
          <div class="kv-row"><span class="kv-label">Applications on File</span><span class="kv-value blue">${apps.length}</span></div>
          <div class="kv-row"><span class="kv-label">Loan Accounts on File</span><span class="kv-value blue">${loans.length}</span></div>
        </div>
      </div>
    </div>

    <div class="card card-accent section-gap">
      <div class="card-heading">Linked Loan Applications</div>
      ${apps.length ? `
      <div class="table-wrap" style="box-shadow:none;border:none">
        <table class="data-table">
          <thead><tr><th>Application No</th><th>Product</th><th>Loan Amount</th><th>Stage</th><th>Status</th><th>Applied On</th></tr></thead>
          <tbody>
          ${apps.map(a => `
            <tr class="clickable" onclick="navigate('#/applications/${a.id}')">
              <td class="cell-primary">#${a.appNo.slice(-6)}</td>
              <td>${escapeHtml(productDisplayName('Personal Loan', a.lendingModel))}</td>
              <td>${formatINR(a.loanAmount)}</td>
              <td>${escapeHtml(stageDisplayLabel(a))}</td>
              <td><span class="pill ${statusPillClass(a.status)}"><span class="dot"></span>${a.status}</span></td>
              <td>${formatDate(a.appliedDate)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>` : `<div class="empty-state">No applications linked to this client</div>`}
    </div>

    <div class="card card-accent">
      <div class="card-heading">Linked Loan Accounts</div>
      ${loans.length ? `
      <div class="table-wrap" style="box-shadow:none;border:none">
        <table class="data-table">
          <thead><tr><th>Loan ID</th><th>Product</th><th>Outstanding</th><th>Status</th></tr></thead>
          <tbody>
          ${loans.map(l => {
            const summary = loanAccountSummary(l);
            const bucket = dpdBucketInfo(l.status, l.dpd);
            return `
            <tr class="clickable" onclick="navigate('#/accounts/${l.id}')">
              <td class="cell-primary">#${l.loanAccountNo}</td>
              <td>${escapeHtml(productDisplayName(l.productName, l.lendingModel))}</td>
              <td>${formatINR(summary.outstandingPrincipal)}</td>
              <td><span class="pill ${bucket.pill}"><span class="dot"></span>${bucket.label}</span></td>
            </tr>`;
          }).join('')}
          </tbody>
        </table>
      </div>` : `<div class="empty-state">No loan accounts linked to this client</div>`}
    </div>
  `;
}

function notFoundBlock(entity, backHref) {
  return `<div class="empty-state">
    <p>${entity} not found.</p>
    <a href="${backHref}">Back to list</a>
  </div>`;
}
