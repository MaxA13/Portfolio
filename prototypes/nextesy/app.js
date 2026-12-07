"use strict";

/* ---------- Icons ---------- */

const ICON_PATHS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  bank: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/><path d="M6 6V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sparkles: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  check: '<path d="M5 12.5 10 17.5 19.5 7"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  upload: '<path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="2.5"/><path d="M4 5.5v13c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-13"/><path d="M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  invoice: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  home: '<path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15 6 12c1-3 4-8 12-9-1 8-6 11-9 12z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  userPlus: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
}

/* ---------- Mock data ---------- */

const BANKS = [
  { name: "UBS", monogram: "UBS" },
  { name: "PostFinance", monogram: "PF" },
  { name: "Raiffeisen", monogram: "RA" },
  { name: "Zürcher Kantonalbank", monogram: "ZKB" },
  { name: "Neon", monogram: "NE" },
  { name: "Revolut Business", monogram: "RV" },
];

const TRANSACTIONS = [
  { id: "keller", merchant: "Keller Design GmbH", note: "Client payment · Invoice 2026-014", monogram: "KD", date: "03.12.2026", amount: 2400.0 },
  { id: "digitec", merchant: "Digitec Galaxus", note: "Debit card", monogram: "DG", date: "02.12.2026", amount: -249.0 },
  { id: "sbb", merchant: "SBB CFF FFS", note: "Debit card", monogram: "SBB", date: "01.12.2026", amount: -88.0 },
  { id: "swisscom", merchant: "Swisscom", note: "Direct debit · Mobile", monogram: "SC", date: "30.11.2026", amount: -64.9 },
  { id: "migros", merchant: "Migros", note: "Debit card", monogram: "MI", date: "29.11.2026", amount: -37.45 },
  { id: "mobiliar", merchant: "Mobiliar Insurance", note: "Standing order", monogram: "MO", date: "28.11.2026", amount: -142.3 },
];

const RECEIPTS = {
  digitec: {
    label: "Digitec invoice",
    description: "Keyboard, mouse, USB-C hub",
    imageUrl: "assets/receipt-digitec.svg",
    merchant: "Digitec Galaxus",
    transactionId: "digitec",
    date: "02.12.2026",
    total: 249.0,
    net: 230.34,
    vat: 18.66,
    confidence: 97,
    matchReason: "Merchant and items match IT hardware.",
    accountReason: "Digitec is an electronics retailer and the receipt lists IT accessories, so the AI suggests 6570 IT expenses.",
    accounts: [
      { code: "6570", name: "IT expenses", hint: "Best match" },
      { code: "6500", name: "Office supplies", hint: "Alternative" },
      { code: "1520", name: "Office equipment", hint: "Fixed asset" },
    ],
  },
  sbb: {
    label: "SBB ticket",
    description: "Zürich HB → Genève, return",
    imageUrl: "assets/receipt-sbb.svg",
    merchant: "SBB CFF FFS",
    transactionId: "sbb",
    date: "01.12.2026",
    total: 88.0,
    net: 81.41,
    vat: 6.59,
    confidence: 95,
    matchReason: "Merchant and ticket match business travel.",
    accountReason: "SBB is the Swiss railway and the receipt is a train ticket from Zürich to Geneva, so the AI suggests 6640 Travel expenses.",
    accounts: [
      { code: "6640", name: "Travel expenses", hint: "Best match" },
      { code: "6200", name: "Vehicle expenses", hint: "Alternative" },
      { code: "6700", name: "Other operating expenses", hint: "Alternative" },
    ],
  },
};

const STEP_LABELS = ["Connect your bank", "Drop one receipt", "Review and approve", "Done"];
const BANK_CONNECT_DURATION_MS = 1500;
const AI_STEP_INTERVAL_MS = 600;
const MANUAL_MINUTES_PER_RECEIPT = 3;

/* ---------- State ---------- */

function createInitialState() {
  return {
    view: "dashboard",
    isBeforeView: false,
    isDisclaimerOpen: true,
    isWelcomeOpen: true,
    lightboxUrl: null,
    goal: "bookkeeping",
    step: 1,
    bankPhase: "choose",
    bankName: null,
    isDemoBank: false,
    shouldAnimateTransactions: false,
    receiptKey: null,
    customReceiptUrl: null,
    readPhase: "idle",
    readProgress: 0,
    accountCode: null,
    isAccountChangedByUser: false,
    reviewPhase: "review",
    isDropdownOpen: false,
    isWhyOpen: false,
    bookedTransactionId: null,
    newlyBookedTransactionId: null,
    receiptsPerMonth: 60,
  };
}

let state = createInitialState();
let pendingTimers = [];

function schedule(callback, delayMs) {
  pendingTimers.push(setTimeout(callback, delayMs));
}

function cancelScheduled() {
  pendingTimers.forEach(clearTimeout);
  pendingTimers = [];
}

function setState(patch) {
  state = { ...state, ...patch };
  render();
}

/* ---------- Helpers ---------- */

const contentElement = document.getElementById("content");
const sidebarElement = document.getElementById("sidebar");
const overlayElement = document.getElementById("overlay");
const toastElement = document.getElementById("toast");

