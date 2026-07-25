/* ==========================================================================
   Fictional demo dataset for the Personal Loan LOS + LMS
   All data is invented for demonstration purposes only.
   ========================================================================== */

const LENDER_ABC = 'ABC Bank';
const LENDER_MUFFIN = 'Muffin NBFC';

function coLenders(roiAbc, roiMuffin) {
  return [
    { name: LENDER_ABC, share: 80, roi: roiAbc },
    { name: LENDER_MUFFIN, share: 20, roi: roiMuffin },
  ];
}
function soleLender(name, roi) {
  return [{ name, share: 100, roi }];
}
function blendedRoi(lenders) {
  const v = lenders.reduce((s, l) => s + (l.share / 100) * l.roi, 0);
  return Math.round(v * 100) / 100;
}
function productDisplayName(baseName, lendingModel) {
  return `${baseName} - ${lendingModel === 'Sole' ? 'Sole Lending' : 'Co-Lending'}`;
}

/* --------------------------------------------------------------------------
   Clients
   -------------------------------------------------------------------------- */
const CLIENTS = [
  { id: 'CL-0001', customerId: 'DEMO00000187', name: 'Priya Sharma', mobile: '+91 98765 43210', pan: 'AXZPS4821K', email: 'priya.sharma@example.com', dob: '1992-04-14', gender: 'Female', address: 'B-204, Lakeview Residency, Baner Road, Pune, Maharashtra 411045', status: 'Active' },
  { id: 'CL-0002', customerId: 'DEMO00000188', name: 'Arjun Mehta', mobile: '+91 98201 11234', pan: 'BXTPM3120L', email: 'arjun.mehta@example.com', dob: '1988-11-02', gender: 'Male', address: '14, Shanti Nagar, Andheri East, Mumbai, Maharashtra 400069', status: 'Active' },
  { id: 'CL-0003', customerId: 'DEMO00000189', name: 'Sunita Rao', mobile: '+91 90080 22456', pan: 'CVRPR7788M', email: 'sunita.rao@example.com', dob: '1985-07-23', gender: 'Female', address: '22/3, Jayanagar 4th Block, Bengaluru, Karnataka 560011', status: 'Active' },
  { id: 'CL-0004', customerId: 'DEMO00000190', name: 'Kavita Iyer', mobile: '+91 99870 33678', pan: 'DPYPI9091N', email: 'kavita.iyer@example.com', dob: '1995-01-30', gender: 'Female', address: '7, Kaveri Apartments, T Nagar, Chennai, Tamil Nadu 600017', status: 'Active' },
  { id: 'CL-0005', customerId: 'DEMO00000191', name: 'Rohan Kapoor', mobile: '+91 97170 44890', pan: 'EFKPK2233P', email: 'rohan.kapoor@example.com', dob: '1990-09-18', gender: 'Male', address: '45, Sector 21, Rohini, Delhi 110086', status: 'Active' },
  { id: 'CL-0006', customerId: 'DEMO00000192', name: 'Ananya Desai', mobile: '+91 96190 55012', pan: 'FGLPD5544Q', email: 'ananya.desai@example.com', dob: '1993-03-11', gender: 'Female', address: '12, Satellite Road, Ahmedabad, Gujarat 380015', status: 'Active' },
  { id: 'CL-0007', customerId: 'DEMO00000193', name: 'Vikram Nair', mobile: '+91 95350 66234', pan: 'GHMPN6677R', email: 'vikram.nair@example.com', dob: '1987-12-05', gender: 'Male', address: '9, MG Road, Kochi, Kerala 682016', status: 'Active' },
  { id: 'CL-0008', customerId: 'DEMO00000194', name: 'Meera Pillai', mobile: '+91 94430 77456', pan: 'HIJPP8899S', email: 'meera.pillai@example.com', dob: '1991-06-27', gender: 'Female', address: '3, Model Colony, Pune, Maharashtra 411016', status: 'Active' },
  { id: 'CL-0009', customerId: 'DEMO00000195', name: 'Suresh Reddy', mobile: '+91 93810 88678', pan: 'IJKPR0011T', email: 'suresh.reddy@example.com', dob: '1983-02-19', gender: 'Male', address: '56, Banjara Hills, Hyderabad, Telangana 500034', status: 'Inactive' },
  { id: 'CL-0010', customerId: 'DEMO00000196', name: 'Neha Gupta', mobile: '+91 92260 99890', pan: 'JKLPG1122U', email: 'neha.gupta@example.com', dob: '1996-08-08', gender: 'Female', address: '18, Civil Lines, Jaipur, Rajasthan 302006', status: 'Active' },
  { id: 'CL-0011', customerId: 'DEMO00000197', name: 'Karthik Subramaniam', mobile: '+91 91010 10123', pan: 'KLMPS3344V', email: 'karthik.s@example.com', dob: '1989-10-15', gender: 'Male', address: '31, Anna Nagar, Chennai, Tamil Nadu 600040', status: 'Active' },
  { id: 'CL-0012', customerId: 'DEMO00000198', name: 'Divya Krishnan', mobile: '+91 90900 20345', pan: 'LMNPK4455W', email: 'divya.krishnan@example.com', dob: '1994-05-22', gender: 'Female', address: '5, Malviya Nagar, Jaipur, Rajasthan 302017', status: 'Active' },
];

