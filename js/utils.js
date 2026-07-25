/* Shared formatting + small helpers used across pages */

function formatINR(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0';
  const n = Math.round(amount * 100) / 100;
  const parts = n.toFixed(2).split('.');
  let intPart = parts[0];
  const dec = parts[1];
  const isNeg = intPart.startsWith('-');
  if (isNeg) intPart = intPart.slice(1);
  let lastThree = intPart.substring(intPart.length - 3);
  const other = intPart.substring(0, intPart.length - 3);
  if (other !== '') {
    lastThree = ',' + lastThree;
  }
  const formatted = other.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;
  const sign = isNeg ? '-' : '';
  return dec === '00' ? `${sign}₹${formatted}` : `${sign}₹${formatted}.${dec}`;
}

function formatDate(d) {
  const date = (d instanceof Date) ? d : new Date(d);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

function daysBetween(a, b) {
  const ms = new Date(b) - new Date(a);
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function initials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function qs(params) {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
}

function navigate(hash) {
  window.location.hash = hash;
}

/* ==========================================================================
   Deterministic seeded generation — lets step/tab content look varied and
   realistic per application/loan-account without hand-authoring every field,
   while staying stable across re-renders (seeded by the record's own id).
   ========================================================================== */
function hashSeed(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}
function seededRng(seedStr) {
  let a = hashSeed(seedStr) || 1;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function rngInt(rng, min, max) { return min + Math.floor(rng() * (max - min + 1)); }
function rngPick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function rngDigits(rng, count) {
  let s = '';
  for (let i = 0; i < count; i++) s += rngInt(rng, 0, 9);
  return s;
}

function ageFromDob(dob, refDate) {
  const d = new Date(dob);
  const ref = new Date(refDate);
  let age = ref.getFullYear() - d.getFullYear();
  const m = ref.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < d.getDate())) age--;
  return age;
}

const REF_RELATIONS = ['Friend', 'Colleague', 'Sibling', 'Cousin', 'Neighbour'];
const FAMILY_RELATIONS = ['Spouse', 'Father', 'Mother', 'Sibling'];
const FIRST_NAMES = ['Rahul', 'Sneha', 'Amit', 'Pooja', 'Vivek', 'Ritu', 'Sanjay', 'Anjali', 'Manoj', 'Deepika', 'Rajesh', 'Nisha', 'Ashok', 'Kavya', 'Gaurav', 'Shalini'];
const BANK_NAMES = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank', 'IDFC FIRST Bank'];
const WORK_LOCALITIES = ['Business Park, Tower B', 'Tech Corridor, Phase 2', 'Corporate Plaza, 4th Floor', 'IT SEZ, Block C', 'Commercial Complex, Wing A'];
const OWNERSHIP_TYPES = ['Owned', 'Rented', 'Parental', 'Company-Provided'];

function maskedNumber(rng, prefixDigits, totalDigits) {
  const visible = rngDigits(rng, prefixDigits);
  const masked = 'X'.repeat(totalDigits - prefixDigits - 4);
  const last4 = rngDigits(rng, 4);
  return `${visible}${masked}${last4}`;
}

function referenceContacts(seedStr, excludeMobile) {
  const rng = seededRng(seedStr + ':refs');
  const used = new Set();
  const contacts = [];
  while (contacts.length < 2) {
    const name = rngPick(rng, FIRST_NAMES);
    if (used.has(name)) continue;
    used.add(name);
    contacts.push({
      name,
      relation: rngPick(rng, REF_RELATIONS),
      mobile: `+91 9${rngDigits(rng, 9)}`,
    });
  }
  return contacts;
}

function familyMember(seedStr) {
  const rng = seededRng(seedStr + ':family');
  return {
    name: rngPick(rng, FIRST_NAMES),
    relation: rngPick(rng, FAMILY_RELATIONS),
    mobile: `+91 9${rngDigits(rng, 9)}`,
  };
}

/* Renders an SVG circular progress ring. pct: 0-100 */
function circularGauge(pct, opts) {
  opts = opts || {};
  const size = opts.size || 64;
  const stroke = opts.stroke || 6;
  const color = opts.color || '#0c3c8d';
  const trackColor = opts.trackColor || '#eef0f4';
  const label = opts.label !== undefined ? opts.label : `${pct}%`;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(Math.max(pct, 0), 100) / 100) * c;
  const fontSize = opts.fontSize || Math.round(size * 0.22);
  return `
    <div class="progress-ring-wrap" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${trackColor}" stroke-width="${stroke}"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
          stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"
          transform="rotate(-90 ${size / 2} ${size / 2})"/>
      </svg>
      <div class="progress-ring-label" style="font-size:${fontSize}px">${label}</div>
    </div>`;
}