function formatChf(amount, { isSigned = false } = {}) {
  const formatted = Math.abs(amount).toLocaleString("de-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/’/g, "'");
  if (!isSigned) return `CHF ${formatted}`;
  return `${amount < 0 ? "−" : "+"} ${formatted}`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
}

function getCurrentReceipt() {
  return state.receiptKey ? RECEIPTS[state.receiptKey] : null;
}

function getReceiptImageUrl() {
  return state.customReceiptUrl || getCurrentReceipt()?.imageUrl;
}

function getSelectedAccount() {
  const receipt = getCurrentReceipt();
  if (!receipt) return null;
  return receipt.accounts.find((account) => account.code === state.accountCode) || receipt.accounts[0];
}

function getBankLabel() {
  return state.isDemoBank ? "Demo bank account" : `${state.bankName} business account`;
}

function isBankConnected() {
  return state.bankPhase === "connected";
}

function isFirstReceiptBooked() {
  return Boolean(state.bookedTransactionId);
}

function getChecklistItems() {
  const isRealBankConnected = isBankConnected() && !state.isDemoBank;
  return [
    { id: "receipt", label: "Book your first receipt with AI", shortLabel: "Book a receipt with AI", icon: "sparkles", isDone: isFirstReceiptBooked(), isHighlighted: true },
    { id: "bank", label: isRealBankConnected ? `Connect your bank (${state.bankName})` : state.isDemoBank ? "Connect your real bank" : "Connect your bank", icon: "bank", isDone: isRealBankConnected },
    { id: "logo", label: "Upload invoice logo", icon: "upload", isDone: false },
    { id: "customer", label: "Add customer", icon: "userPlus", isDone: false },
    { id: "invoice", label: "Create invoice", icon: "invoice", isDone: false },
  ];
}

function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.add("is-visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastElement.classList.remove("is-visible"), 2200);
}

function formatTimeSaved(receiptsPerMonth) {
  const minutes = receiptsPerMonth * MANUAL_MINUTES_PER_RECEIPT;
  if (minutes < 60) return `${minutes} minutes`;
  const hours = minutes / 60;
  const rounded = hours < 10 ? Math.round(hours * 2) / 2 : Math.round(hours);
  return `${String(rounded).replace(".5", "½")} ${rounded === 1 ? "hour" : "hours"}`;
}

/* ---------- Render: sidebar ---------- */

function renderSidebar() {
  const items = getChecklistItems();
  const doneCount = items.filter((item) => item.isDone).length;
  const navLink = (label, iconName, { action = "noop", isActive = false, extra = "" } = {}) =>
    `<button type="button" class="sidebar__link${isActive ? " is-active" : ""}" data-action="${action}">${icon(iconName)}<span>${label}</span>${extra}</button>`;

  sidebarElement.innerHTML = `
    <div class="org-switcher">
      <span class="org-switcher__badge">DC</span><span>Demo Company AG</span>
      <span class="org-switcher__chevron">${icon("chevronDown").replace("<svg", '<svg width="18" height="18"')}</span>
    </div>
    <div class="sidebar__nav">
      <div class="sidebar__heading">Accounting</div>
      ${navLink("Dashboard", "home", { action: "go-dashboard", isActive: state.view === "dashboard" })}
      ${navLink("Getting started", "rocket", { action: "open-onboarding", isActive: state.view === "onboarding", extra: `<span class="sidebar__count">${doneCount}/5</span>` })}
      ${navLink("Bank transactions", "list")}
      ${navLink("Receipts", "receipt")}
      ${navLink("Chart of accounts", "book")}
      ${navLink("Fiscal year", "calendar")}
    </div>
    <div class="checklist-widget">
      <div class="checklist-widget__head">
        <div class="checklist-widget__title">Getting started <span>${doneCount}/5</span></div>
        <div class="progress"><div class="progress__bar" style="width:${(doneCount / 5) * 100}%"></div></div>
      </div>
      <ul class="checklist-widget__list">
        ${items
          .map((item) => {
            const isNextAiStep = item.id === "receipt" && !item.isDone;
            const className = `checklist-widget__item${item.isDone ? " is-done" : ""}${isNextAiStep ? " is-highlighted" : ""}`;
            const iconName = item.isDone ? "check" : item.icon;
            return `<li><button type="button" class="${className}" data-action="${item.id === "receipt" ? "open-onboarding" : "noop"}">${icon(iconName).replace("<svg", '<svg width="16" height="16"')}${item.shortLabel || item.label}</button></li>`;
          })
          .join("")}
      </ul>
    </div>`;
}

/* ---------- Render: transactions ---------- */

function renderTransactionRows({ shouldAnimate }) {
  const receipt = getCurrentReceipt();
  const isMatchVisible = receipt && (state.readProgress >= 2 || state.step >= 3) && state.reviewPhase !== "notMine";
  return TRANSACTIONS.map((transaction, index) => {
    const isBooked = state.bookedTransactionId === transaction.id;
    const isMatched = !isBooked && isMatchVisible && receipt.transactionId === transaction.id;
    let tag = "";
    if (isBooked) {
      const isNew = state.newlyBookedTransactionId === transaction.id;
      tag = `<span class="tag tag--ai${isNew ? " is-new" : ""}">${icon("sparkles")}Booked by AI</span>`;
    } else if (isMatched) {
      tag = `<span class="tag tag--matched">Receipt matched</span>`;
    }
    const rowClass = ["transaction", isBooked && "is-booked", isMatched && "is-matched", shouldAnimate && "is-appearing"].filter(Boolean).join(" ");
    return `
      <li class="${rowClass}" data-transaction-id="${transaction.id}" style="${shouldAnimate ? `animation-delay:${index * 80}ms` : ""}">
        <span class="transaction__logo">${transaction.monogram}</span>
        <div>
          <div class="transaction__name">${escapeHtml(transaction.merchant)} ${tag}</div>
          <div class="transaction__date">${transaction.date} · ${escapeHtml(transaction.note)}</div>
        </div>
        <span class="transaction__amount${transaction.amount > 0 ? " is-income" : ""}">${formatChf(transaction.amount, { isSigned: true })}</span>
      </li>`;
  }).join("");
}

function renderTransactionsCard() {
  if (!isBankConnected()) {
    return `
      <div class="card">
        <div class="card__head"><h2>Bank transactions</h2><span>CHF</span></div>
        <div class="empty-state"><strong>No transactions yet</strong>Connect a bank or use demo data. Your transactions appear here.</div>
      </div>`;
  }
  const shouldAnimate = state.shouldAnimateTransactions;
  state.shouldAnimateTransactions = false;
  return `
    <div class="card">
      <div class="card__head">
        <h2>Bank transactions</h2>
        <span>${escapeHtml(getBankLabel())} ${state.isDemoBank ? '<span class="tag tag--demo">Demo</span>' : ""}</span>
      </div>
      <ul class="transactions" id="transaction-list">${renderTransactionRows({ shouldAnimate })}</ul>
    </div>`;
}

function refreshTransactionList() {
  const list = document.getElementById("transaction-list");
  if (list) list.innerHTML = renderTransactionRows({ shouldAnimate: false });
}

/* ---------- Render: dashboard ---------- */

function renderDashboard() {
  const isBooked = isFirstReceiptBooked();
  const callout = isBooked
    ? ""
    : `<div class="ai-callout">
        <span class="ai-callout__icon">${icon("sparkles")}</span>
        <div class="ai-callout__text"><strong>Book your first receipt with AI</strong><span>Connect a bank or use demo data, drop one receipt and watch nextesy book it. About 5 minutes.</span></div>
        <button type="button" class="button button--primary" data-action="open-onboarding" data-primary>Start</button>
      </div>`;
  const balance = isBankConnected() ? formatChf(12480.35) : "CHF 0.00";
  return `
    <div class="page-head">
      <div><h1>Good afternoon, Jonas</h1><p>Here is what is happening in Demo Company AG today.</p></div>
    </div>
    ${callout}
    <div class="kpi-row">
      <div class="kpi"><div class="kpi__label">Bank balance</div><div class="kpi__value">${balance}</div><div class="kpi__hint">${isBankConnected() ? escapeHtml(getBankLabel()) : "No bank connected"}</div></div>
      <div class="kpi${isBooked ? " kpi--accent" : ""}"><div class="kpi__label">Booked by AI this month</div><div class="kpi__value">${isBooked ? 1 : 0}</div><div class="kpi__hint">${isBooked ? "Saved you about 3 minutes" : "Nothing booked yet"}</div></div>
      <div class="kpi"><div class="kpi__label">Open invoices</div><div class="kpi__value">CHF 0.00</div><div class="kpi__hint">0 invoices</div></div>
    </div>
    ${renderTransactionsCard()}`;
}

/* ---------- Render: onboarding ---------- */

function renderStepper() {
  return `<div class="stepper" aria-label="Progress">
    ${STEP_LABELS.map((label, index) => {
      const stepNumber = index + 1;
      const status = stepNumber < state.step ? "is-done" : stepNumber === state.step ? "is-current" : "";
      return `<div class="stepper__item ${status}"${stepNumber === state.step ? ' aria-current="step"' : ""}><div class="stepper__bar"><span></span></div><div class="stepper__label">${stepNumber}. ${label}</div></div>`;
    }).join("")}
  </div>`;
}

function renderBankStep() {
  if (state.bankPhase === "connecting") {
    return `
      <h2>Connect your bank</h2>
      <div class="connecting">
        <div class="spinner" aria-hidden="true"></div>
        <strong>${state.isDemoBank ? "Loading demo data…" : `Connecting to ${escapeHtml(state.bankName)}…`}</strong>
        <span>${state.isDemoBank ? "A sample Swiss business account with 6 transactions." : "Read-only access. nextesy can never move money."}</span>
      </div>`;
  }
  if (state.bankPhase === "connected") {
    return `
      <h2>Connect your bank</h2>
      <p class="step-panel__lead">Your transactions are in. Next, give nextesy one receipt and watch it find the matching payment.</p>
      <div class="connected">${icon("check")}<div>${state.isDemoBank ? "Demo data loaded" : `${escapeHtml(state.bankName)} connected`} <span>· 6 transactions imported</span></div></div>
      <div class="step-panel__footer">
        <button type="button" class="link-button" data-action="change-bank">Choose another bank</button>
        <button type="button" class="button button--primary button--large" data-action="go-step" data-step="2" data-primary>Next: drop one receipt ${icon("chevronRight")}</button>
      </div>`;
  }
  return `
    <h2>Connect your bank</h2>
    <p class="step-panel__lead">nextesy matches every receipt to a bank transaction. Not ready to connect a real account? Try it with demo data first.</p>
    <button type="button" class="demo-option" data-action="use-demo">
      <span class="demo-option__icon">${icon("database")}</span>
      <div class="demo-option__text"><strong>Use demo data instead</strong><span>A sample Swiss business account. Switch to your real bank any time.</span></div>
      <span class="button button--primary">Use demo data</span>
    </button>
    <div class="divider-label">or connect your bank</div>
    <div class="bank-grid">
      ${BANKS.map((bank) => `<button type="button" class="bank-tile" data-action="connect-bank" data-bank="${escapeHtml(bank.name)}"><span class="bank-tile__monogram">${bank.monogram}</span>${escapeHtml(bank.name)}</button>`).join("")}
    </div>
    <div class="bank-note">${icon("lock")}Read-only access through Swiss open banking. nextesy can never move money.</div>`;
}

function renderReceiptStep() {
  const receipt = getCurrentReceipt();
  if (!receipt) {
    return `
      <h2>Drop one receipt</h2>
      <p class="step-panel__lead">Any receipt or invoice works. nextesy reads it, finds the payment in your bank and suggests a booking.</p>
      <label class="dropzone" id="dropzone">
        <span class="dropzone__icon">${icon("upload")}</span>
        <strong>Drag a receipt here</strong>
        <span>PDF, JPG or PNG · or <u>browse files</u></span>
        <input type="file" accept="image/*,application/pdf" id="file-input" hidden>
      </label>
      <p class="sample__label">No receipt at hand? Use a sample:</p>
      <div class="samples">
        ${Object.entries(RECEIPTS).map(([key, sample], index) => `
          <button type="button" class="sample" data-action="use-sample" data-receipt="${key}"${index === 0 ? " data-primary" : ""}>
            <img src="${sample.imageUrl}" alt="">
            <div><strong>${sample.label}</strong><span>${escapeHtml(sample.description)} · ${formatChf(sample.total)}</span></div>
          </button>`).join("")}
      </div>
      <div class="step-panel__footer">
        <button type="button" class="link-button" data-action="go-step" data-step="1">Back</button>
      </div>`;
  }

  const account = getSelectedAccount();
  const aiSteps = [
    { title: "Reading receipt", detail: `Amount <b>${formatChf(receipt.total)}</b> · date <b>${receipt.date}</b> · merchant <b>${escapeHtml(receipt.merchant)}</b> · VAT <b>8.1%, ${formatChf(receipt.vat)}</b>` },
    { title: "Matching bank transaction", detail: `Matched to <b>“${escapeHtml(receipt.merchant)}, ${formatChf(receipt.total)}, ${receipt.date}”</b>` },
    { title: "Suggesting booking", detail: `Account <b>${account.code} ${account.name}</b> · VAT <b>8.1% input tax</b>` },
  ];
  const isDone = state.readPhase === "done";
  return `
    <h2>${isDone ? "Done. Here is what nextesy found" : "nextesy is reading your receipt"}</h2>
    <p class="step-panel__lead">${isDone ? "It took 4 seconds. Check the booking on the next step before anything is saved." : "Every step is visible, so you can see how the AI gets to its suggestion."}</p>
    <div class="reading">
      <div class="receipt-preview${isDone ? "" : " is-scanning"}" id="receipt-preview"><img src="${getReceiptImageUrl()}" alt="${escapeHtml(receipt.label)}"></div>
      <ol class="ai-steps" id="ai-steps">
        ${aiSteps.map((aiStep, index) => `
          <li class="ai-step ${getAiStepStatus(index)}">
            <span class="ai-step__check">${icon("check")}</span>
            <div><div class="ai-step__title">${aiStep.title}</div><div class="ai-step__detail">${aiStep.detail}</div></div>
          </li>`).join("")}
      </ol>
    </div>
    <div class="step-panel__footer">
      <button type="button" class="link-button" data-action="pick-other-receipt">Use another receipt</button>
      <button type="button" class="button button--primary button--large" data-action="go-step" data-step="3" data-primary id="review-button"${isDone ? "" : " disabled"}>Review booking ${icon("chevronRight")}</button>
    </div>`;
}

function getAiStepStatus(index) {
  if (state.readProgress > index) return "is-done";
  if (state.readProgress === index && state.readPhase === "reading") return "is-active";
  return "";
}

function renderReviewStep() {
  const receipt = getCurrentReceipt();
  const account = getSelectedAccount();
  const confidenceBadge = state.isAccountChangedByUser
    ? `<span class="confidence confidence--user">Changed by you</span>`
    : `<span class="confidence">High confidence · ${receipt.confidence}%</span>`;

  let footer;
  if (state.reviewPhase === "booked") {
    footer = `
      <div class="booked-state">
        <span class="booked-state__icon">${icon("check")}</span>
        <div><strong>Booked. Your first AI booking is in the ledger.</strong><span>See the green “Booked by AI” tag in your bank transactions.</span></div>
        <button type="button" class="button button--primary" style="margin-left:auto" data-action="go-step" data-step="4" data-primary>Continue ${icon("chevronRight")}</button>
      </div>`;
  } else if (state.reviewPhase === "notMine") {
    footer = `
      <div class="not-mine">
        <strong>Got it. Nothing was booked.</strong>
        <p>The receipt stays in your DMS inbox, and nextesy learns from it. Try the other sample to see a booking.</p>
        <div style="display:flex;gap:10px">
          <button type="button" class="button button--primary" data-action="try-other-sample" data-primary>Try the other sample</button>
          <button type="button" class="button button--secondary" data-action="undo-not-mine">Undo</button>
        </div>
      </div>`;
  } else {
    footer = `
      <div class="booking__actions">
        <button type="button" class="button button--primary" data-action="approve" data-primary>${icon("check")}Approve</button>
        <div class="dropdown">
          <button type="button" class="button button--secondary" data-action="toggle-dropdown" aria-expanded="${state.isDropdownOpen}" aria-haspopup="menu">Change account ${icon("chevronDown")}</button>
          ${state.isDropdownOpen ? `
            <div class="dropdown__menu" role="menu">
              <div class="dropdown__label">Suggested accounts</div>
              ${receipt.accounts.map((option) => `
                <button type="button" role="menuitemradio" aria-checked="${option.code === account.code}" class="dropdown__option${option.code === account.code ? " is-selected" : ""}" data-action="choose-account" data-code="${option.code}">
                  <span class="account-code">${option.code}</span>${option.name}<small>${option.hint}</small>
                </button>`).join("")}
            </div>` : ""}
        </div>
        <button type="button" class="link-button" data-action="not-mine">Not mine</button>
      </div>`;
  }

  return `
    <h2>Review and approve</h2>
    <p class="step-panel__lead">nextesy never books on its own while you are new. You approve, and it learns your choices.</p>
    <div class="booking">
      <div class="booking__head">
        <button type="button" class="booking__thumb" data-action="view-receipt" aria-label="View receipt"><img src="${getReceiptImageUrl()}" alt=""></button>
        <div>
          <div class="booking__merchant">${escapeHtml(receipt.merchant)}</div>
          <div class="booking__meta">${receipt.date} · matched to bank transaction</div>
          <div style="margin-top:8px">${confidenceBadge}</div>
        </div>
        <div class="booking__total"><span class="booking__meta">Total</span><strong>${formatChf(receipt.total)}</strong></div>
      </div>
      <table class="ledger">
        <thead><tr><th>Account</th><th>Side</th><th class="is-number">Amount</th></tr></thead>
        <tbody>
          <tr><td class="${state.isAccountChangedByUser ? "is-changed" : ""}"><span class="account-code">${account.code}</span>${account.name}</td><td>Debit</td><td class="is-number">${formatChf(receipt.net)}</td></tr>
          <tr><td><span class="account-code">1170</span>Input tax (VAT 8.1%)</td><td>Debit</td><td class="is-number">${formatChf(receipt.vat)}</td></tr>
          <tr><td><span class="account-code">1020</span>Bank <span class="ledger__hint">· ${escapeHtml(getBankLabel())}</span></td><td>Credit</td><td class="is-number">${formatChf(receipt.total)}</td></tr>
        </tbody>
      </table>
      <details class="why"${state.isWhyOpen ? " open" : ""}>
        <summary>${icon("chevronRight")}Why this account?</summary>
        <div class="why__body">
          ${receipt.accountReason}
          <ul><li>${receipt.matchReason}</li><li>Amount and date match one bank transaction exactly.</li><li>VAT rate 8.1% found on the receipt.</li></ul>
        </div>
      </details>
      ${footer}
    </div>`;
}

function renderFinishStep() {
  const items = getChecklistItems();
  const doneCount = items.filter((item) => item.isDone).length;
  return `
    <div class="finish-grid">
      <div>
        <div class="finish-hero">
          <div class="finish-hero__icon">${icon("check")}</div>
          <div>
            <h2>Your first receipt was booked in 4 seconds.</h2>
            <p>By hand, that takes about ${MANUAL_MINUTES_PER_RECEIPT} minutes: read it, find the payment, pick an account, enter the VAT.</p>
          </div>
        </div>
        <div class="calculator">
          <label for="receipts-slider">How many receipts do you have per month? <output id="receipts-output">${state.receiptsPerMonth}</output></label>
          <input type="range" id="receipts-slider" min="10" max="300" step="10" value="${state.receiptsPerMonth}">
          <div class="calculator__scale"><span>10</span><span>300</span></div>
          <div class="calculator__result">That’s about <strong id="hours-output">${formatTimeSaved(state.receiptsPerMonth)}</strong> saved per month.</div>
          <div class="calculator__note">Based on ${MANUAL_MINUTES_PER_RECEIPT} minutes of manual work per receipt.</div>
        </div>
      </div>
      <div class="next-checklist">
        <h3>Getting started <span>${doneCount} of 5 done</span></h3>
        <ul>
          ${items.map((item) => `<li class="${item.isDone ? "is-done" : ""}"><span class="check-circle">${item.isDone ? icon("check") : ""}</span>${item.label}${item.id === "bank" && state.isDemoBank ? "<small>Replaces demo data</small>" : ""}</li>`).join("")}
        </ul>
        <div class="step-panel__footer" style="justify-content:flex-end">
          <button type="button" class="button button--primary button--large" data-action="go-dashboard" data-primary>Go to dashboard</button>
        </div>
      </div>
    </div>`;
}

function renderOnboarding() {
  const stepRenderers = { 1: renderBankStep, 2: renderReceiptStep, 3: renderReviewStep, 4: renderFinishStep };
  return `
    <div class="page-head">
      <div><div class="eyebrow">Getting started</div><h1>Book your first receipt with AI</h1></div>
      ${state.step < 4 ? '<button type="button" class="link-button" data-action="go-dashboard">Skip for now</button>' : ""}
    </div>
    ${renderStepper()}
    ${state.step === 4
      ? `<section class="card step-panel">${renderFinishStep()}</section>`
      : `<div class="onboarding">
          <section class="card step-panel">${stepRenderers[state.step]()}</section>
          <aside class="side-panel">${renderTransactionsCard()}</aside>
        </div>`}`;
}

/* ---------- Render: overlay ---------- */

function renderDisclaimer() {
  overlayElement.hidden = false;
  overlayElement.innerHTML = `
    <div class="modal disclaimer" role="dialog" aria-modal="true" aria-labelledby="disclaimer-title">
      <div class="eyebrow">Design concept · demonstration only</div>
      <h2 id="disclaimer-title">Before you start</h2>
      <p class="modal__lead">This is an independent, unsolicited design concept by Max Alexandrov. It is not made, endorsed or approved by nextesy AG, and it is not part of the nextesy product.</p>
      <ul class="disclaimer__list">
        <li><strong>Fictional data.</strong> All people, companies, transactions, receipts and amounts are made up for this demo.</li>
        <li><strong>Nothing is real.</strong> No bank is connected. No data is sent, stored or processed. Bank and merchant names only show how the flow could work.</li>
        <li><strong>Illustrative numbers.</strong> AI confidence, percentages and time savings are examples, not measurements of nextesy or any other product.</li>
        <li><strong>Names and marks.</strong> “nextesy” and all other names belong to their owners. No nextesy logo, code or internal material is used. The “Before” view is a screenshot of the public trial, shown for comparison.</li>
      </ul>
      <div class="hint-demo">
        <span class="button button--secondary hint-example" aria-hidden="true">Example</span>
        <p><strong>A soft purple glow means you can click it.</strong> Only glowing controls work in this demo. Other buttons show a short note. Turn the glow off with “Hints” at the top right.</p>
      </div>
      <div class="modal__footer">
        <span class="disclaimer__contact"><a href="nextesy_trial_review_Max_Alexandrov.pdf" target="_blank" rel="noopener">Read the full review (PDF, 9 pages)<span class="visually-hidden">, opens in a new tab</span></a><br><a href="https://codexlab.vip/#contact" target="_blank" rel="noopener">Contact me on codexlab.vip<span class="visually-hidden">, opens in a new tab</span></a><br>Questions or a takedown request:<br>alexandrovlab@gmail.com</span>
        <button type="button" class="button button--primary button--large" data-action="accept-disclaimer" data-primary-modal>I understand, view the concept</button>
      </div>
    </div>`;
}

function renderOverlay() {
  if (state.isDisclaimerOpen && !state.isBeforeView) return renderDisclaimer();
  if (state.lightboxUrl) {
    overlayElement.hidden = false;
    overlayElement.innerHTML = `<div class="modal lightbox" role="dialog" aria-label="Receipt"><img src="${state.lightboxUrl}" alt="Receipt"></div>`;
    return;
  }
  if (!state.isWelcomeOpen || state.isBeforeView) {
    overlayElement.hidden = true;
    overlayElement.innerHTML = "";
    return;
  }
  const goals = [
    { id: "bookkeeping", title: "Bookkeeping", text: "Book receipts and match them to your bank with AI.", iconName: "sparkles", isRecommended: true },
    { id: "invoices", title: "Invoices", text: "Create and send your first invoice.", iconName: "invoice" },
    { id: "payroll", title: "Payroll", text: "Pay yourself or your team.", iconName: "wallet" },
  ];
  overlayElement.hidden = false;
  overlayElement.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <button type="button" class="modal__close" data-action="welcome-explore" aria-label="Close">×</button>
      <h2 id="welcome-title">Welcome, Jonas. Let’s book your first receipt with AI.</h2>
      <p class="modal__lead">Takes about 5 minutes. You can use demo data, no real bank needed.</p>
      <div class="modal__question" id="goal-question">What do you want nextesy to do first?</div>
      <div class="choice-grid" role="radiogroup" aria-labelledby="goal-question">
        ${goals.map((goal) => `
          <button type="button" class="choice" role="radio" aria-checked="${state.goal === goal.id}" data-action="choose-goal" data-goal="${goal.id}">
            ${goal.isRecommended ? '<span class="choice__badge">Recommended</span>' : ""}
            <span class="choice__icon">${icon(goal.iconName)}</span>
            <strong>${goal.title}</strong><span>${goal.text}</span>
          </button>`).join("")}
      </div>
      <div class="modal__footer">
        <span class="modal__time">${icon("clock")}${state.goal === "bookkeeping" ? "About 5 minutes" : "This prototype shows the Bookkeeping path"}</span>
        <div class="modal__footer-actions">
          <button type="button" class="link-button" data-action="welcome-explore">I’ll explore on my own</button>
          <button type="button" class="button button--primary button--large" data-action="welcome-start" data-primary-modal>Start</button>
        </div>
      </div>
    </div>`;
}

/* ---------- Render: root ---------- */

function render() {
  document.querySelector(".before-view").hidden = !state.isBeforeView;
  document.getElementById("app").hidden = state.isBeforeView;
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.setAttribute("aria-pressed", String((button.dataset.view === "before") === state.isBeforeView));
  });
  renderSidebar();
  contentElement.innerHTML = state.view === "onboarding" ? renderOnboarding() : renderDashboard();
  renderOverlay();
  bindStepInputs();
  if (state.newlyBookedTransactionId) state.newlyBookedTransactionId = null;
}

function bindStepInputs() {
  const whyDetails = contentElement.querySelector(".why");
  if (whyDetails) whyDetails.addEventListener("toggle", () => { state.isWhyOpen = whyDetails.open; });
  const slider = document.getElementById("receipts-slider");
  if (slider) {
    slider.addEventListener("input", () => {
      state.receiptsPerMonth = Number(slider.value);
      document.getElementById("receipts-output").textContent = slider.value;
      document.getElementById("hours-output").textContent = formatTimeSaved(state.receiptsPerMonth);
    });
  }
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  if (dropzone && fileInput) {
    ["dragenter", "dragover"].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.add("is-dragging");
    }));
    ["dragleave", "drop"].forEach((eventName) => dropzone.addEventListener(eventName, () => dropzone.classList.remove("is-dragging")));
    dropzone.addEventListener("drop", (event) => {
      event.preventDefault();
      startReadingReceipt("digitec", event.dataTransfer.files[0]);
    });
    fileInput.addEventListener("change", () => startReadingReceipt("digitec", fileInput.files[0]));
  }
}

/* ---------- Flow logic ---------- */

function startBankConnection({ bankName, isDemoBank }) {
  cancelScheduled();
  setState({ bankPhase: "connecting", bankName, isDemoBank });
  schedule(() => setState({ bankPhase: "connected", shouldAnimateTransactions: true }), BANK_CONNECT_DURATION_MS);
}

function startReadingReceipt(receiptKey, droppedFile) {
  cancelScheduled();
  // A dropped user file can't be parsed here, so it shows the user's image but reuses the Digitec mock data.
  const isImageFile = droppedFile && droppedFile.type.startsWith("image/");
  const customReceiptUrl = isImageFile ? URL.createObjectURL(droppedFile) : null;
  setState({
    receiptKey,
    customReceiptUrl,
    readPhase: "reading",
    readProgress: 0,
    accountCode: RECEIPTS[receiptKey].accounts[0].code,
    isAccountChangedByUser: false,
    reviewPhase: "review",
  });
  [1, 2, 3].forEach((progress) => {
    schedule(() => advanceReading(progress), AI_STEP_INTERVAL_MS * progress);
  });
}

function advanceReading(progress) {
  state.readProgress = progress;
  if (progress === 3) state.readPhase = "done";
  const steps = document.querySelectorAll("#ai-steps .ai-step");
  steps.forEach((element, index) => {
    element.className = `ai-step ${getAiStepStatus(index)}`;
  });
  if (progress === 2) refreshTransactionList();
  if (progress === 3) {
    document.getElementById("receipt-preview")?.classList.remove("is-scanning");
    const reviewButton = document.getElementById("review-button");
    if (reviewButton) reviewButton.disabled = false;
    const heading = document.querySelector(".step-panel h2");
    if (heading) heading.textContent = "Done. Here is what nextesy found";
    const lead = document.querySelector(".step-panel .step-panel__lead");
    if (lead) lead.textContent = "It took 4 seconds. Check the booking on the next step before anything is saved.";
  }
}

function resetReceipt() {
  return { receiptKey: null, customReceiptUrl: null, readPhase: "idle", readProgress: 0, reviewPhase: "review", isDropdownOpen: false };
}

function openOnboarding() {
  const step = isFirstReceiptBooked() ? 4 : state.step;
  setState({ view: "onboarding", isWelcomeOpen: false, step });
}

const ACTIONS = {
  "welcome-start": () => setState({ isWelcomeOpen: false, view: "onboarding", step: isFirstReceiptBooked() ? 4 : state.step }),
  "welcome-explore": () => setState({ isWelcomeOpen: false, view: "dashboard" }),
  "choose-goal": (element) => setState({ goal: element.dataset.goal }),
  "open-onboarding": openOnboarding,
  "go-dashboard": () => setState({ view: "dashboard", isWelcomeOpen: false, isDropdownOpen: false }),
  "use-demo": () => startBankConnection({ bankName: "Demo bank", isDemoBank: true }),
  "connect-bank": (element) => startBankConnection({ bankName: element.dataset.bank, isDemoBank: false }),
  "change-bank": () => {
    if (isFirstReceiptBooked()) return showToast("Your first receipt is already booked on this account.");
    setState({ bankPhase: "choose", bankName: null, isDemoBank: false, ...resetReceipt() });
  },
  "go-step": (element) => {
    const step = Number(element.dataset.step);
    if (step === 3 && state.readPhase !== "done") return;
    if (step === 1) cancelScheduled();
    setState({ step, isDropdownOpen: false });
  },
  "use-sample": (element) => startReadingReceipt(element.dataset.receipt),
  "pick-other-receipt": () => {
    cancelScheduled();
    setState(resetReceipt());
  },
  "toggle-dropdown": () => setState({ isDropdownOpen: !state.isDropdownOpen }),
  "choose-account": (element) => {
    const isDefault = element.dataset.code === getCurrentReceipt().accounts[0].code;
    setState({ accountCode: element.dataset.code, isAccountChangedByUser: !isDefault, isDropdownOpen: false });
  },
  approve: () => {
    const transactionId = getCurrentReceipt().transactionId;
    setState({ reviewPhase: "booked", isDropdownOpen: false, bookedTransactionId: transactionId, newlyBookedTransactionId: transactionId });
  },
  "not-mine": () => setState({ reviewPhase: "notMine", isDropdownOpen: false }),
  "undo-not-mine": () => setState({ reviewPhase: "review" }),
  "try-other-sample": () => {
    const otherKey = state.receiptKey === "digitec" ? "sbb" : "digitec";
    state.step = 2;
    startReadingReceipt(otherKey);
  },
  "view-receipt": () => setState({ lightboxUrl: getReceiptImageUrl() }),
  "accept-disclaimer": () => setState({ isDisclaimerOpen: false }),
  "show-disclaimer": () => setState({ isDisclaimerOpen: true, isBeforeView: false }),
  restart: () => {
    cancelScheduled();
    state = { ...createInitialState(), isDisclaimerOpen: false };
    render();
    showToast("Flow restarted");
  },
  noop: () => showToast("Not part of this concept prototype"),
};

/* ---------- Events ---------- */

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    setState({ isBeforeView: viewButton.dataset.view === "before" });
    return;
  }
  if (state.lightboxUrl && event.target.closest("#overlay")) {
    setState({ lightboxUrl: null });
    return;
  }
  if (event.target.closest("[data-noop]")) {
    event.preventDefault();
    ACTIONS.noop();
    return;
  }
  const actionElement = event.target.closest("[data-action]");
  if (actionElement) {
    event.preventDefault();
    ACTIONS[actionElement.dataset.action]?.(actionElement);
    return;
  }
  if (event.target === overlayElement && state.isWelcomeOpen && !state.isDisclaimerOpen) {
    ACTIONS["welcome-explore"]();
    return;
  }
  if (state.isDropdownOpen && !event.target.closest(".dropdown")) setState({ isDropdownOpen: false });
});

document.addEventListener("keydown", (event) => {
  if (document.body.classList.contains("is-gated")) return;
  if (event.key === "Escape") {
    if (state.lightboxUrl) return setState({ lightboxUrl: null });
    if (state.isDropdownOpen) return setState({ isDropdownOpen: false });
    if (state.isBeforeView) return setState({ isBeforeView: false });
    if (state.isDisclaimerOpen) return ACTIONS["accept-disclaimer"]();
    if (state.isWelcomeOpen) return ACTIONS["welcome-explore"]();
    return;
  }
  if (event.key !== "Enter" || event.isComposing) return;
  // Focused buttons, links and text fields already handle Enter themselves.
  const target = event.target;
  const isTextInput = target.tagName === "INPUT" && !["range", "checkbox"].includes(target.type);
  if (["BUTTON", "A", "SUMMARY", "TEXTAREA"].includes(target.tagName) || isTextInput) return;
  if (state.isBeforeView || state.lightboxUrl) return;
  const primary = state.isDisclaimerOpen || state.isWelcomeOpen
    ? overlayElement.querySelector("[data-primary-modal]")
    : contentElement.querySelector("[data-primary]:not([disabled])") || contentElement.querySelector(".demo-option");
  if (primary) {
    event.preventDefault();
    primary.click();
  }
});

document.getElementById("hints-toggle").addEventListener("change", (event) => {
  document.body.classList.toggle("show-hints", event.target.checked);
});

document.querySelectorAll("[data-icon]").forEach((element) => {
  element.innerHTML = icon(element.dataset.icon);
});

render();