/* --------------------------------------------------------------------------
   Loan Applications
   Stages: KYC, Bank Statement Analysis, Bureau Check, Underwriting, Offer Generation, Credit Review, Approval, Disbursed
   Status: In Progress, Approved, Rejected, Disbursed
   -------------------------------------------------------------------------- */
const APPLICATIONS = [
  {
    id: 'APP-000521', appNo: '000000000005729', clientId: 'CL-0001', purpose: 'Home Renovation',
    loanAmount: 500000, tenureMonths: 24, lendingModel: 'Co-Lending', lenders: coLenders(13.5, 17.0),
    stage: 'Disbursed', status: 'Disbursed', appliedDate: '2026-03-18', assignedTo: 'Abhilash K',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Nimbus Technologies Pvt Ltd', designation: 'Senior Product Manager', monthlyIncome: 185000, experienceYears: 7 },
    bankStatement: { avgMonthlyBalance: 142000, avgMonthlyCredit: 190000, bounces: 0, statementPeriod: 'Dec 2025 - Feb 2026' },
    bureau: { bureauName: 'Experian', score: 782, enquiries6m: 1, existingLoans: 1 },
    offer: { approvedAmount: 500000, tenureMonths: 24, processingFee: 5000, emi: 24280 },
  },
  {
    id: 'APP-000522', appNo: '000000000005730', clientId: 'CL-0002', purpose: 'Wedding Expenses',
    loanAmount: 300000, tenureMonths: 18, lendingModel: 'Sole', lenders: soleLender(LENDER_ABC, 14.0),
    stage: 'Disbursed', status: 'Disbursed', appliedDate: '2026-02-10', assignedTo: 'Abhilash K',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Orion Retail Pvt Ltd', designation: 'Store Manager', monthlyIncome: 92000, experienceYears: 5 },
    bankStatement: { avgMonthlyBalance: 58000, avgMonthlyCredit: 95000, bounces: 0, statementPeriod: 'Nov 2025 - Jan 2026' },
    bureau: { bureauName: 'Experian', score: 745, enquiries6m: 2, existingLoans: 0 },
    offer: { approvedAmount: 300000, tenureMonths: 18, processingFee: 3000, emi: 19010 },
  },
  {
    id: 'APP-000523', appNo: '000000000005731', clientId: 'CL-0003', purpose: 'Medical Emergency',
    loanAmount: 150000, tenureMonths: 12, lendingModel: 'Sole', lenders: soleLender(LENDER_MUFFIN, 18.5),
    stage: 'Disbursed', status: 'Disbursed', appliedDate: '2026-01-22', assignedTo: 'Divya N',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Self-Employed', employer: 'Rao Consulting Services', designation: 'Proprietor', monthlyIncome: 78000, experienceYears: 9 },
    bankStatement: { avgMonthlyBalance: 34000, avgMonthlyCredit: 81000, bounces: 1, statementPeriod: 'Oct 2025 - Dec 2025' },
    bureau: { bureauName: 'Experian', score: 701, enquiries6m: 3, existingLoans: 2 },
    offer: { approvedAmount: 150000, tenureMonths: 12, processingFee: 2250, emi: 13780 },
  },
  {
    id: 'APP-000524', appNo: '000000000005732', clientId: 'CL-0004', purpose: 'Consumer Durables',
    loanAmount: 100000, tenureMonths: 12, lendingModel: 'Co-Lending', lenders: coLenders(13.0, 16.5),
    stage: 'Disbursed', status: 'Disbursed', appliedDate: '2026-04-02', assignedTo: 'Abhilash K',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Coral Systems Ltd', designation: 'Software Engineer', monthlyIncome: 105000, experienceYears: 4 },
    bankStatement: { avgMonthlyBalance: 61000, avgMonthlyCredit: 108000, bounces: 0, statementPeriod: 'Jan 2026 - Mar 2026' },
    bureau: { bureauName: 'Experian', score: 760, enquiries6m: 1, existingLoans: 1 },
    offer: { approvedAmount: 100000, tenureMonths: 12, processingFee: 1000, emi: 9020 },
  },
  {
    id: 'APP-000525', appNo: '000000000005733', clientId: 'CL-0005', purpose: 'Travel',
    loanAmount: 220000, tenureMonths: 18, lendingModel: 'Sole', lenders: soleLender(LENDER_ABC, 13.75),
    stage: 'Disbursed', status: 'Disbursed', appliedDate: '2025-12-11', assignedTo: 'Divya N',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Blue Horizon Airlines', designation: 'Cabin Crew Lead', monthlyIncome: 88000, experienceYears: 6 },
    bankStatement: { avgMonthlyBalance: 45000, avgMonthlyCredit: 90000, bounces: 0, statementPeriod: 'Sep 2025 - Nov 2025' },
    bureau: { bureauName: 'Experian', score: 730, enquiries6m: 2, existingLoans: 1 },
    offer: { approvedAmount: 220000, tenureMonths: 18, processingFee: 2200, emi: 13980 },
  },
  {
    id: 'APP-000526', appNo: '000000000005734', clientId: 'CL-0006', purpose: 'Education Fees',
    loanAmount: 350000, tenureMonths: 24, lendingModel: 'Co-Lending', lenders: coLenders(12.75, 16.0),
    stage: 'Disbursed', status: 'Disbursed', appliedDate: '2025-11-05', assignedTo: 'Abhilash K',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Zenith Pharma Ltd', designation: 'Research Associate', monthlyIncome: 96000, experienceYears: 3 },
    bankStatement: { avgMonthlyBalance: 52000, avgMonthlyCredit: 98000, bounces: 0, statementPeriod: 'Aug 2025 - Oct 2025' },
    bureau: { bureauName: 'Experian', score: 715, enquiries6m: 2, existingLoans: 1 },
    offer: { approvedAmount: 350000, tenureMonths: 24, processingFee: 3500, emi: 16860 },
  },
  {
    id: 'APP-000527', appNo: '000000000005735', clientId: 'CL-0007', purpose: 'Debt Consolidation',
    loanAmount: 400000, tenureMonths: 36, lendingModel: 'Co-Lending', lenders: coLenders(13.25, 16.75),
    stage: 'applicationReview', status: 'In Progress', appliedDate: '2026-07-10', assignedTo: 'Divya N',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Marine Logistics Corp', designation: 'Operations Head', monthlyIncome: 140000, experienceYears: 10 },
    bankStatement: { avgMonthlyBalance: 88000, avgMonthlyCredit: 152000, bounces: 0, statementPeriod: 'Apr 2026 - Jun 2026' },
    bureau: { bureauName: 'Experian', score: 768, enquiries6m: 1, existingLoans: 2 },
    offer: { approvedAmount: null, tenureMonths: 36, processingFee: null, emi: null },
  },
  {
    id: 'APP-000528', appNo: '000000000005736', clientId: 'CL-0008', purpose: 'Home Renovation',
    loanAmount: 180000, tenureMonths: 12, lendingModel: 'Sole', lenders: soleLender(LENDER_MUFFIN, 17.5),
    stage: 'bankStatementAnalysis', status: 'In Progress', appliedDate: '2026-07-15', assignedTo: 'Abhilash K',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: false, status: 'In Progress' },
    employment: { type: 'Salaried', employer: 'Lotus Interiors Pvt Ltd', designation: 'Interior Consultant', monthlyIncome: 64000, experienceYears: 4 },
    bankStatement: { avgMonthlyBalance: 28000, avgMonthlyCredit: 66000, bounces: 1, statementPeriod: 'Apr 2026 - Jun 2026' },
    bureau: { bureauName: 'Experian', score: 688, enquiries6m: 4, existingLoans: 2 },
    offer: { approvedAmount: null, tenureMonths: 12, processingFee: null, emi: null },
  },
  {
    id: 'APP-000529', appNo: '000000000005737', clientId: 'CL-0009', purpose: 'Business Working Capital',
    loanAmount: 500000, tenureMonths: 24, lendingModel: 'Co-Lending', lenders: coLenders(14.0, 18.0),
    stage: 'digitalKyc', status: 'Rejected', appliedDate: '2026-06-01', assignedTo: 'Divya N',
    kyc: { panVerified: true, aadhaarVerified: false, videoKyc: false, status: 'Failed' },
    employment: { type: 'Self-Employed', employer: 'Reddy Traders', designation: 'Proprietor', monthlyIncome: 55000, experienceYears: 12 },
    bankStatement: { avgMonthlyBalance: 12000, avgMonthlyCredit: 58000, bounces: 4, statementPeriod: 'Mar 2026 - May 2026' },
    bureau: { bureauName: 'Experian', score: 612, enquiries6m: 6, existingLoans: 3 },
    offer: { approvedAmount: null, tenureMonths: 24, processingFee: null, emi: null },
  },
  {
    id: 'APP-000530', appNo: '000000000005738', clientId: 'CL-0010', purpose: 'Consumer Durables',
    loanAmount: 90000, tenureMonths: 9, lendingModel: 'Sole', lenders: soleLender(LENDER_ABC, 13.5),
    stage: 'applicationReview', status: 'In Progress', appliedDate: '2026-07-20', assignedTo: 'Abhilash K',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Sunrise Retail Chain', designation: 'Assistant Manager', monthlyIncome: 58000, experienceYears: 3 },
    bankStatement: { avgMonthlyBalance: 22000, avgMonthlyCredit: 60000, bounces: 0, statementPeriod: 'Apr 2026 - Jun 2026' },
    bureau: { bureauName: 'Experian', score: 726, enquiries6m: 2, existingLoans: 0 },
    offer: { approvedAmount: 90000, tenureMonths: 9, processingFee: 900, emi: 10650 },
  },
  {
    id: 'APP-000531', appNo: '000000000005739', clientId: 'CL-0011', purpose: 'Wedding Expenses',
    loanAmount: 275000, tenureMonths: 18, lendingModel: 'Co-Lending', lenders: coLenders(13.5, 17.0),
    stage: 'Disbursed', status: 'Disbursed', appliedDate: '2026-01-29', assignedTo: 'Divya N',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Coastal Shipping Ltd', designation: 'Fleet Manager', monthlyIncome: 112000, experienceYears: 8 },
    bankStatement: { avgMonthlyBalance: 67000, avgMonthlyCredit: 115000, bounces: 0, statementPeriod: 'Nov 2025 - Jan 2026' },
    bureau: { bureauName: 'Experian', score: 754, enquiries6m: 1, existingLoans: 1 },
    offer: { approvedAmount: 275000, tenureMonths: 18, processingFee: 2750, emi: 17420 },
  },
  {
    id: 'APP-000532', appNo: '000000000005740', clientId: 'CL-0012', purpose: 'Medical Emergency',
    loanAmount: 130000, tenureMonths: 12, lendingModel: 'Sole', lenders: soleLender(LENDER_MUFFIN, 18.0),
    stage: 'Disbursed', status: 'Disbursed', appliedDate: '2025-10-14', assignedTo: 'Abhilash K',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Krishnan & Associates', designation: 'Legal Counsel', monthlyIncome: 98000, experienceYears: 6 },
    bankStatement: { avgMonthlyBalance: 51000, avgMonthlyCredit: 100000, bounces: 0, statementPeriod: 'Jul 2025 - Sep 2025' },
    bureau: { bureauName: 'Experian', score: 741, enquiries6m: 1, existingLoans: 1 },
    offer: { approvedAmount: 130000, tenureMonths: 12, processingFee: 1300, emi: 11960 },
  },
  {
    id: 'APP-000533', appNo: '000000000005741', clientId: 'CL-0002', purpose: 'Vehicle Down Payment',
    loanAmount: 160000, tenureMonths: 12, lendingModel: 'Sole', lenders: soleLender(LENDER_ABC, 13.9),
    stage: 'bankStatementAnalysis', status: 'In Progress', appliedDate: '2026-07-22', assignedTo: 'Divya N',
    kyc: { panVerified: true, aadhaarVerified: true, videoKyc: true, status: 'Verified' },
    employment: { type: 'Salaried', employer: 'Orion Retail Pvt Ltd', designation: 'Store Manager', monthlyIncome: 92000, experienceYears: 5 },
    bankStatement: { avgMonthlyBalance: 41000, avgMonthlyCredit: 93000, bounces: 0, statementPeriod: 'Apr 2026 - Jun 2026' },
    bureau: { bureauName: 'Experian', score: 748, enquiries6m: 2, existingLoans: 1 },
    offer: { approvedAmount: null, tenureMonths: 12, processingFee: null, emi: null },
  },
];

