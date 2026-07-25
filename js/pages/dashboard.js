function renderDashboard(container) {
  const totalApplications = APPLICATIONS.length;
  const activeLoans = LOAN_ACCOUNTS.filter(a => a.status === 'Active').length;
  const pendingReviews = APPLICATIONS.filter(a => a.status === 'In Progress').length;
  const overdueAccounts = LOAN_ACCOUNTS.filter(a => a.status === 'Overdue').length;

  const recentApps = [...APPLICATIONS]
    .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
    .slice(0, 6);

  const stageCounts = {};
  APPLICATIONS.forEach(a => {
    const label = stageDisplayLabel(a);
    stageCounts[label] = (stageCounts[label] || 0) + 1;
  });
  const maxStage = Math.max(...Object.values(stageCounts));

  const soleCount = LOAN_ACCOUNTS.filter(a => a.lendingModel === 'Sole').length;
  const coCount = LOAN_ACCOUNTS.filter(a => a.lendingModel === 'Co-Lending').length;
  const maxModel = Math.max(soleCount, coCount);

  const overdueList = [...LOAN_ACCOUNTS]
    .filter(a => a.status === 'Overdue')
    .sort((a, b) => b.dpd - a.dpd)
    .slice(0, 6);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <div class="page-subtitle">Overview across loan applications and active loan accounts</div>
      </div>
    </div>

    <div class="stat-cards">
      ${statCard('📄', 'blue', totalApplications, 'Total Applications')}
      ${statCard('💼', 'green', activeLoans, 'Active Loans')}
      ${statCard('⏳', 'amber', pendingReviews, 'Pending Reviews')}
      ${statCard('⚠️', 'red', overdueAccounts, 'Overdue Accounts')}
    </div>

    <div class="widget-grid">
      <div class="card card-accent section-gap">
        <div class="card-heading">Recent Applications</div>
        <div class="mini-list">
          ${recentApps.map(a => {
            const client = getClientById(a.clientId);
            return `
              <div class="mini-list-row clickable" style="cursor:pointer" onclick="navigate('#/applications/${a.id}')">
                <div>
                  <div class="mini-list-name">${escapeHtml(client.name)}</div>
                  <div class="mini-list-sub">${escapeHtml(productDisplayName('Personal Loan', a.lendingModel))} · ${formatDate(a.appliedDate)}</div>
                </div>
                <div style="text-align:right">
                  <div class="mini-list-name">${formatINR(a.loanAmount)}</div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>

      <div>
        <div class="card card-accent section-gap">
          <div class="card-heading">Applications by Stage</div>
          ${Object.entries(stageCounts).map(([stage, count]) => `
            <div class="bar-row">
              <div class="bar-label">${escapeHtml(stage)}</div>
              <div class="bar-track"><div class="bar-fill" style="width:${(count / maxStage) * 100}%"></div></div>
              <div class="bar-value">${count}</div>
            </div>
          `).join('')}
        </div>

        <div class="card card-accent">
          <div class="card-heading">Loan Accounts by Lending Model</div>
          <div class="bar-row">
            <div class="bar-label">Sole Lending</div>
            <div class="bar-track"><div class="bar-fill" style="width:${(soleCount / maxModel) * 100}%"></div></div>
            <div class="bar-value">${soleCount}</div>
          </div>
          <div class="bar-row">
            <div class="bar-label">Co-Lending</div>
            <div class="bar-track"><div class="bar-fill" style="width:${(coCount / maxModel) * 100}%; background:#6b2fb3"></div></div>
            <div class="bar-value">${coCount}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-accent" style="margin-top:18px">
      <div class="card-heading">Overdue Loan Accounts</div>
      ${overdueList.length ? `
      <div class="table-wrap" style="box-shadow:none;border:none">
        <table class="data-table">
          <thead><tr><th>Loan ID</th><th>Customer</th><th>Product</th><th>Outstanding</th><th>DPD</th></tr></thead>
          <tbody>
            ${overdueList.map(a => {
              const client = getClientById(a.clientId);
              const summary = loanAccountSummary(a);
              const bucket = dpdBucketInfo(a.status, a.dpd);
              return `
                <tr class="clickable" onclick="navigate('#/accounts/${a.id}')">
                  <td class="cell-primary">#${a.loanAccountNo}</td>
                  <td>${escapeHtml(client.name)}</td>
                  <td>${escapeHtml(productDisplayName(a.productName, a.lendingModel))}</td>
                  <td>${formatINR(summary.outstandingPrincipal)}</td>
                  <td><span class="pill ${bucket.pill}"><span class="dot"></span>${bucket.label}</span></td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>` : `<div class="empty-state">No overdue accounts 🎉</div>`}
    </div>
  `;
}

function statCard(icon, colorClass, value, label) {
  return `
    <div class="stat-card">
      <div class="icon-box ${colorClass}">${icon}</div>
      <div>
        <div class="stat-value">${value}</div>
        <div class="stat-label">${label}</div>
      </div>
    </div>`;
}