/* --------------------------------------------------------------------------
   Loan Accounts (only for Disbursed applications)
   status: Active | Overdue | Closed | Settled
   dpd: current days-past-due (0 when not overdue)
   installmentsPaid: number of EMIs already paid (used to build schedule + transactions)
   -------------------------------------------------------------------------- */
const LOAN_ACCOUNTS = [
  { id: 'LN-000001', loanAccountNo: '000006401', clientId: 'CL-0001', applicationId: 'APP-000521', productName: 'Personal Loan', branch: 'Pune - Baner', principal: 500000, tenureMonths: 24, lendingModel: 'Co-Lending', lenders: coLenders(13.5, 17.0), disbursementDate: '2026-03-20', status: 'Active', dpd: 0, installmentsPaid: 4 },
  { id: 'LN-000002', loanAccountNo: '000006402', clientId: 'CL-0002', applicationId: 'APP-000522', productName: 'Personal Loan', branch: 'Mumbai - Andheri', principal: 300000, tenureMonths: 18, lendingModel: 'Sole', lenders: soleLender(LENDER_ABC, 14.0), disbursementDate: '2026-02-12', status: 'Overdue', dpd: 18, installmentsPaid: 4,
    servicingEvents: [{ type: 'Waiver', date: '2026-06-14', amount: 400, detail: 'Bounce charge waived as a one-time courtesy after customer explained a temporary salary-credit delay.' }] },
  { id: 'LN-000003', loanAccountNo: '000006403', clientId: 'CL-0003', applicationId: 'APP-000523', productName: 'Consumer Durable Loan', branch: 'Bengaluru - Jayanagar', principal: 150000, tenureMonths: 12, lendingModel: 'Sole', lenders: soleLender(LENDER_MUFFIN, 18.5), disbursementDate: '2026-01-24', status: 'Overdue', dpd: 62, installmentsPaid: 3,
    lifecycleEvents: [{ type: 'Reschedule', date: '2026-06-20', status: 'Under Review', detail: 'Customer requested EMI reduction citing irregular self-employed cash flow. Revised tenure/EMI proposal pending credit team approval.' }] },
  { id: 'LN-000004', loanAccountNo: '000006404', clientId: 'CL-0004', applicationId: 'APP-000524', productName: 'Consumer Durable Loan', branch: 'Chennai - T Nagar', principal: 100000, tenureMonths: 12, lendingModel: 'Co-Lending', lenders: coLenders(13.0, 16.5), disbursementDate: '2026-04-05', status: 'Active', dpd: 0, installmentsPaid: 3,
    servicingEvents: [{ type: 'Excess Refund', date: '2026-06-06', amount: 512.40, detail: 'Duplicate EMI credit received (NACH + manual UPI payment for the same cycle). Excess amount refunded to registered bank account after reconciliation.' }] },
  { id: 'LN-000005', loanAccountNo: '000006405', clientId: 'CL-0005', applicationId: 'APP-000525', productName: 'Personal Loan', branch: 'Delhi - Rohini', principal: 220000, tenureMonths: 18, lendingModel: 'Sole', lenders: soleLender(LENDER_ABC, 13.75), disbursementDate: '2025-12-13', status: 'Active', dpd: 0, installmentsPaid: 7,
    servicingEvents: [{ type: 'Part-Payment', date: '2026-05-15', amount: 40000, detail: 'Customer made a voluntary part-payment towards principal; tenure shortened, EMI amount unchanged, per customer preference.' }] },
  { id: 'LN-000006', loanAccountNo: '000006406', clientId: 'CL-0006', applicationId: 'APP-000526', productName: 'Personal Loan', branch: 'Ahmedabad - Satellite', principal: 350000, tenureMonths: 24, lendingModel: 'Co-Lending', lenders: coLenders(12.75, 16.0), disbursementDate: '2025-11-07', status: 'Overdue', dpd: 95, installmentsPaid: 6,
    lifecycleEvents: [{ type: 'Write-off Assessment', date: '2026-07-12', status: 'Flagged for Committee Review', detail: 'Account crossed 90+ DPD (NPA) with no recovery in the last 2 cycles. Recommended for write-off committee review; both ABC Bank and Muffin NBFC must independently approve before write-off on their respective books (80:20).' }] },
  { id: 'LN-000007', loanAccountNo: '000006407', clientId: 'CL-0011', applicationId: 'APP-000531', productName: 'Personal Loan', branch: 'Chennai - Anna Nagar', principal: 275000, tenureMonths: 18, lendingModel: 'Co-Lending', lenders: coLenders(13.5, 17.0), disbursementDate: '2026-01-31', status: 'Active', dpd: 0, installmentsPaid: 5,
    servicingEvents: [{ type: 'Repayment Cancellation', date: '2026-05-02', amount: 17420, detail: 'Bank-notified NACH recall on the April EMI (customer disputed transaction). Payment apportionment reversed symmetrically across both lender ledgers; DPD recalculated.' }] },
  { id: 'LN-000008', loanAccountNo: '000006408', clientId: 'CL-0012', applicationId: 'APP-000532', productName: 'Consumer Durable Loan', branch: 'Jaipur - Malviya Nagar', principal: 130000, tenureMonths: 12, lendingModel: 'Sole', lenders: soleLender(LENDER_MUFFIN, 18.0), disbursementDate: '2025-10-16', status: 'Closed', dpd: 0, installmentsPaid: 12 },
  { id: 'LN-000009', loanAccountNo: '000006409', clientId: 'CL-0009', applicationId: 'APP-LEGACY-000009', productName: 'Personal Loan', branch: 'Hyderabad - Banjara Hills', principal: 500000, tenureMonths: 24, lendingModel: 'Co-Lending', lenders: coLenders(14.0, 18.0), disbursementDate: '2024-08-10', status: 'Settled', dpd: 0, installmentsPaid: 24,
    lifecycleEvents: [{ type: 'Settlement', date: '2026-04-18', status: 'Approved', detail: 'Account was 145 DPD (NPA) with recovery assessed as unlikely. One-time settlement accepted at 68% of outstanding principal, jointly approved by ABC Bank and Muffin NBFC. Remaining balance written off and split 80:20 across both lender ledgers.' }] },
  { id: 'LN-000010', loanAccountNo: '000006410', clientId: 'CL-0008', applicationId: 'APP-000528', productName: 'Personal Loan', branch: 'Pune - Model Colony', principal: 180000, tenureMonths: 12, lendingModel: 'Sole', lenders: soleLender(LENDER_MUFFIN, 17.5), disbursementDate: '2025-09-18', status: 'Overdue', dpd: 31, installmentsPaid: 8 },
  { id: 'LN-000011', loanAccountNo: '000006411', clientId: 'CL-0010', applicationId: 'APP-000530', productName: 'Consumer Durable Loan', branch: 'Jaipur - Civil Lines', principal: 90000, tenureMonths: 9, lendingModel: 'Sole', lenders: soleLender(LENDER_ABC, 13.5), disbursementDate: '2026-05-02', status: 'Active', dpd: 0, installmentsPaid: 2 },
];

/* --------------------------------------------------------------------------
   Derived helpers
   -------------------------------------------------------------------------- */
function getClientById(id) { return CLIENTS.find(c => c.id === id); }
function getApplicationById(id) { return APPLICATIONS.find(a => a.id === id); }
function getLoanAccountById(id) { return LOAN_ACCOUNTS.find(l => l.id === id); }
function getApplicationsByClient(clientId) { return APPLICATIONS.filter(a => a.clientId === clientId); }
function getLoanAccountsByClient(clientId) { return LOAN_ACCOUNTS.filter(l => l.clientId === clientId); }

function dpdBucketInfo(status, dpd) {
  if (status === 'Closed') return { label: 'Closed', pill: 'pill-neutral' };
  if (status === 'Settled') return { label: 'Settled', pill: 'pill-blue' };
  if (status === 'Active' || dpd === 0) return { label: 'Current', pill: 'pill-green' };
  if (dpd <= 30) return { label: `${dpd} DPD (1-30)`, pill: 'pill-amber' };
  if (dpd <= 60) return { label: `${dpd} DPD (31-60)`, pill: 'pill-amber' };
  if (dpd <= 90) return { label: `${dpd} DPD (61-90)`, pill: 'pill-red' };
  return { label: `${dpd} DPD (90+)`, pill: 'pill-red' };
}

function statusPillClass(status) {
  switch (status) {
    case 'Active': case 'Approved': case 'Disbursed': case 'Verified': return 'pill-green';
    case 'Overdue': return 'pill-red';
    case 'Closed': return 'pill-neutral';
    case 'Settled': return 'pill-blue';
    case 'In Progress': return 'pill-amber';
    case 'Rejected': case 'Failed': return 'pill-red';
    default: return 'pill-neutral';
  }
}

/* Equal-principal reducing-balance amortization schedule, mirroring the
   reference LMS repayment schedule layout. */
function generateSchedule(account) {
  const { principal, tenureMonths, disbursementDate, lenders, installmentsPaid } = account;
  const roi = blendedRoi(lenders);
  const principalComponent = Math.round((principal / tenureMonths) * 100) / 100;
  const rows = [];
  const dDate = new Date(disbursementDate);

  rows.push({
    period: '-', days: '-', date: formatDate(dDate), paidDate: formatDate(dDate), emiPaidDate: '-',
    principal: null, principalOutstanding: null, interest: null, interestAccruable: null,
    graceRate: null, fees: 1000, penalties: null, due: 1000, paid: 1000, outstanding: 0, isPaid: true,
  });

  let outstanding = principal;
  let prevDate = dDate;
  for (let i = 1; i <= tenureMonths; i++) {
    const dueDate = addMonths(dDate, i);
    const days = daysBetween(prevDate, dueDate);
    const interest = Math.round(outstanding * (roi / 100) * (days / 365) * 100) / 100;
    const isLast = i === tenureMonths;
    const principalDue = isLast ? Math.round(outstanding * 100) / 100 : principalComponent;
    const principalOutstandingAfter = Math.round((outstanding - principalDue) * 100) / 100;
    const due = Math.round((principalDue + interest) * 100) / 100;
    const isPaid = i <= installmentsPaid;
    rows.push({
      period: i, days, date: formatDate(dueDate),
      paidDate: isPaid ? formatDate(dueDate) : '-',
      emiPaidDate: isPaid ? formatDate(dueDate) : '-',
      principal: principalDue, principalOutstanding: principalOutstandingAfter,
      interest, interestAccruable: interest, graceRate: 0, fees: 0, penalties: 0,
      due, paid: isPaid ? due : 0, outstanding: isPaid ? 0 : Math.max(principalOutstandingAfter, 0),
      isPaid,
    });
    outstanding = principalOutstandingAfter;
    prevDate = dueDate;
  }
  return rows;
}

function generateTransactions(account) {
  const schedule = generateSchedule(account);
  const txns = [];
  schedule.forEach(row => {
    if (!row.isPaid) return;
    if (row.period === '-') {
      txns.push({ date: row.date, type: 'Disbursement', mode: 'Bank Transfer', amount: account.principal, ref: `DSB${account.loanAccountNo}` });
    } else {
      txns.push({ date: row.paidDate, type: 'EMI Payment', mode: 'Auto Debit (NACH)', amount: row.paid, ref: `EMI${account.loanAccountNo}${String(row.period).padStart(2, '0')}` });
    }
  });
  return txns.reverse();
}

function loanAccountSummary(account) {
  const schedule = generateSchedule(account);
  const paidRows = schedule.filter(r => r.isPaid && r.period !== '-');
  const amountPaid = paidRows.reduce((s, r) => s + r.paid, 0);
  const totalPrincipalDue = schedule.reduce((s, r) => s + (r.principal || 0), 0);
  const principalPaid = paidRows.reduce((s, r) => s + (r.principal || 0), 0);
  const outstandingPrincipal = Math.round((account.principal - principalPaid) * 100) / 100;
  const pctPaid = Math.round((principalPaid / account.principal) * 100);
  const nextRow = schedule.find(r => r.period !== '-' && !r.isPaid);
  const roi = blendedRoi(account.lenders);
  return {
    amountDisbursed: account.principal,
    amountPaid: Math.round(amountPaid * 100) / 100,
    roi,
    tenureMonths: account.tenureMonths,
    outstandingPrincipal,
    pctPaid: isFinite(pctPaid) ? pctPaid : 0,
    nextDueDate: nextRow ? nextRow.date : null,
    nextDueAmount: nextRow ? nextRow.due : null,
    lastTxn: generateTransactions(account)[0] || null,
    totalPrincipalDue,
  };
}

/* Per-lender ledger split for co-lending accounts (proportional to contribution share) */
function lenderLedgerSplit(account) {
  const summary = loanAccountSummary(account);
  return account.lenders.map(l => {
    const share = l.share / 100;
    return {
      name: l.name,
      share: l.share,
      roi: l.roi,
      principalDisbursed: Math.round(account.principal * share * 100) / 100,
      principalOutstanding: Math.round(summary.outstandingPrincipal * share * 100) / 100,
      amountPaid: Math.round(summary.amountPaid * share * 100) / 100,
    };
  });
}

/* --------------------------------------------------------------------------
   Loan Product Configuration — mirrors FSD Section 3.2 / 3.3
   -------------------------------------------------------------------------- */
const PRODUCT_CONFIG = {
  sole: {
    productCode: 'PL-SOLE-ABC-001',
    productName: 'Personal Loan – Sole Lending (ABC Bank)',
    applicableModel: 'Model 1 — Sole Lending (ABC Bank, 100%)',
    loanAmountRange: '₹50,000 – ₹5,00,000',
    tenureRange: '6 – 60 months',
    roiType: 'Fixed',
    roiRange: '14% – 24% p.a.',
    repaymentCalc: 'Reducing Balance Method',
    dayCountConvention: 'Actual/365',
    processingFee: '1–2% of loan amount (flat)',
    charges: 'Late payment fee, bounce/ECS return charge, duplicate statement/NOC charge',
    penalty: 'Penal interest – 2% p.m. on overdue amount',
    repaymentStrategyNonNpa: 'Interest → Principal → Charges → Penalty',
    repaymentStrategyNpa: 'Principal → Interest → Charges → Penalty',
    foreclosure: 'Allowed after 6 EMIs; foreclosure charge 4% of outstanding principal',
    settlement: 'Minimum settlement 60% of outstanding; requires ABC Bank credit team approval',
    npaBucketing: 'SMA-0 (1–30), SMA-1 (31–60), SMA-2 (61–90), NPA (90+)',
    emiDueDate: 'Customer/agent selects a preferred EMI date between the 1st and 10th of the month',
    gracePeriod: '3 days post EMI due date before the account is marked overdue / DPD counting begins',
    partialPrepayment: 'Allowed after 3 EMIs; charge 2% of prepaid amount',
    emiRounding: 'Rounded up to nearest ₹1',
    minEmiAmount: '₹500',
  },
  coLending: {
    productCode: 'PL-COLEND-ABC-MUFFIN-001',
    productName: 'Personal Loan – Co-Lending (ABC Bank + Muffin NBFC)',
    applicableModel: 'Model 2 — Co-Lending (ABC Bank 80% + Muffin NBFC 20%)',
    loanAmountRange: '₹50,000 – ₹3,00,000 (capped lower per Muffin NBFC risk appetite)',
    tenureRange: '6 – 60 months',
    roiType: 'Blended Fixed — weighted average of ABC Bank & Muffin NBFC rates, per funding ratio',
    roiRange: '15% – 26% p.a. (blended)',
    repaymentCalc: 'Reducing Balance Method (applied on the single customer-facing EMI, then split 80:20)',
    dayCountConvention: 'Actual/365 (applied identically on both lenders\' books)',
    processingFee: '1–2.5% of loan amount (as per co-lending agreement)',
    charges: 'Same charge heads as Sole Lending; amounts split 80:20 between lenders',
    penalty: 'Penal interest – 2% p.m. on overdue amount; split 80:20 between lenders',
    repaymentStrategyNonNpa: 'Same order as Sole; each component further split 80:20 across lender ledgers',
    repaymentStrategyNpa: 'Same order as Sole; each component further split 80:20 across lender ledgers',
    foreclosure: 'Same terms as Sole; charge split 80:20; foreclosure above a defined threshold may need joint lender sign-off',
    settlement: 'Requires joint approval from both ABC Bank and Muffin NBFC',
    npaBucketing: 'Same buckets as Sole; each lender classifies and provisions independently on its own book, per RBI IRAC norms',
    emiDueDate: 'Same — applies to the single customer-facing EMI date',
    gracePeriod: 'Same — applied uniformly before DPD/SMA classification starts on either lender\'s book',
    partialPrepayment: 'Same terms as Sole; charge split 80:20',
    emiRounding: 'Same as Sole',
    minEmiAmount: '₹500',
  },
};
