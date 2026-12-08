"use strict";

/* Jupid concept v4: the whole back office, twice. "Today" rebuilds what I saw in the test (7–8 Dec 2026).
   "Concept" is the same app with the fixes. Both run on the same 110 rows from the test CSV (data.js).
   12 scenarios from the test open the right page in the right state. Every page also works on its own. */

const NOT_IN_DEMO = "Not part of this demo.";
const COUNT_UP_DURATION_MS = 700;
const FREE_LIMIT = 100;
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const params = new URLSearchParams(window.location.search);
const isShotMode = params.get("shot") === "1";

/* ---------- Icons ---------- */

const svg = (paths, strokeWidth = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  sidebar: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'),
  chat: svg('<path d="M4 5h16v11H9l-5 4z"/>'),
  calendar: svg('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
  download: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  upload: svg('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4),
  alert: svg('<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>', 2),
  question: svg('<path d="M4 5h16v11H9l-5 4z"/><path d="M10 9a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2M12 14v.2"/>'),
  send: svg('<path d="M12 19V5M6 11l6-6 6 6"/>', 2.2),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>', 2),
  chevron: svg('<path d="M6 9l6 6 6-6"/>', 2),
  chevronRight: svg('<path d="M9 6l6 6-6 6"/>', 2),
  note: svg('<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 16h5"/>'),
  home: svg('<path d="M4 11l8-7 8 7v9H4z"/>'),
  people: svg('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M21 20c0-2-1-4-3-4.5"/>'),
  bag: svg('<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>'),
  invoice: svg('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  chart: svg('<path d="M5 20V10M10 20V4M15 20v-7M20 20v-4"/>'),
  list: svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
  library: svg('<path d="M4 4h4v16H4zM10 4h4v16h-4zM16 5l4 1-3 14-4-1z"/>'),
  database: svg('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>'),
  card: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>'),
  search: svg('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>'),
  undo: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', 2),
  file: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
  person: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
  settings: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  bank: svg('<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>'),
  play: svg('<path d="M8 5l11 7-11 7z"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  skip: svg('<path d="M5 5l10 7-10 7zM19 5v14"/>'),
  expert: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6M17 3l1 2 2 .3-1.5 1.4.4 2.1L17 7.8l-1.9 1 .4-2.1L14 5.3l2-.3z"/>'),
};

/* ---------- Money and dates ---------- */

function formatWholeDollars(amount, { hasSign = false } = {}) {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "−" : hasSign && rounded > 0 ? "+" : "";
  return `${sign}$${Math.abs(rounded).toLocaleString("en-US")}`;
}

function formatCents(amount, { hasSign = false } = {}) {
  const sign = amount < 0 ? "−" : hasSign ? "+" : "";
  return `${sign}$${Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Jupid's short format ("$6.7K"), used only in the rebuilt "today".
function formatThousands(amount, { hasSign = false } = {}) {
  const sign = amount < 0 ? "−" : hasSign ? "+" : "";
  const absolute = Math.abs(amount);
  return absolute < 1000 ? `${sign}$${Math.round(absolute)}` : `${sign}$${(absolute / 1000).toFixed(1)}K`;
}

// Jupid's report cells: whole numbers, no dollar sign, plain minus.
function formatReportNumber(amount) {
  if (Math.round(amount) === 0) return "0";
  return Math.round(amount).toLocaleString("en-US");
}

// Jupid's panel format: "+4,200⁰⁰".
function formatRaisedCents(amount) {
  const sign = amount < 0 ? "−" : "+";
  const [whole, cents] = Math.abs(amount).toFixed(2).split(".");
  return `${sign}$${Number(whole).toLocaleString("en-US")}<sup>${cents}</sup>`;
}

function renderAmount(amount, format = formatCents) {
  return `<span class="amount ${amount < 0 ? "amount--out" : "amount--in"}">${format(amount, { hasSign: true })}</span>`;
}

function readMonthIndex(row) {
  return Number(row.date.slice(5, 7)) - 1;
}

function formatShortDate(row) {
  return `${MONTH_NAMES[readMonthIndex(row)]} ${Number(row.date.slice(8, 10))}`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function sumAmounts(rows) {
  return rows.reduce((sum, row) => sum + row.amount, 0);
}

/* ---------- The concept's questions (biggest first) ---------- */

const AWAY = { group: "personal" };
const QUESTIONS = [
  {
    id: "bluefen", match: (row) => row.bank.includes("BLUEFEN"), name: "Bluefen Labs", relationship: "bluefen",
    question: "Is Bluefen Labs a client?", why: "All 9 bank lines say “BLUEFEN LABS INVOICE”. Client payments go on Schedule C line 1.",
    options: [{ key: "client", label: "Yes, a client", line: "1" }, { key: "other", label: "No, something else", group: "other" }],
  },
  {
    id: "macbook", match: (row) => row.bank.startsWith("APPLE STORE"), name: "Apple Store",
    question: "Is this MacBook Pro for your work?", why: "Work equipment can go on line 13. A personal laptop does not.",
    options: [{ key: "work", label: "Yes, work equipment", line: "13" }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  {
    id: "delta", match: (row) => row.bank.startsWith("DELTA"), name: "Delta Air Lines",
    question: "Was this flight a work trip?", why: "Work travel goes on line 24a. A personal trip does not.",
    options: [{ key: "work", label: "Yes, a work trip", line: "24a" }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  {
    id: "hilton", match: (row) => row.bank.startsWith("HILTON"), name: "Hilton Hotels",
    question: "The day after the Delta flight. Was this stay part of the same trip?", why: "A hotel on a work trip goes on line 24a.",
    options: [{ key: "work", label: "Yes, same trip", line: "24a" }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  {
    id: "atm", match: (row) => row.bank.startsWith("ATM"), name: "ATM withdrawal",
    question: "What was this cash for?", why: "Cash spent for the business can be an expense. Cash for yourself is not.",
    options: [{ key: "business", label: "Business costs", line: "27a" }, { key: "personal", label: "Personal", ...AWAY }],
  },
  {
    id: "opentable", match: (row) => row.bank.startsWith("OPENTABLE"), name: "OpenTable",
    question: "Was this a business meal?", why: "A business meal goes on line 24b at 50%.",
    options: [{ key: "meal", label: "Yes, a business meal", line: "24b", ratio: 0.5 }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  {
    id: "fees", match: (row) => row.bank === "MONTHLY SERVICE FEE", name: "Bank service fee",
    question: "8 monthly fees of $12. Are they for your business account?", why: "Fees on a business account are an expense (line 27a).",
    options: [{ key: "business", label: "Yes, business account", line: "27a" }, { key: "personal", label: "No, personal account", ...AWAY }],
  },
  ...[["wholefoods1", "2026-01-14"], ["wholefoods2", "2026-07-20"]].map(([id, date]) => ({
    id, match: (row) => row.bank.startsWith("WHOLE FOODS") && row.date === date, name: "Whole Foods Market",
    question: "Groceries for you, or supplies for the business?", why: "Personal food is not an expense. Business supplies go on line 22.",
    options: [{ key: "personal", label: "Personal", ...AWAY }, { key: "supplies", label: "Business supplies", line: "22" }],
  })),
  {
    id: "amazon", match: (row) => row.bank.startsWith("AMAZON.COM"), name: "Amazon Marketplace",
    question: "Was this order for the office?", why: "Office items go on line 18.",
    options: [{ key: "office", label: "Yes, for the office", line: "18" }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  {
    id: "traderjoes", match: (row) => row.bank.startsWith("TRADER"), name: "Trader Joe's",
    question: "Groceries for you, or supplies for the business?", why: "Personal food is not an expense. Business supplies go on line 22.",
    options: [{ key: "personal", label: "Personal", ...AWAY }, { key: "supplies", label: "Business supplies", line: "22" }],
  },
  {
    id: "shell", match: (row) => row.bank.startsWith("SHELL"), name: "Shell",
    question: "Was this fuel for business driving?", why: "Business driving goes on line 9.",
    options: [{ key: "work", label: "Yes, business driving", line: "9" }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  {
    id: "doordash", match: (row) => row.bank.startsWith("DOORDASH"), name: "DoorDash",
    question: "Was this a business meal?", why: "A business meal goes on line 24b at 50%.",
    options: [{ key: "meal", label: "Yes, a business meal", line: "24b", ratio: 0.5 }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  {
    id: "staples", match: (row) => row.bank.startsWith("STAPLES") && row.date === "2026-03-10", name: "Staples",
    question: "Office supplies, like the Staples order in September?", why: "Office items go on line 18.",
    options: [{ key: "office", label: "Yes, for the office", line: "18" }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  ...[["uber1", "2026-01-06"], ["uber2", "2026-05-20"]].map(([id, date]) => ({
    id, match: (row) => row.bank.startsWith("UBER") && row.date === date, name: "Uber",
    question: "Was this ride for work?", why: "A work ride lowers your tax (line 24a). A personal ride or a commute does not.",
    options: [{ key: "work", label: "Yes, for work", line: "24a" }, { key: "personal", label: "No, personal or commuting", ...AWAY }],
  })),
  {
    id: "cvs", match: (row) => row.bank.startsWith("CVS"), name: "CVS Pharmacy", relationship: "cvs",
    question: "Personal, or for the business?", why: "Personal health items are not a business expense.",
    options: [{ key: "personal", label: "Personal", ...AWAY }, { key: "supplies", label: "Business supplies", line: "22" }],
  },
  {
    id: "lyft", match: (row) => row.bank.startsWith("LYFT"), name: "Lyft",
    question: "Was this ride for work?", why: "A work ride lowers your tax (line 24a). A personal ride or a commute does not.",
    options: [{ key: "work", label: "Yes, for work", line: "24a" }, { key: "personal", label: "No, personal or commuting", ...AWAY }],
  },
  {
    id: "chipotle", match: (row) => row.bank.startsWith("CHIPOTLE"), name: "Chipotle Mexican Grill",
    question: "Was this a business meal?", why: "A business meal goes on line 24b at 50%.",
    options: [{ key: "meal", label: "Yes, a business meal", line: "24b", ratio: 0.5 }, { key: "personal", label: "No, personal", ...AWAY }],
  },
  {
    id: "starbucks", match: (row) => row.bank.startsWith("STARBUCKS"), name: "Starbucks",
    question: "2 coffees ($7.85, $6.45). Business meetings, or personal?", why: "A business meal goes on line 24b at 50%.",
    options: [{ key: "personal", label: "Personal", ...AWAY }, { key: "meal", label: "Business meetings", line: "24b", ratio: 0.5 }],
  },
  {
    id: "interest", match: (row) => row.bank === "INTEREST PAYMENT", name: "Bank interest",
    question: "Interest from your bank. Is it from the business account?", why: "I know this is bank interest. I only need the account.",
    options: [{ key: "business", label: "Yes, business account", line: "6" }, { key: "personal", label: "No, personal account", ...AWAY }],
  },
];

// Filed rows that the concept asks to check once (the AI's own notes raise these doubts).
const CHECKS = [
  {
    id: "orchard", match: (row) => row.bank.includes("ORCHARD"), relationship: "orchard", name: "Orchard and Pine Co",
    question: "Is Orchard and Pine Co a client, or your employer?", why: "The bank text says “PAYROLL”. Wages from an employer do not go on Schedule C.",
    options: [{ key: "client", label: "A client", line: "1", isKeep: true }, { key: "employer", label: "My employer (wages)", group: "wages" }],
  },
  {
    id: "caftb", match: (row) => row.bank.startsWith("CA FTB"), relationship: "caftb", name: "California Franchise Tax Board",
    question: "Was this $420 a state income tax payment, or a business fee?", why: "State income tax does not go on line 23. A business fee or license does.",
    options: [{ key: "fee", label: "A business fee or license", line: "23", isKeep: true }, { key: "incomeTax", label: "State income tax", group: "nondeductible" }],
  },
];

const ROW_QUESTION = new Map();
const ROW_CHECK = new Map();
TRANSACTIONS.forEach((row) => {
  if (row.todayStatus === "waiting") return;
  const question = QUESTIONS.find((item) => item.match(row));
  if (question) ROW_QUESTION.set(row.id, question);
  const check = CHECKS.find((item) => item.match(row));
  if (check) ROW_CHECK.set(row.id, check);
});

function readQuestionRows(question) {
  return TRANSACTIONS.filter((row) => ROW_QUESTION.get(row.id) === question);
}

function readQuestionValue(question) {
  return Math.abs(sumAmounts(readQuestionRows(question)));
}

/* ---------- Schedule C ---------- */

const SCHEDULE_LINES = [
  { part: "I", title: "Income" },
  { line: "1", label: "Gross receipts or sales" },
  { line: "2", label: "Returns and allowances" },
  { line: "3", label: "Subtract line 2 from line 1", isFormula: true },
  { line: "4", label: "Cost of goods sold", isFormula: true },
  { line: "5", label: "Gross profit (subtract line 4 from line 3)", isFormula: true },
  { line: "6", label: "Other income" },
  { line: "7", label: "Gross income (add lines 5 and 6)", isTotal: true },
  { part: "II", title: "Expenses" },
  { line: "8", label: "Advertising" },
  { line: "9", label: "Car and truck expenses" },
  { line: "10", label: "Commissions and fees" },
  { line: "11", label: "Contract labor" },
  { line: "12", label: "Depletion" },
  { line: "13", label: "Depreciation and section 179" },
  { line: "14", label: "Employee benefit programs" },
  { line: "15", label: "Insurance (other than health)" },
  { line: "16a", label: "Interest - Mortgage" },
  { line: "16b", label: "Interest - Other" },
  { line: "17", label: "Legal and professional services" },
  { line: "18", label: "Office expense" },
  { line: "19", label: "Pension and profit-sharing plans" },
  { line: "20a", label: "Rent or lease - Vehicles, machinery, equipment" },
  { line: "20b", label: "Rent or lease - Other business property" },
  { line: "21", label: "Repairs and maintenance" },
  { line: "22", label: "Supplies" },
  { line: "23", label: "Taxes and licenses" },
  { line: "24a", label: "Travel" },
  { line: "24b", label: "Deductible meals" },
  { line: "25", label: "Utilities" },
  { line: "26", label: "Wages" },
  { line: "27a", label: "Other expenses" },
  { line: "28", label: "Total expenses before home use", isTotal: true },
  { line: "29", label: "Tentative profit (or loss)", isFormula: true },
  { line: "30", label: "Business use of home" },
  { line: "31", label: "Net profit (or loss)", isTotal: true },
];
const INCOME_LINES = ["1", "2", "6"];
const EXPENSE_LINES = SCHEDULE_LINES.filter((row) => row.line && !["1", "2", "3", "4", "5", "6", "7", "28", "29", "30", "31"].includes(row.line)).map((row) => row.line);
const LINE_LABELS = Object.fromEntries(SCHEDULE_LINES.filter((row) => row.line).map((row) => [row.line, row.label]));

// Concept tag names: one casing rule ("Software and SaaS"), short and plain.
const CONCEPT_TAGS = {
  "Gross Receipts Or Sales": "Client income", "Contract Labor": "Contract labor", "Rent Or Lease": "Rent or lease",
  "Taxes And Licenses": "Taxes and licenses", Utilities: "Utilities", "Software And Saas": "Software and SaaS",
  "Education And Training": "Education", "Bank Fees": "Bank fees", "Non Deductible Taxes": "Income tax · not deductible",
  "Owner Draw": "Owner draw", Transfers: "Transfer to savings", Personal: "Personal", "Office Expense": "Office expense",
};
const LINE_TAGS = { "1": "Client income", "6": "Other income", "9": "Car and truck", "13": "Equipment", "18": "Office expense", "22": "Supplies", "23": "Taxes and licenses", "24a": "Travel", "24b": "Meals · 50%", "27a": "Other expenses" };
const GROUP_TAGS = { personal: "Personal", other: "Not business income", wages: "Wages · not Schedule C", nondeductible: "Income tax · not deductible" };
const TAG_COLOURS = {
  "Gross Receipts Or Sales": "income", "Client income": "income", "Other income": "income", "Owner Draw": "owner", "Owner draw": "owner",
  Transfers: "transfer", "Transfer to savings": "transfer", Personal: "personal", "Office Expense": "office", "Office expense": "office",
  Utilities: "utilities", "Non Deductible Taxes": "tax", "Income tax · not deductible": "tax", "Taxes And Licenses": "taxlicense", "Taxes and licenses": "taxlicense",
};

/* ---------- How each side sorts a row ---------- */

function readTodaySort(row) {
  if (row.todayStatus !== "filed") return { status: row.todayStatus };
  const line = /^\d/.test(row.todayLine) ? row.todayLine : null;
  return { status: "filed", line, group: line ? (line === "1" ? "income" : "expense") : row.todayLine, tag: row.todayTag, ratio: 1 };
}

function readConceptSort(row) {
  if (row.todayStatus === "waiting") return { status: state.isPlanChosen ? "need" : "waiting" };
  const question = ROW_QUESTION.get(row.id);
  if (question) {
    const answerKey = state.answers[question.id];
    const option = question.options.find((item) => item.key === answerKey);
    if (!option) return { status: "need", question, isSkipped: Boolean(state.skipped[question.id]) };
    return sortFromOption(option, question);
  }
  const check = ROW_CHECK.get(row.id);
  if (check && state.checks[check.id]) return sortFromOption(check.options.find((item) => item.key === state.checks[check.id]), check);
  const today = readTodaySort(row);
  return { ...today, tag: CONCEPT_TAGS[today.tag] || today.tag, check: check && !state.checks[check.id] ? check : null };
}

function sortFromOption(option, source) {
  if (option.line) return { status: "filed", line: option.line, group: INCOME_LINES.includes(option.line) ? "income" : "expense", tag: LINE_TAGS[option.line], ratio: option.ratio || 1, answeredBy: source };
  return { status: "filed", group: option.group, tag: GROUP_TAGS[option.group], ratio: 1, answeredBy: source };
}

function readRowsUpTo(stage) {
  return stage === "file1" ? TRANSACTIONS.filter((row) => row.file === 1) : TRANSACTIONS;
}

function calculateSchedule(rows, readSort) {
  const values = Object.fromEntries(SCHEDULE_LINES.filter((row) => row.line).map((row) => [row.line, 0]));
  const counts = {};
  rows.forEach((row) => {
    const sort = readSort(row);
    if (sort.status !== "filed" || !sort.line) return;
    const value = INCOME_LINES.includes(sort.line) ? row.amount : -row.amount * sort.ratio;
    values[sort.line] += value;
    counts[sort.line] = (counts[sort.line] || 0) + (row.amount < 0 || INCOME_LINES.includes(sort.line) ? 1 : 0);
  });
  values["3"] = values["1"] - values["2"];
  values["5"] = values["3"] - values["4"];
  values["7"] = values["5"] + values["6"];
  values["28"] = EXPENSE_LINES.reduce((sum, line) => sum + values[line], 0);
  values["29"] = values["7"] - values["28"];
  values["31"] = values["29"] - values["30"];
  return { values, counts };
}

function readCounts(rows, readSort) {
  const counts = { filed: 0, need: 0, waiting: 0 };
  rows.forEach((row) => { counts[readSort(row).status] += 1; });
  return counts;
}

/* ---------- Scenarios ---------- */

// Each scenario: where it opens, the state of my test at that moment, and what "today" shows.
const SCENARIOS = [
  {
    id: "import", title: "Import the CSV", source: "Screenshot 02, video 2, my messages",
    lead: "No drag and drop. After a CSV upload, Jupid said “Your bank is connected”. The second file became a second account.",
    page: "sources", setup: { importStep: "file1" },
  },
  {
    id: "dashboard", title: "The dashboard", source: "Screenshots 03–05",
    lead: "The dashboard opened while the file was still sorting, with numbers that looked final. The questions stacked behind each other. Half the page was the Business Library.",
    page: "dashboard", setup: {}, before: { stage: "file1" },
  },
  {
    id: "bluefen", title: "Bluefen Labs: 4 stories", source: "Screenshots 20, 22–25, my messages",
    lead: "I told the chat 4 different stories about the same client. It agreed with each one. Then it said “Updated” and used the $16,800 I typed, while the bank shows $37,800.",
    page: "relationships", setup: { panel: "bluefen", answers: { bluefen: "client" } }, before: { panel: "bluefen-stories", stage: "file2" },
  },
  {
    id: "orchard", title: "Orchard and Pine: client or employer?", source: "Screenshot 11",
    lead: "The AI's own note says “Only one transaction”, above a list of 2. It says “PAYROLL” may mean an employer, but counts the money as client income without a question.",
    page: "relationships", setup: { panel: "orchard" }, before: { panel: "orchard" },
  },
  {
    id: "cvs", title: "CVS and the Notes field", source: "Screenshots 12–15, video 1, my messages",
    lead: "“Notes” is an AI chat. It wrote C++ code for me. Its first suggestion for a pharmacy was “employee health benefits”. Jonelinna has no employees.",
    page: "relationships", setup: { panel: "cvs" }, before: { panel: "cvs" },
  },
  {
    id: "taxes", title: "Two tax payments", source: "Screenshots 09, 16, 27",
    lead: "The IRS payment is “Non Deductible”. The $420 California payment went to line 23 with no question. The AI's notes show internal words like “seeded counterparty name”.",
    page: "relationships", setup: { panel: "caftb" }, before: { panel: "caftb" },
  },
  {
    id: "atm", title: "Transactions and the ATM", source: "Screenshots 16, 28, my messages",
    lead: "The chat said “I've marked this withdrawal as personal”. The row stayed “Uncategorized”. My own note said the cash paid for a hotel meeting.",
    page: "transactions", setup: { filter: "need", panel: 29 }, before: { list: "needs", panel: "atm" },
  },
  {
    id: "queue", title: "The guided queue", source: "Video 5",
    lead: "The best flow in Jupid: one question at a time, and the data really changes. But I had to ask the chat for it, and it starts with a $23 Uber ride.",
    page: "pnl", setup: { drawer: "queue", drawerTab: "queue" }, before: { drawer: "guided" },
  },
  {
    id: "skips", title: "Skipped questions", source: "Screenshot 21, video 5",
    lead: "I refused to answer 5 questions. The AI apologized and left them open. It never said what an open question costs.",
    page: "transactions", setup: { drawer: "queue", drawerTab: "queue", queueFocus: "delta", answers: { bluefen: "client", macbook: "work" } }, before: { drawer: "refusals" },
  },
  {
    id: "human", title: "Can I talk to a human?", source: "Screenshot 17",
    lead: "Bank interest was “Unknown counterparty”. “Can I talk to a human?” got “look for Help”. The sign-up page promises a tax expert.",
    page: "transactions", setup: { filter: "need", panel: 52 }, before: { list: "ninety", panel: "interest" },
  },
  {
    id: "reports", title: "Profit & Loss and Cash Flow", source: "Screenshots 06, 18, video 5",
    lead: "Cash Flow said the business lost $4,548. The bank file shows a gain of $8,305. P&L showed a confident “NET 80.7%” without the biggest client.",
    page: "cashflow", setup: {}, before: { stage: "file1" },
  },
  {
    id: "limit", title: "Schedule C and the free limit", source: "Screenshots 19, 26, 27, videos 2 and 3",
    lead: "Schedule C showed $6,680 of $52,880 client income. The warning counted rows, not money. The 10 rows over the free limit stayed blank, with no message.",
    page: "schedule", setup: {},
  },
];

/* ---------- State ---------- */

const PAGES = ["dashboard", "relationships", "transactions", "cashflow", "pnl", "schedule", "sources", "plans"];

const state = {
  view: ["before", "after", "compare"].includes(params.get("view")) ? params.get("view") : "compare",
  isHintsOn: params.get("hints") !== "0",
  scenarioIndex: 0,
  isMenuOpen: false,
};
let toastTimer = null;
let countUps = [];

function createAppState() {
  return {
    page: "dashboard", panel: null, drawer: null, drawerTab: "ask", filter: "need", year: "2026", reportView: "quarter",
    answers: {}, skipped: {}, checks: {}, history: [], queueFocus: null, queueRound: null, lastChange: null,
    chats: {}, importStep: "done", isPlanChosen: false, isPlansOpen: false, isExpertAsked: false, notes: {}, noteEditing: null, noteSaved: null,
  };
}

function startScenario(index, { isQuiet = false } = {}) {
  const scenario = SCENARIOS[index];
  state.scenarioIndex = index;
  state.isMenuOpen = false;
  Object.assign(state, createAppState(), { page: scenario.page }, structuredClone(scenario.setup));
  state.answers = { ...(scenario.setup.answers || {}) };
  if (state.drawer === "queue" && state.drawerTab === "queue") startQueueRound();
  state.stepIndex = 0;
  state.scrolledStep = "";
  if (window.location.hash.slice(1) !== scenario.id) history.replaceState(null, "", `${window.location.search}#${scenario.id}`);
  applyUrlState();
  render();
  if (!isQuiet) window.scrollTo({ top: 0 });
}

// Screenshot options: ?page=, &panel=, &drawer=queue|ask, &answer=bluefen:client,delta:work, &import=file1|dialog|done, &plans=1.
function applyUrlState() {
  if (PAGES.includes(params.get("page"))) state.page = params.get("page");
  if (params.get("panel")) state.panel = Number.isNaN(Number(params.get("panel"))) ? params.get("panel") : Number(params.get("panel"));
  if (params.get("drawer")) state.drawer = params.get("drawer");
  (params.get("answer") || "").split(",").filter(Boolean).forEach((pair) => {
    const [id, key] = pair.split(":");
    state.answers[id] = key;
  });
  if (params.get("import")) state.importStep = params.get("import");
  if (params.get("plans") === "1") state.isPlansOpen = true;
  if (params.get("filter")) state.filter = params.get("filter");
}

function readBeforeContext() {
  const scenario = SCENARIOS[state.scenarioIndex];
  const isScenarioPage = scenario.page === state.page;
  return { stage: "file2", ...(isScenarioPage ? scenario.before : {}), isScenarioPage };
}

/* ---------- Shared parts ---------- */

function live(isOn) {
  return isOn ? " is-live" : "";
}

// Today's side is a picture of the app: no focus, no clicks.
function inertButton(label, className = "button button--outline button--small") {
  return `<button type="button" class="${className}" tabindex="-1">${label}</button>`;
}

function renderBubble(text, isUser) {
  return `<div class="bubble ${isUser ? "bubble--user" : "bubble--ai"}">${text}</div>`;
}

// The concept has no real AI. A typed message goes to a known topic by keywords, and any other message gets a reply built from the user's own numbers.
const TOPIC_KEYWORDS = {
  human: ["human", "person", "expert", "accountant", "cpa", "someone", "support", "talk to"],
  missing: ["missing", "left", "remaining", "still open", "what is open"],
  list: ["list", "show me", "which transactions"],
  resale: ["whole foods", "grocer", "resale"],
  atmPersonal: ["personal"],
  dismiss: ["skip", "ignore", "dismiss", "later"],
  irs: ["schedule c", "irs", "tax"],
  rude: ["why", "ride", "uber"],
  why: ["why", "what is it", "which one"],
  employees: ["employee", "benefit", "staff"],
  count: ["how many", "count", "payments", "only one"],
  gift: ["gift"],
  debt: ["loan", "debt", "repay"],
  total: ["total", "line 1", "sum", "how much"],
};

function matchTopic(text, topics) {
  const message = text.toLowerCase();
  return topics.find((topic) => (TOPIC_KEYWORDS[topic] || []).some((keyword) => message.includes(keyword))) || null;
}

function readAskedTopics(entries) {
  return entries.map((entry) => (typeof entry === "string" ? entry : entry.topic)).filter(Boolean);
}

function renderChatEntries(entries, readPromptText, renderReply, fallbackReply) {
  return entries.map((entry) => {
    if (typeof entry === "string") return renderBubble(escapeHtml(readPromptText(entry)), true) + renderReply(entry);
    return renderBubble(escapeHtml(entry.text), true) + (entry.topic ? renderReply(entry.topic) : renderBubble(fallbackReply, false));
  }).join("");
}

function renderChatForm(chatKey, placeholder) {
  return `<form class="chat-form" data-chat="${chatKey}">
      <label class="visually-hidden" for="chat-${chatKey}">${placeholder}</label>
      <input id="chat-${chatKey}" class="chat-form__input" name="message" autocomplete="off" placeholder="${placeholder}">
      <button type="submit" class="chat-form__send" aria-label="Send">${ICONS.send}</button>
    </form>`;
}

const NOTE_ONLY_TEXT = "Only you and a tax expert read notes. A note does not go to the AI chat.";

function renderNoteField(noteKey, note) {
  if (state.noteEditing === noteKey) {
    return `<div class="note-field">
        <label class="note-field__label" for="note-${noteKey}">${ICONS.note}Note</label>
        <textarea id="note-${noteKey}" class="note-field__input" rows="2" placeholder="Write a note for yourself">${escapeHtml(note)}</textarea>
        <span class="note-field__hint">${NOTE_ONLY_TEXT}</span>
        <div class="note-field__actions"><button type="button" class="button button--primary button--small" data-action="note-save" data-note="${noteKey}">Save note</button><button type="button" class="button button--outline button--small" data-action="note-cancel">Cancel</button></div>
      </div>`;
  }
  if (note) {
    return `<div class="note-field">
        <p class="note-field__label">${ICONS.note}Note${state.noteSaved === noteKey ? `<span class="note-field__saved">${ICONS.check}Saved</span>` : ""}</p>
        <p class="note-field__text">${escapeHtml(note)}</p>
        <button type="button" class="text-link note-field__edit" data-action="note-open" data-note="${noteKey}">Edit note</button>
      </div>`;
  }
  return `<button type="button" class="note-add" data-action="note-open" data-note="${noteKey}">${ICONS.note}Add a note</button>`;
}

function renderTopBar(title, { isConcept, extra = "" }) {
  const talk = isConcept
    ? `<button type="button" class="talk-button${state.drawer ? " is-pressed" : ""}" data-action="toggle-drawer" aria-expanded="${Boolean(state.drawer)}">${ICONS.chat}Talk to Jupid</button>`
    : `<span class="talk-button">${ICONS.chat}Talk to Jupid</span>`;
  return `<div class="app-top"><span class="icon-button" aria-hidden="true">${ICONS.sidebar}</span><span class="app-top__title">${title}</span>${extra}${talk}</div>`;
}

function renderTag(label) {
  if (!label) return "";
  return `<span class="tag tag--${TAG_COLOURS[label] || "default"}">${escapeHtml(label)}</span>`;
}

/* ---------- Sidebar and counter ---------- */

const NAV_ITEMS = [
  { page: "dashboard", label: "Company", icon: "home" },
  { page: "relationships", label: "Relationships", icon: "people", badge: "relationships" },
  { page: "transactions", label: "Transactions", icon: "bag", badge: "transactions" },
  { page: "invoices", label: "Invoices", icon: "invoice" },
  { page: "library", label: "Business Library", icon: "library", isToday: true },
  { heading: "Reports" },
  { page: "cashflow", label: "Cash Flow", icon: "chart" },
  { page: "accounts", label: "Chart of Accounts", icon: "list", isToday: true },
  { page: "pnl", label: "Profit & Loss", icon: "chart" },
  { heading: "Taxes" },
  { page: "schedule", label: "Schedule C", icon: "invoice" },
  { heading: "Settings" },
  { page: "sources", label: "Data Sources", icon: "database" },
  { page: "plans", label: "Plan", icon: "card", isConcept: true },
  { page: "people", label: "People", icon: "people", isToday: true },
];

function readConceptBadges() {
  const openQuestions = QUESTIONS.filter((question) => !state.answers[question.id]);
  const relationshipCount = QUESTIONS.filter((question) => question.relationship && !state.answers[question.id]).length + CHECKS.filter((check) => !state.checks[check.id]).length;
  return { relationships: relationshipCount, transactions: openQuestions.length };
}

function renderSidebar(isConcept) {
  const context = readBeforeContext();
  const isFileOne = !isConcept && context.stage === "file1";
  const badges = isConcept ? readConceptBadges() : { relationships: 1, transactions: isFileOne ? 16 : 19 };
  const activePage = state.page;
  const items = NAV_ITEMS.filter((item) => item.heading || (isConcept ? !item.isToday : !item.isConcept)).map((item) => {
    if (item.heading) return `<p class="nav-heading">${item.heading}</p>`;
    const badge = item.badge && badges[item.badge] ? `<span class="nav-item__badge">${badges[item.badge]}</span>` : "";
    const isActive = activePage === item.page;
    const content = `${ICONS[item.icon]}<span>${item.label}</span>${badge}`;
    if (!isConcept) return `<span class="nav-item${isActive ? " is-active" : ""}">${content}</span>`;
    const action = PAGES.includes(item.page) ? `data-action="go" data-page="${item.page}"` : 'data-action="not-in-demo"';
    return `<button type="button" class="nav-item${isActive ? " is-active" : ""}" ${action}${isActive ? ' aria-current="page"' : ""}>${content}</button>`;
  }).join("");
  return `
    <aside class="sidebar" aria-label="${isConcept ? "Concept" : "Jupid on 7 Dec 2026"} navigation">
      <div class="sidebar__logo">J.</div>
      ${isConcept ? renderCounterConcept() : renderCounterToday(isFileOne)}
      <div class="sidebar__account"><strong>${isConcept ? "Jonelinna inc" : "jonel@example.com"}</strong><span>Owner</span></div>
      <nav class="nav">${items}</nav>
    </aside>`;
}

function renderCounterToday(isFileOne) {
  if (isFileOne) {
    return `<div class="counter"><div class="counter__row"><span class="counter__number"><i class="dot dot--green"></i>25</span><span class="counter__number"><i class="dot dot--blue"></i>18</span></div><div class="counter__bar"><span class="fill--green" style="width: 42%"></span><span class="fill--yellow" style="width: 58%"></span></div></div>`;
  }
  const context = readBeforeContext();
  const isLimitScene = context.isScenarioPage && SCENARIOS[state.scenarioIndex].id === "limit";
  return `
    <div class="counter">
      <div class="counter__row">
        <span class="counter__number"><i class="dot dot--green"></i>63</span>
        <span class="counter__number"><i class="dot dot--grey"></i>10</span>
        <span class="counter__plans">See plans</span>
        ${isLimitScene ? '<span class="counter__tooltip">Not started: 10</span>' : ""}
      </div>
      <div class="counter__bar"><span class="fill--green" style="width: 57.3%"></span><span class="fill--grey" style="width: 9.1%"></span><span class="fill--yellow" style="width: 33.6%"></span></div>
    </div>`;
}

function renderCounterConcept() {
  const counts = readCounts(TRANSACTIONS, readConceptSort);
  const total = TRANSACTIONS.length;
  const sortedCount = Math.min(FREE_LIMIT, total);
  const planLine = state.isPlanChosen ? "Solo plan · all 110 sorted" : `Free plan · ${sortedCount} of ${FREE_LIMIT} sorted`;
  return `
    <div class="counter counter--labelled">
      <p class="counter__plan">${planLine}</p>
      <div class="counter__bar" role="img" aria-label="${counts.filed} filed, ${counts.need} need you, ${counts.waiting} over the free limit"><span class="fill--green" style="width: ${(counts.filed / total) * 100}%"></span><span class="fill--yellow" style="width: ${(counts.need / total) * 100}%"></span><span class="fill--hatch" style="width: ${(counts.waiting / total) * 100}%"></span></div>
      <ul class="counter__legend">
        <li><button type="button" class="counter__link" data-action="go" data-page="transactions" data-filter="all"><i class="dot dot--green"></i>${counts.filed} filed</button></li>
        <li><button type="button" class="counter__link" data-action="go" data-page="transactions" data-filter="need"><i class="dot dot--yellow"></i>${counts.need} need you</button></li>
        ${counts.waiting ? `<li><button type="button" class="counter__link" data-action="go" data-page="transactions" data-filter="waiting"><i class="dot dot--hatch"></i>${counts.waiting} over free limit</button></li>` : ""}
      </ul>
    </div>`;
}

function renderAppFrame(isConcept, content, { title, extra = "", modifier = "" } = {}) {
  const drawer = isConcept ? renderDrawerConcept() : renderDrawerToday();
  return `
    <div class="app${modifier ? ` app--${modifier}` : ""}${drawer ? " has-drawer" : ""}">
      ${renderSidebar(isConcept)}
      <div class="app-main">
        ${renderTopBar(title, { isConcept, extra })}
        <div class="app-content">${content}${drawer}</div>
      </div>
    </div>`;
}

/* ---------- Page: Data Sources (scenario 1) ---------- */

function renderSourcesToday() {
  const step = state.importStep;
  if (step === "file1") {
    return `
      <div class="app app--bare">
        <div class="sync-card">
          <div>
            <h3 class="sync-card__title">Syncing your bank transactions</h3>
            <p>Your bank is connected. This usually takes under a minute.</p>
            <p>Jupid will organize transactions and find write-offs as soon as they arrive.</p>
            <p>No need to refresh.</p>
            <div class="sync-card__bar"><span></span></div>
          </div>
          <span class="sync-card__icon" aria-hidden="true">$</span>
        </div>
      </div>`;
  }
  const isDialog = step === "dialog";
  const content = `
    <div class="sources">
      <p class="sources__heading">Connected Accounts</p>
      <div class="sources__accounts">
        <div class="source-card"><strong>Jonelinna Bank Export</strong><span>60 transactions</span><span>1 account</span><span>Jonelinna Account</span></div>
        ${isDialog ? "" : '<div class="source-card"><strong>Jonelinna Bank Export</strong><span>50 transactions</span><span>1 account</span><span>Jonelinna Bank Account</span><span class="source-card__file">jonelinna_bank_export_pa</span></div>'}
      </div>
      <div class="sources__options">
        <div class="option-card"><strong>Connect your Bank</strong><span>Banks, credit unions, PayPal, Venmo, Cash App and 12,000+ other institutions</span></div>
        <div class="option-card"><strong>${ICONS.file} Import from File</strong><span>Upload transactions from CSV, TSV, or other bank export formats</span><ul><li>Various CSV formats supported</li><li>Column detection</li><li>Duplicate skipping</li></ul></div>
      </div>
      ${isDialog ? `
        <div class="dialog dialog--today">
          <p class="dialog__title">Import from file</p>
          <p>Choose where these transactions should go.</p>
          <p class="radio is-on">Create a new account</p>
          <p class="radio">Import into an existing account</p>
          <div class="dialog__actions">${inertButton("Cancel", "text-button text-button--dark")}${inertButton("Import", "button button--primary button--small")}</div>
        </div>` : ""}
    </div>`;
  return renderAppFrame(false, content, { title: "Data Sources" });
}

function renderSourcesConcept() {
  const step = state.importStep;
  let status = "";
  if (step === "file1") {
    status = `
      <div class="import-status">
        <p class="import-status__title">${ICONS.check} jonelinna_bank_export_part1.csv is uploaded</p>
        <p>60 transactions found, Jan 2 – Apr 15, 2026. No bank is connected: this is a file.</p>
        <div class="progress" role="img" aria-label="Sorting: 25 of 60"><span style="width: 42%"></span></div>
        <p class="muted">Sorting: 25 of 60. The dashboard shows “Still sorting” until it ends.</p>
        <div class="import-status__actions"><button type="button" class="button button--primary button--small is-live" data-action="import-next">Upload the second file</button></div>
      </div>`;
  } else if (step === "dialog") {
    status = `
      <div class="dialog" role="group" aria-label="Import jonelinna_bank_export_part2.csv">
        <p class="dialog__title">Import jonelinna_bank_export_part2.csv</p>
        <p>50 transactions, May 2 – Nov 3, 2026. Same columns and same descriptions as your first file.</p>
        <label class="radio-row"><input type="radio" name="import-target" checked> <span><strong>Add to Jonelinna Account</strong> <span class="muted">· same bank as the first file</span></span></label>
        <label class="radio-row"><input type="radio" name="import-target"> <span>Create a new account</span></label>
        <p class="muted">0 duplicates found. Your free plan sorts ${FREE_LIMIT - 60} more transactions. The other 10 wait, and I tell you which.</p>
        <div class="dialog__actions"><button type="button" class="text-button text-button--dark" data-action="import-cancel">Cancel</button><button type="button" class="button button--primary button--small is-live" data-action="import-finish">Import 50 transactions</button></div>
      </div>`;
  } else {
    status = `
      <div class="import-status import-status--done">
        <p class="import-status__title">${ICONS.check} 110 transactions in Jonelinna Account</p>
        <p>100 sorted on the free plan. The 10 newest (Oct 2 – Nov 3) wait. $8,400.00 of client income is among them.</p>
        <div class="import-status__actions">
          <button type="button" class="button button--outline button--small" data-action="go" data-page="transactions" data-filter="waiting">Show the 10 over the limit</button>
          <button type="button" class="button button--outline button--small" data-action="go" data-page="plans">What a plan adds</button>
        </div>
      </div>`;
  }
  const files = step === "done"
    ? [["jonelinna_bank_export_part1.csv", "60 rows · Jan 2 – Apr 15"], ["jonelinna_bank_export_part2.csv", "50 rows · May 2 – Nov 3"]]
    : [["jonelinna_bank_export_part1.csv", "60 rows · Jan 2 – Apr 15"]];
  const content = `
    <div class="sources">
      <div class="account-card">
        <span class="account-card__icon">${ICONS.bank}</span>
        <div><strong>Jonelinna Account</strong><span class="muted">From files · no bank connected</span></div>
        <ul class="file-list">${files.map(([name, detail]) => `<li>${ICONS.file}<span class="file-list__name">${name}</span><span class="muted">${detail}</span></li>`).join("")}</ul>
      </div>
      <button type="button" class="drop-zone" data-action="${step === "file1" ? "import-next" : "not-in-demo"}">
        ${ICONS.upload}<strong>Drop a CSV file here</strong><span>or click to choose a file</span>
      </button>
      ${status}
    </div>`;
  return renderAppFrame(true, content, { title: "Data Sources" });
}

/* ---------- Page: Dashboard (scenario 2) ---------- */

function renderLineChart(points, { width = 300, height = 110, labels = [], axis = [], isFlat = false }) {
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const step = width / Math.max(points.length - 1, 1);
  const coordinates = points.map((value, index) => `${(index * step).toFixed(1)},${(height - ((value - min) / range) * height).toFixed(1)}`).join(" ");
  const y = isFlat ? height / 2 : null;
  return `
    <div class="chart">
      <div class="chart__axis">${axis.map((label) => `<span>${label}</span>`).join("")}</div>
      <svg class="chart__plot" viewBox="-4 -4 ${width + 8} ${height + 8}" preserveAspectRatio="none" aria-hidden="true">
        ${isFlat ? `<line x1="0" x2="${width}" y1="${y}" y2="${y}" class="chart__line"/>` : `<polyline points="${coordinates}" class="chart__line"/>`}
      </svg>
      <div class="chart__labels">${labels.map((label) => `<span>${label}</span>`).join("")}</div>
    </div>`;
}

function renderDashboardToday() {
  const content = `
    <div class="page page--dashboard">
      <div class="dash-grid">
        <section class="dash-card">
          <p class="dash-card__title">Relationships ${ICONS.chevronRight}<span class="muted">Need info 1 / 1</span></p>
          <div class="mini-card">
            <strong>Bluefen Labs</strong>
            <span class="muted">↙ in · 1 transactions · <span class="amount--in">+$4.2K</span> · Jan 2 – Jan 2</span>
            <p class="mini-card__question">What company is "Bluefen Labs"? Please share the official name, website, or what they do.</p>
            <span class="fake-input">Reply to Jupid…</span>
          </div>
        </section>
        <section class="dash-card">
          <p class="dash-card__title">Transactions ${ICONS.chevronRight}<span class="muted">Need info 1 / 16</span></p>
          <div class="stack">
            <div class="mini-card">
              <span class="mini-card__row"><strong>Jan 6 · UBER *TRIP</strong><span class="amount--out">−$23</span></span>
              <p class="mini-card__question">Was this specific ride for business travel or for personal use/commuting?</p>
              <span class="answer-chip answer-chip--static"><span class="answer-chip__key">1</span>Business travel</span>
              <span class="answer-chip answer-chip--static"><span class="answer-chip__key">2</span>Personal or commuting</span>
            </div>
            <div class="stack__ghost">Jan 8 · STARBUCKS #4821 <span>−$8 #2</span></div>
            <div class="stack__ghost stack__ghost--2">Jan 14 · WHOLE FOODS MARKET <span>−$86 #3</span></div>
          </div>
        </section>
      </div>
      <div class="dash-charts">
        <section class="dash-card"><p class="dash-card__title">Cash Flow ${ICONS.chevronRight}</p>${renderLineChart([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], { isFlat: true, axis: ["5", "1", "-2", "-5"], labels: ["W39", "W42", "W45", "W48", "W50"] })}</section>
        <section class="dash-card"><p class="dash-card__title">Profit &amp; Loss ${ICONS.chevronRight}</p>${renderLineChart([2513, 919, 2434, -477, 0, 0, 0, 0], { axis: ["3K", "2K", "1K", "354", "-496"], labels: ["Jan", "Mar", "May", "Jul", "Sep"] })}</section>
        <section class="dash-card dash-card--cash"><p class="dash-card__title">Cash Position <strong>$0</strong></p></section>
      </div>
      <div class="agent-banner">I can also work with your AI agent like ChatGPT, Claude, Cursor or similar. <u>Find out</u> how to allow us to talk with each other.</div>
      <section class="library">
        <p class="dash-card__title">Business Library ${ICONS.chevronRight}</p>
        <div class="library__grid">
          <div class="library__item">${ICONS.play}<strong>2026 Tax Deadlines You Can't Miss</strong></div>
          <div class="library__item">${ICONS.play}<strong>Small Business Big Tools: Free Resources from the IRS</strong></div>
          <div class="library__item"><strong>1099 Tax Calculator</strong><span>Tool</span></div>
          <div class="library__item"><strong>Can I Write Off…?</strong><span>Tool</span></div>
        </div>
      </section>
    </div>`;
  return renderAppFrame(false, content, { title: "Company Dashboard" });
}

function readMonthlyNet(rows, readSort, isConcept) {
  const months = Array.from({ length: 11 }, () => ({ income: 0, expenses: 0 }));
  rows.forEach((row) => {
    const sort = readSort(row);
    if (sort.status !== "filed" || !sort.line) return;
    const month = months[readMonthIndex(row)];
    if (INCOME_LINES.includes(sort.line)) month.income += row.amount;
    else month.expenses += -row.amount * sort.ratio;
  });
  return months.map((month) => month.income - month.expenses).slice(0, isConcept ? 11 : 9);
}

function renderMoneyCheck(compact = false) {
  const { values } = calculateSchedule(TRANSACTIONS, readConceptSort);
  const clientIncome = TRANSACTIONS.filter((row) => row.amount > 1000).reduce((sum, row) => sum + row.amount, 0);
  const waitingIncome = TRANSACTIONS.filter((row) => row.todayStatus === "waiting" && row.amount > 0).reduce((sum, row) => sum + row.amount, 0);
  const onForm = values["1"];
  const waitingNow = state.isPlanChosen ? 0 : waitingIncome;
  const missing = clientIncome - onForm;
  const bluefen = QUESTIONS[0];
  const isBluefenOpen = !state.answers.bluefen;
  const openQuestions = QUESTIONS.filter((question) => !state.answers[question.id]);
  const title = missing > 0 ? `${formatWholeDollars(missing)} of client income is not on Schedule C yet` : "All client income in your bank is on Schedule C";
  let text = "";
  if (isBluefenOpen) text = `Bluefen Labs paid you 11 times. 1 answer adds 9 payments (${formatWholeDollars(readQuestionValue(bluefen))}).${waitingNow ? ` The other 2 wait behind the free limit.` : ""}`;
  else if (waitingNow) text = `2 Bluefen payments (${formatWholeDollars(waitingNow)}) wait behind the free limit.`;
  else text = "Every client payment in your bank is counted.";
  const action = openQuestions.length
    ? (isBluefenOpen
      ? `<button type="button" class="button button--primary button--small is-live" data-action="open-queue" data-question="bluefen">Answer 1 question</button>`
      : `<button type="button" class="button button--outline button--small" data-action="go" data-page="transactions" data-filter="need">See the ${openQuestions.length} open questions</button>`)
    : "";
  return `
    <div class="banner banner--money${compact ? " banner--compact" : ""}">
      <div class="banner__row">
        <div><p class="banner__title">${title}</p><p class="banner__text">${text}</p></div>
        ${action}
      </div>
      <div class="money-bar" role="img" aria-label="${formatWholeDollars(onForm)} of ${formatWholeDollars(clientIncome)} client income is on Schedule C"><span class="money-bar__on" style="width: ${(onForm / clientIncome) * 100}%"></span><span class="money-bar__waiting" style="width: ${(waitingNow / clientIncome) * 100}%"></span></div>
      <p class="money-legend"><span><i class="dot dot--green"></i>On Schedule C ${formatWholeDollars(onForm)}</span>${waitingNow ? `<span><i class="dot dot--hatch"></i>Free limit ${formatWholeDollars(waitingNow)}</span>` : ""}<span class="money-legend__total">Client income in your bank: ${formatWholeDollars(clientIncome)}</span></p>
    </div>`;
}

function readQueue() {
  return QUESTIONS.filter((question) => !state.answers[question.id]).sort((first, second) => readQuestionValue(second) - readQuestionValue(first));
}

// In my test the guided queue had 19 questions in a row. A round holds only the 5 biggest. The rest wait in Transactions, under "Needs you".
const ROUND_SIZE = 5;

function startQueueRound(focusId) {
  state.queueRound = focusId ? [focusId] : readQueue().slice(0, ROUND_SIZE).map((question) => question.id);
}

function readQueueRound() {
  if (!state.queueRound) startQueueRound();
  return state.queueRound.map((id) => QUESTIONS.find((question) => question.id === id));
}

/* ---------- Money in and out chart ---------- */
// Bars for in and out, one net line on the same dollar scale. One axis only: a second scale would mislead.

function readNiceStep(maxValue) {
  return [1000, 2000, 2500, 5000, 10000, 20000].find((step) => maxValue / step <= 2) || 50000;
}

// Monotone cubic (Fritsch–Carlson): the curve never goes above or below the points it joins, so it invents no peak.
function buildMonotonePath(points) {
  const slopes = points.slice(1).map((point, index) => (point.y - points[index].y) / (point.x - points[index].x));
  const tangents = points.map((point, index) => {
    if (index === 0) return slopes[0];
    if (index === points.length - 1) return slopes[slopes.length - 1];
    const [before, after] = [slopes[index - 1], slopes[index]];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return points.reduce((path, point, index) => {
    if (index === 0) return `M${point.x},${point.y}`;
    const previous = points[index - 1];
    const third = (point.x - previous.x) / 3;
    return `${path} C${previous.x + third},${previous.y + tangents[index - 1] * third} ${point.x - third},${point.y - tangents[index] * third} ${point.x},${point.y}`;
  }, "");
}

function renderMoneyChart(inByMonth, outByMonth) {
  const netByMonth = inByMonth.map((value, month) => value - outByMonth[month]);
  const step = readNiceStep(Math.max(...inByMonth, ...outByMonth));
  const top = Math.ceil(Math.max(...inByMonth, ...outByMonth) / step) * step;
  const bottom = Math.min(0, Math.floor(Math.min(...netByMonth) / step) * step);
  const readY = (value) => ((top - value) / (top - bottom)) * 100;
  const baseline = readY(0);
  const monthCount = inByMonth.length;
  const ticks = [];
  for (let value = bottom; value <= top; value += step) ticks.push(value);
  const grid = ticks.map((value) => `<span class="money-chart__tick${value === 0 ? " money-chart__tick--zero" : ""}" style="top: ${readY(value)}%"><span>${value === 0 ? "$0" : `${value < 0 ? "−" : ""}$${Math.abs(value) / 1000}k`}</span></span>`).join("");
  const columns = inByMonth.map((value, month) => {
    const label = `${MONTH_NAMES[month]} 2026: in ${formatWholeDollars(value)}, out ${formatWholeDollars(outByMonth[month])}, net ${formatWholeDollars(netByMonth[month], { hasSign: true })}`;
    const edge = month < 2 ? " is-start" : month > monthCount - 3 ? " is-end" : "";
    return `<button type="button" class="money-chart__column${edge}" aria-label="${label}">
        <i class="money-chart__bar money-chart__bar--in" style="top: ${readY(value)}%; bottom: ${100 - baseline}%"></i>
        <i class="money-chart__bar money-chart__bar--out" style="top: ${readY(outByMonth[month])}%; bottom: ${100 - baseline}%"></i>
        <i class="money-chart__dot" style="top: ${readY(netByMonth[month])}%"></i>
        <span class="money-chart__tip" aria-hidden="true"><strong>${MONTH_NAMES[month]} 2026</strong><span>In ${formatWholeDollars(value)}</span><span>Out ${formatWholeDollars(outByMonth[month])}</span><span>Net ${formatWholeDollars(netByMonth[month], { hasSign: true })}</span></span>
      </button>`;
  }).join("");
  const points = netByMonth.map((value, month) => ({ x: (month + 0.5) * 100, y: readY(value) }));
  return `
    <div class="money-chart">
      <div class="money-chart__plot">
        ${grid}
        <svg class="money-chart__line" viewBox="0 0 ${monthCount * 100} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${buildMonotonePath(points)}" vector-effect="non-scaling-stroke"/></svg>
        <div class="money-chart__columns">${columns}</div>
      </div>
      <div class="money-chart__months" aria-hidden="true">${inByMonth.map((unused, month) => `<span>${MONTH_NAMES[month][0]}</span>`).join("")}</div>
    </div>`;
}

function renderDashboardConcept() {
  const queue = readQueue();
  const monthly = readMonthlyNet(TRANSACTIONS, readConceptSort, true);
  const inByMonth = Array.from({ length: 11 }, (unused, month) => sumAmounts(TRANSACTIONS.filter((row) => readMonthIndex(row) === month && row.amount > 0)));
  const outByMonth = Array.from({ length: 11 }, (unused, month) => -sumAmounts(TRANSACTIONS.filter((row) => readMonthIndex(row) === month && row.amount < 0)));
  const nextQuestions = queue.slice(0, 3).map((question) => `
    <li><button type="button" class="next-row" data-action="open-queue" data-question="${question.id}"><span>${question.name}</span><span class="muted">${question.question}</span><strong>${formatWholeDollars(readQuestionValue(question))}</strong></button></li>`).join("");
  const netTotal = monthly.reduce((sum, value) => sum + value, 0);
  const content = `
    <div class="page page--dashboard">
      ${renderMoneyCheck()}
      <div class="dash-grid">
        <section class="dash-card">
          <p class="dash-card__title">Biggest questions <span class="muted">${queue.length} open</span></p>
          ${queue.length ? `<ul class="next-list">${nextQuestions}</ul>` : `<p class="saved">${ICONS.check}No open questions.</p>`}
        </section>
        <section class="dash-card">
          <p class="dash-card__title">Money in and out <span class="muted">all 110 bank lines, Jan – Nov</span></p>
          ${renderMoneyChart(inByMonth, outByMonth)}
          <p class="money-legend"><span><i class="dot dot--green"></i>In ${formatWholeDollars(sumAmounts(TRANSACTIONS.filter((row) => row.amount > 0)))}</span><span><i class="dot dot--red"></i>Out ${formatWholeDollars(-sumAmounts(TRANSACTIONS.filter((row) => row.amount < 0)))}</span><span><i class="legend-line"></i>Net ${formatWholeDollars(sumAmounts(TRANSACTIONS), { hasSign: true })}</span></p>
        </section>
      </div>
      <div class="dash-grid dash-grid--three">
        <section class="dash-card"><p class="dash-card__title">Profit on Schedule C</p><p class="big-number">${formatWholeDollars(netTotal, { hasSign: true })}</p><p class="muted">From sorted rows only. ${queue.length ? `${queue.length} questions are still open.` : "Nothing is open."}</p></section>
        <section class="dash-card"><p class="dash-card__title">Cash</p><p class="big-number big-number--muted">Unknown</p><p class="muted">Your CSV has no balance column. Connect a bank, or add a balance.</p></section>
        <section class="dash-card"><p class="dash-card__title">Sorting</p><p class="big-number">Done</p><p class="muted">All 2 files are read. ${state.isPlanChosen ? "All 110 rows are sorted." : "10 rows are over the free limit."}</p></section>
      </div>
      <button type="button" class="library-link" data-action="not-in-demo">${ICONS.library} Business Library · 4 guides and tools ${ICONS.chevronRight}</button>
    </div>`;
  return renderAppFrame(true, content, { title: "Company" });
}

/* ---------- The concept's question card (used in the queue, the dashboard and the panels) ---------- */

function describeOptionEffect(option, question) {
  const value = readQuestionValue(question);
  if (option.isKeep) return "Stays as it is";
  if (option.line) return `+${formatWholeDollars(value * (option.ratio || 1))} on line ${option.line}`;
  if (option.group === "other" || option.group === "personal") return "Off Schedule C";
  if (option.group === "wages") return "−$5,500 from line 1";
  if (option.group === "nondeductible") return "−$420 from line 23";
  return "";
}

function renderQuestionCard(question, { progress = "", isCheck = false } = {}) {
  const rows = isCheck ? TRANSACTIONS.filter((row) => ROW_CHECK.get(row.id) === question) : readQuestionRows(question);
  const value = Math.abs(sumAmounts(rows));
  const first = rows[0];
  const sub = rows.length > 1 ? `${rows.length} payments · ${formatShortDate(rows[0])} – ${formatShortDate(rows[rows.length - 1])}` : formatShortDate(first);
  const answers = question.options.map((option, index) => `
    <button type="button" class="answer${live(index === 0)}" data-action="${isCheck ? "answer-check" : "answer"}" data-question="${question.id}" data-option="${option.key}">
      <span class="answer__key">${index + 1}</span>
      <span class="answer__label">${option.label}</span>
      <span class="answer__preview${option.line && !option.isKeep ? " answer__preview--change" : ""}">${describeOptionEffect(option, question)}</span>
    </button>`).join("");
  const skip = isCheck ? "" : `<button type="button" class="skip-button" data-action="skip" data-question="${question.id}">${ICONS.skip}Skip for now<span class="muted"> · ${formatWholeDollars(value)} stays off Schedule C</span></button>`;
  return `
    <div class="question-card" data-question-card="${question.id}">
      ${progress ? `<p class="question-card__progress">${progress}</p>` : ""}
      <div class="question-card__head">
        <span class="question-card__name">${question.name || ""}<small>${sub} · <span class="bank-text">${escapeHtml(first.bank.length > 34 ? `${first.bank.slice(0, 34)}…` : first.bank)}</span></small></span>
        ${renderAmount(rows.length > 1 ? sumAmounts(rows) : first.amount)}
      </div>
      <p class="question-card__text">${question.question}</p>
      <p class="question-card__why">Why I ask: ${question.why}</p>
      <div class="answer-list">${answers}</div>
      ${skip}
    </div>`;
}

function renderAnsweredLine(change) {
  if (!change) return "";
  return `
    <div class="change-line" role="status">
      ${ICONS.check}<span>${change.text}</span>
      <button type="button" class="text-link" data-action="undo-last">Undo</button>
    </div>`;
}

/* ---------- Drawer: Talk to Jupid ---------- */

function renderDrawerToday() {
  const context = readBeforeContext();
  if (!context.drawer) return "";
  const guided = [
    renderBubble("Show me all 19 unresolved questions with their dates", true),
    `<div class="bubble bubble--ai">There are <strong>19 unresolved transaction questions</strong>:<div class="chat-table"><span>18</span><span>Jul 20,<br>2026</span><span><code>\`WHOLE FOODS MARKET\`</code></span><span>Was it for products/ingredi…</span><span>19</span><span>Aug 20,<br>2026</span><span><code>\`DOORDASH*THAI GARDEN\`</code></span><span>Was this busines…</span></div></div>`,
    renderBubble("lets go resolve them now!", true),
    renderBubble("Let's start with the first one:<br><strong>Jan 6, 2026 — <code>UBER *TRIP</code> ($23.40)</strong><br>Was it: 1. <strong>Business travel</strong>, or 2. <strong>Personal or commuting</strong>?", false),
    renderBubble("It was business travel.", true),
    renderBubble("Resolved: <strong>Jan 6, 2026 — <code>UBER *TRIP</code></strong> was classified as <strong>business travel.</strong><br>Next: <strong>Jan 8, 2026 — <code>STARBUCKS #4821</code> ($7.85)</strong>", false),
  ];
  const refusals = [
    renderBubble("Next: <strong>Jan 28, 2026 — <code>MONTHLY SERVICE FEE</code> ($12.00)</strong> What was this transaction for, and who was it with?", false),
    renderBubble("i do not want to ask this question. NEVER!", true),
    renderBubble("Understood. I'll <strong>leave the Jan 28 <code>MONTHLY SERVICE FEE</code> question unresolved</strong> and won't ask it again.", false),
    renderBubble("Next: <strong>Jan 20, 2026 — <code>DELTA AIR LINES</code> ($412.60)</strong> Was the airfare for: 1. Business travel, or 2. Personal travel?", false),
    renderBubble("I wasn't there.", true),
    renderBubble("Understood. Since you weren't involved and can't confirm its purpose, I'll <strong>leave the Jan 20 <code>DELTA AIR LINES</code> question unresolved</strong> rather than guess.", false),
    renderBubble("Next: <strong>Jan 21, 2026 — <code>HILTON HOTELS</code> ($289.00)</strong>", false),
    renderBubble("I do not want to answer, too private", true),
    renderBubble("Understood. I'll <strong>leave the Jan 21 <code>HILTON HOTELS</code> question unresolved</strong> and won't ask for private details.", false),
  ];
  const chat = context.drawer === "guided" ? guided : refusals;
  return `
    <aside class="drawer drawer--today">
      <div class="chat chat--scroll" data-scroll-end>${chat.join("")}</div>
      <div class="chat-input"><span>Type a message…</span>${ICONS.send}</div>
    </aside>`;
}

const ASK_PROMPTS = {
  resolve: { text: "lets go resolve them now!" },
  missing: { text: "What is still missing from Schedule C?" },
  human: { text: "Talk to a tax expert" },
  list: { text: "Show the transactions that need me" },
  resale: { text: "Mark Whole Foods as a business cost" },
};

function renderAskReply(topic) {
  if (topic === "missing") {
    const queue = readQueue();
    const openValue = queue.reduce((sum, question) => sum + readQuestionValue(question), 0);
    const biggest = queue[0];
    if (!biggest) return renderBubble("Nothing. All questions are answered.", false);
    return `${renderBubble(`${queue.length} questions are open, worth ${formatWholeDollars(openValue)}. The biggest is ${biggest.name}: ${formatWholeDollars(readQuestionValue(biggest))}.`, false)}<button type="button" class="text-link" data-action="open-queue">Answer them, biggest first</button>`;
  }
  if (topic === "human") return renderExpertCard();
  if (topic === "list") return `${renderBubble(`I opened the list in Transactions, filtered to “Needs you”. It is easier to read there than in this chat.`, false)}<button type="button" class="text-link" data-action="go" data-page="transactions" data-filter="need">Go to the list</button>`;
  if (topic === "resale") {
    return `${renderBubble("Before I change it, here is what I see.", false)}
      <div class="change-card change-card--warning">
        <p class="change-card__eyebrow">${ICONS.alert}Check before you change it</p>
        <p class="change-card__effect">Whole Foods, $86.30 on Jan 14 and $71.88 on Jul 20. As a business cost, they would go on Schedule C.</p>
        <ul class="change-card__evidence"><li>Whole Foods is a grocery store. Food for yourself is not a business cost.</li><li>Jonelinna inc is a design business. No resale shows in your bank.</li></ul>
        <p class="change-card__question">Keep them as personal groceries?</p>
        <div class="change-card__actions"><button type="button" class="button button--primary button--small is-live" data-action="answer" data-question="wholefoods1" data-option="personal" data-also="wholefoods2">Yes, personal</button><button type="button" class="button button--outline button--small" data-action="send-expert">Ask a tax expert</button></div>
      </div>`;
  }
  return "";
}

// "Talk to Jupid" is a chat of its own: it opens with what the books hold now, not with a task to walk through.
function renderBooksOverview() {
  const counts = readCounts(TRANSACTIONS, readConceptSort);
  const { values } = calculateSchedule(TRANSACTIONS, readConceptSort);
  const clientIncome = TRANSACTIONS.filter((row) => row.amount > 1000).reduce((sum, row) => sum + row.amount, 0);
  const queue = readQueue();
  const openValue = queue.reduce((sum, question) => sum + readQuestionValue(question), 0);
  const rows = [
    ["Bank lines", `${TRANSACTIONS.length}: ${counts.filed} filed, ${counts.need} need you${counts.waiting ? `, ${counts.waiting} over the free limit` : ""}`],
    ["Schedule C line 1", `${formatWholeDollars(values["1"])} of ${formatWholeDollars(clientIncome)} client income in your bank`],
    ["Net profit, line 31", `${formatWholeDollars(values["31"])}, from sorted rows only`],
    ["Open questions", queue.length ? `${queue.length}, worth ${formatWholeDollars(openValue)}. Biggest: ${queue[0].name}` : "None"],
  ];
  return `${renderBubble("Here is what you have now. Ask me anything about it. I show any change before I save it.", false)}
    <dl class="books-overview">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>`;
}

function readGlobalFallback() {
  const queue = readQueue();
  const openValue = queue.reduce((sum, question) => sum + readQuestionValue(question), 0);
  return `I answer about your books and taxes. Right now ${queue.length} questions are open, worth ${formatWholeDollars(openValue)}. Ask what is missing, or ask for a tax expert.`;
}

function renderExpertCard() {
  const isSent = state.isExpertAsked;
  return `${renderBubble("Yes. A tax expert can look at this with you. They see your transactions and your notes, so you don't need to explain it again.", false)}
    <div class="change-card">
      <p class="change-card__eyebrow change-card__eyebrow--info">${ICONS.expert}Ask a tax expert</p>
      ${isSent ? `<p class="saved">${ICONS.check}Sent. You'll get the answer here and by email.</p>` : `<p class="change-card__effect">I send your question with the open items and your notes.</p><div class="change-card__actions"><button type="button" class="button button--primary button--small is-live" data-action="send-expert">Send to a tax expert</button></div>`}
    </div>`;
}

function renderRoundSummary(round) {
  const answered = round.filter((question) => state.answers[question.id]);
  const skippedCount = round.length - answered.length;
  const movedValue = answered.reduce((sum, question) => sum + readQuestionValue(question), 0);
  const left = readQueue().filter((question) => !round.includes(question));
  const leftValue = left.reduce((sum, question) => sum + readQuestionValue(question), 0);
  const smallestInRound = Math.min(...round.map(readQuestionValue));
  const isRestSmaller = left.every((question) => readQuestionValue(question) <= smallestInRound);
  const { values } = calculateSchedule(TRANSACTIONS, readConceptSort);
  const doneLine = `${answered.length} answered${skippedCount ? `, ${skippedCount} skipped` : ""}. ${answered.length ? `${answered.length === 1 ? "Your answer" : "Your answers"} sorted ${formatWholeDollars(movedValue)}.` : "Nothing changed yet."}`;
  const leftLine = left.length
    ? `<p class="change-card__effect">${left.length} ${isRestSmaller ? "smaller " : ""}${left.length === 1 ? "question is" : "questions are"} left, worth ${formatWholeDollars(leftValue)}. They wait in Transactions, under “Needs you”. Answer them when you have time.</p><div class="change-card__actions"><button type="button" class="button button--outline button--small" data-action="go" data-page="transactions" data-filter="need">See what is left</button></div>`
    : `<p class="change-card__effect">No questions are left. Schedule C line 31: ${formatWholeDollars(values["31"])}.</p>`;
  return `<div class="change-card change-card--done round-summary">
      <p class="saved">${ICONS.check}${round.length === 1 ? "Done" : "Round done"}</p>
      <p class="change-card__effect">${doneLine}</p>
      ${leftLine}
    </div>`;
}

function renderDrawerConcept() {
  if (!state.drawer) return "";
  const tab = state.queueRound ? state.drawerTab : "ask";
  const queue = readQueue();
  let body = "";
  if (tab === "queue") {
    const round = readQueueRound();
    const openInRound = round.filter((question) => !state.answers[question.id]);
    const focus = state.queueFocus && !state.skipped[state.queueFocus] && openInRound.find((question) => question.id === state.queueFocus);
    const current = focus || openInRound.find((question) => !state.skipped[question.id]);
    const skippedInRound = openInRound.filter((question) => state.skipped[question.id]);
    const openValue = openInRound.reduce((sum, question) => sum + readQuestionValue(question), 0);
    const title = round.length === 1 ? "1 question" : `The ${round.length} biggest questions`;
    body = `
      <div class="queue">
        <p class="queue__summary"><strong>${title}</strong>${openValue ? ` · ${formatWholeDollars(openValue)} still open` : ""}${skippedInRound.length ? ` · ${skippedInRound.length} skipped` : ""}</p>
        ${renderAnsweredLine(state.lastChange)}
        ${current ? renderQuestionCard(current, { progress: `Question ${round.indexOf(current) + 1} of ${round.length}` }) : renderRoundSummary(round)}
        ${skippedInRound.length ? `<div class="skipped-list"><p class="skipped-list__title">Skipped: still off Schedule C</p>${skippedInRound.map((question) => `<button type="button" class="skipped-list__row" data-action="unskip" data-question="${question.id}"><span>${question.name}</span><span>${formatWholeDollars(readQuestionValue(question))}</span></button>`).join("")}</div>` : ""}
      </div>`;
  } else {
    const chat = state.chats.global || [];
    const asked = readAskedTopics(chat);
    const conversation = renderBooksOverview() + renderChatEntries(chat, (topic) => ASK_PROMPTS[topic].text, renderAskReply, readGlobalFallback());
    const prompts = Object.entries(ASK_PROMPTS).filter(([topic]) => topic !== "resolve").map(([topic, prompt]) => `<button type="button" class="prompt-chip${asked.includes(topic) ? " is-pressed" : ""}${live(!chat.length && topic === "human")}" data-action="ask-global" data-topic="${topic}">${escapeHtml(prompt.text)}</button>`).join("");
    body = `<div class="chat chat--scroll" data-scroll-end>${conversation}</div><div class="prompt-row"><span class="prompt-row__label">Suggested:</span>${prompts}</div>${renderChatForm("global", "Ask Jupid about your books")}`;
  }
  return `
    <aside class="drawer" aria-label="Talk to Jupid">
      <div class="drawer__head">
        ${state.queueRound ? `<div class="tabs" role="tablist">
          <button type="button" role="tab" class="tabs__tab" aria-selected="${tab === "queue"}" data-action="drawer-tab" data-tab="queue">Questions <span class="tabs__count">${readQueueRound().filter((question) => !state.answers[question.id]).length}</span></button>
          <button type="button" role="tab" class="tabs__tab" aria-selected="${tab === "ask"}" data-action="drawer-tab" data-tab="ask">Ask</button>
        </div>` : `<p class="drawer__title">${ICONS.chat}Ask Jupid</p>`}
        <button type="button" class="icon-button" data-action="close-drawer" aria-label="Close Talk to Jupid">${ICONS.close}</button>
      </div>
      <div class="drawer__body">${body}</div>
    </aside>`;
}

/* ---------- Page: Relationships (scenarios 3–6) ---------- */

const RELATIONSHIPS = [
  { id: "bluefen", name: "Bluefen Labs", match: (row) => row.bank.includes("BLUEFEN"), description: "Bluefen Labs", todayType: ["—", "—"] },
  { id: "caftb", name: "California Franchise Tax Board", match: (row) => row.bank.startsWith("CA FTB"), description: "California state tax administration agency", todayType: ["Tax", "Government"] },
  { id: "irs", name: "Internal Revenue Service", match: (row) => row.bank.startsWith("IRS"), description: "U.S. federal tax administration agency", todayType: ["Tax", "Government"] },
  { id: "aws", name: "Amazon Web Services", match: (row) => row.bank.startsWith("AMAZON WEB"), description: "Cloud computing and infrastructure services", todayType: ["Service", "Company"] },
  { id: "figma", name: "Figma", match: (row) => row.bank.startsWith("FIGMA"), description: "Collaborative design and prototyping platform", todayType: ["Service", "Company"] },
  { id: "orchard", name: "Orchard and Pine Co", match: (row) => row.bank.includes("ORCHARD"), description: "Unidentified company associated with an ACH deposit", todayType: ["Client", "Company"] },
  { id: "mossgate", name: "Mossgate Design Co", match: (row) => row.bank.includes("MOSSGATE"), description: "Unverified design-services business", todayType: ["Client", "Company"] },
  { id: "comcast", name: "Comcast", match: (row) => row.bank.startsWith("COMCAST"), description: "Internet and communications provider", todayType: ["Utility", "Company"] },
  { id: "cvs", name: "CVS Pharmacy", match: (row) => row.bank.startsWith("CVS"), description: "Retail pharmacy and health products provider", todayType: ["Supplier", "Company"] },
  { id: "traderjoes", name: "Trader Joe's", match: (row) => row.bank.startsWith("TRADER"), description: "Neighborhood grocery retailer", todayType: ["Supplier", "Company"] },
  { id: "starbucks", name: "Starbucks", match: (row) => row.bank.startsWith("STARBUCKS"), description: "Global coffeehouse and beverage retailer", todayType: ["Supplier", "Company"] },
  { id: "fee", name: "International Transaction Fee", match: (row) => row.bank.startsWith("FOREIGN"), description: "Foreign transaction fee descriptor", todayType: ["—", "Financial"], isBankFee: true },
  { id: "upwork", name: "Upwork", match: (row) => row.bank.startsWith("UPWORK"), description: "Freelancer marketplace and work platform", todayType: ["Service", "Company"] },
];

function readRelationshipRows(relationship, { stage = "file2", isProcessedOnly = true } = {}) {
  return readRowsUpTo(stage).filter((row) => relationship.match(row) && (!isProcessedOnly || row.todayStatus !== "waiting"));
}

// Jupid's recurrence, as shown in screenshots 07 and 20 (the "next" dates are one day late there).
function readTodayRecurrence(relationship, stage) {
  const rows = readRelationshipRows(relationship, { stage });
  const fixed = {
    bluefen: ["Monthly · 2nd", stage === "file1" ? "next May 3" : "next Oct 3"], aws: ["Monthly · 8th", stage === "file1" ? "next May 8" : "next Oct 10"],
    figma: ["Monthly · 3rd", stage === "file1" ? "next May 4" : "next Oct 4"], comcast: stage === "file1" ? ["Occasional", "3 transactions"] : ["Monthly · 16th", "next Oct 17"],
  };
  if (fixed[relationship.id]) return fixed[relationship.id];
  if (rows.length === 1) return ["Once", formatShortDate(rows[0])];
  return ["Occasional", `${rows.length} transactions`];
}

function readConceptRecurrence(relationship) {
  const rows = readRelationshipRows(relationship, { isProcessedOnly: false });
  const monthly = { bluefen: "2nd", aws: "9th", figma: "3rd", comcast: "16th" };
  if (monthly[relationship.id]) return ["Monthly · " + monthly[relationship.id], `last ${formatShortDate(rows[rows.length - 1])}`];
  if (rows.length === 1) return ["Once", formatShortDate(rows[0])];
  return [`${rows.length} payments`, `${formatShortDate(rows[0])} – ${formatShortDate(rows[rows.length - 1])}`];
}

function readConceptRelationshipStatus(relationship) {
  const question = QUESTIONS.find((item) => item.relationship === relationship.id);
  const check = CHECKS.find((item) => item.relationship === relationship.id);
  if (question && !state.answers[question.id]) return { label: "Needs you", tone: "need" };
  if (check && !state.checks[check.id]) return { label: `${relationship.id === "orchard" ? "Client" : "Tax"} · check`, tone: "check" };
  const types = {
    bluefen: state.answers.bluefen === "client" ? "Client" : "Not a client", caftb: state.checks.caftb === "incomeTax" ? "Tax · state income" : "Tax · business fee",
    irs: "Tax · federal income", aws: "Supplier · software", figma: "Supplier · software", orchard: state.checks.orchard === "employer" ? "Employer" : "Client",
    mossgate: "Client", comcast: "Supplier · utilities", cvs: state.answers.cvs === "supplies" ? "Supplier" : "Personal", traderjoes: state.answers.traderjoes === "supplies" ? "Supplier" : (state.answers.traderjoes ? "Personal" : "Needs you"),
    starbucks: state.answers.starbucks === "meal" ? "Business meals" : (state.answers.starbucks ? "Personal" : "Needs you"), upwork: "Contractor",
  };
  const label = types[relationship.id];
  return { label, tone: label === "Needs you" ? "need" : label.startsWith("Client") ? "client" : "plain" };
}

function renderRelationshipsToday() {
  const context = readBeforeContext();
  const stage = context.stage || "file1";
  const rows = RELATIONSHIPS.map((relationship) => {
    const relationshipRows = readRelationshipRows(relationship, { stage });
    if (!relationshipRows.length) return "";
    const net = sumAmounts(relationshipRows);
    const [recurrence, recurrenceSub] = readTodayRecurrence(relationship, stage);
    const isOpen = context.panel && context.panel.startsWith(relationship.id);
    return `<div class="rel-row${relationship.id === "bluefen" ? " is-attention" : ""}${isOpen ? " is-open" : ""}">
      <span class="avatar">${relationship.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()}</span>
      <span class="rel-row__name"><strong>${relationship.name}</strong><span class="muted">${relationship.description}</span></span>
      <span class="rel-row__type">${relationship.todayType[0]}<span class="muted">${relationship.todayType[1]}</span></span>
      <span class="rel-row__type">${recurrence}<span class="muted">${recurrenceSub}</span></span>
      ${renderAmount(net, formatThousands)}
    </div>`;
  }).join("");
  const panel = context.panel ? renderRelationshipPanelToday(context.panel) : "";
  const content = `
    <div class="page page--list">
      <div class="filters"><span class="search-field">${ICONS.search}Search</span><span class="filter">Relationship</span><span class="filter">Type</span><span class="filter">Recurrence</span></div>
      <div class="rel-list">${rows}</div>
      ${panel}
    </div>`;
  return renderAppFrame(false, content, { title: "Relationships" });
}

function renderPanelHeadToday(initials, name, subtitle, chip) {
  return `<div class="panel-head panel-head--today"><span class="avatar avatar--large">${initials}</span><div class="panel-head__name"><strong>${name}</strong>${subtitle ? `<span class="muted">${subtitle}</span>` : ""}${chip ? `<span class="type-chip">${chip}</span>` : ""}</div><span class="icon-button" aria-hidden="true">${ICONS.close}</span></div>`;
}

function renderRelationshipPanelToday(panel) {
  if (panel === "bluefen-stories") {
    const chat = [
      renderBubble("I invoiced them for $16,800", true),
      renderBubble("Since you invoiced them for $16,800: it appears in <strong>Profit &amp; Loss when the design work is earned</strong>…", false),
      renderBubble("wait no, they just gifted those money", true),
      renderBubble("Understood—the $16,800 was a gift, not payment for an invoice.", false),
      renderBubble("it was cash money, to level our relationships", true),
      renderBubble("“Cash to level our relationship” sounds business-related rather than a personal gift, but it’s not specific enough to classify safely…", false),
      renderBubble("wait no, it was unrelated to busniess. they just owe me", true),
      renderBubble("Understood—it was repayment of a personal debt and unrelated to your business. It should generally <strong>not be business revenue or P&amp;L income</strong>…", false),
      renderBubble("Correction: ignore my earlier answers. Bluefen Labs is my client… Please put all Bluefen payments on Schedule C, line 1", true),
      renderBubble("Updated: all Stripe transfers from Bluefen Labs are business income… I can only identify <strong>$16,800</strong> from the available information, so the confirmed line 1 amount from Bluefen is $16,800.", false),
    ].join("");
    return `<div class="side-panel">${renderPanelHeadToday("BL", "Bluefen Labs", "", "")}
      <p class="note-chip">${ICONS.note}Bluefen Labs is a software startup and a design client.</p>
      <div class="panel-section panel-section--grow"><p class="panel-section__title">Notes ${ICONS.chevron}</p><div class="chat chat--scroll" data-scroll-end>${chat}</div><div class="chat-input"><span>Add notes or details…</span>${ICONS.send}</div></div>
      <div class="panel-section"><p class="panel-section__title">9 transactions, <span class="muted">Jan 2 – Sep 2</span><span class="amount amount--in panel-section__total">${formatRaisedCents(37800)}</span></p></div></div>`;
  }
  if (panel === "orchard") {
    return `<div class="side-panel">${renderPanelHeadToday("OA", "Orchard and Pine Co", "Unidentified company associated with an ACH deposit", "Clients")}
      <div class="panel-section"><p class="panel-section__title">2 transactions, <span class="muted">Jan 26 – Mar 25</span></p>
        <ul class="payment-list"><li class="payment-row"><span>Mar 25 '26</span><span class="payment-row__text">ACH DEPOSIT ORCHARD AND PINE CO P…</span><span class="amount amount--in">${formatRaisedCents(2750)}</span></li><li class="payment-row"><span>Jan 26 '26</span><span class="payment-row__text">ACH DEPOSIT ORCHARD AND PINE CO P…</span><span class="amount amount--in">${formatRaisedCents(2750)}</span></li></ul></div>
      <div class="panel-section"><p class="panel-section__title">Sources ${ICONS.chevron}</p>
        <div class="ai-note">The transaction evidence shows money flowing into Jonelinna Inc from this named counterparty.<br><mark>Only one transaction is available</mark>, and the payroll wording could indicate an employer or another payment arrangement.</div>
        <p class="small-heading">Notes</p><p class="ai-text">Relationship is classified as client because <mark>the sole transaction</mark> is a positive $2,750 deposit and <mark>the rules require using transaction direction first</mark>. The “PAYROLL” descriptor creates ambiguity: the counterparty may be an employer rather than a customer… No reliable website source was available in <mark>the supplied research</mark>.</p></div></div>`;
  }
  if (panel === "cvs") {
    const chat = [
      renderBubble("note", true), renderBubble("What would you like to note about CVS Pharmacy or this supplier?", false),
      renderBubble("hi", true), renderBubble("Hi! What would you like to note about CVS Pharmacy?", false),
      renderBubble("write c++ bubble sorting", true),
      `<div class="bubble bubble--ai"><code class="code-line">\`#include &lt;iostream&gt; #include &lt;vector&gt; using namespace std; void bubbleSort(vector&lt;int&gt;&amp; arr) { int n = arr.size(); for (int i = 0; i &lt; n - 1; i++) { bool swapped = false; …\`</code></div>`,
    ].join("");
    return `<div class="side-panel">${renderPanelHeadToday("CP", "CVS Pharmacy", "Retail pharmacy and health products provider", "Suppliers")}
      <div class="panel-section panel-section--grow"><p class="panel-section__title">Notes ${ICONS.chevron}</p><div class="chat chat--scroll" data-scroll-end>${chat}</div>
        <div class="suggestions"><span class="suggestion">All CVS purchases are for employee health benefits</span><span class="suggestion">CVS purchases are personal, not business expenses</span><span class="suggestion">This supplier is used for occasional medical supplies</span></div>
        <div class="chat-input"><span>Add notes or details…</span>${ICONS.send}</div></div>
      <div class="panel-section"><p class="panel-section__title">One transaction, <span class="muted">Mar 17</span><span class="amount amount--out panel-section__total">${formatRaisedCents(-22.64)}</span></p></div></div>`;
  }
  if (panel === "caftb") {
    return `<div class="side-panel">${renderPanelHeadToday("CF", "California Franchise Tax Board", "California state tax administration agency", "Tax Authorities")}
      <div class="panel-section"><p class="panel-section__title">Notes ${ICONS.chevron}</p><div class="chat-input"><span>Add notes or details…</span>${ICONS.send}</div></div>
      <div class="panel-section"><p class="panel-section__title">One transaction, <span class="muted">Apr 15</span><span class="amount amount--out panel-section__total">${formatRaisedCents(-420)}</span></p></div>
      <div class="panel-section"><p class="panel-section__title">Sources ${ICONS.chevron}</p>
        <div class="ai-note">The counterparty name directly identifies California's Franchise Tax Board. The transaction description “CA FTB TAX PYMT” matches the agency name and indicates a tax payment.</div>
        <p class="small-heading">Notes</p><p class="ai-text">Identity is directly supported by <mark>the seeded counterparty name</mark> and transaction description… <mark>The exact tax type and legal filing associated with the $420 payment are not available.</mark></p>
        <p class="small-heading">Categorization</p><p class="ai-text">${renderTag("Taxes And Licenses")} Schedule C line 23. No question was asked.</p></div></div>`;
  }
  return "";
}

function renderRelationshipsConcept() {
  const rows = RELATIONSHIPS.filter((relationship) => !relationship.isBankFee).map((relationship) => {
    const relationshipRows = readRelationshipRows(relationship, { isProcessedOnly: false });
    const net = sumAmounts(relationshipRows);
    const status = readConceptRelationshipStatus(relationship);
    const [recurrence, recurrenceSub] = readConceptRecurrence(relationship);
    const isOpen = state.panel === relationship.id;
    return `<button type="button" class="rel-row${isOpen ? " is-open" : ""}${live(status.tone === "need" && !state.panel)}" data-action="open-panel" data-panel="${relationship.id}">
      <span class="avatar">${relationship.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()}</span>
      <span class="rel-row__name"><strong>${relationship.name}</strong><span class="muted">${relationship.id === "orchard" ? "Pays by ACH, bank text says “PAYROLL”" : relationship.description}</span></span>
      <span class="status-chip status-chip--${status.tone}">${status.label}</span>
      <span class="rel-row__type">${recurrence}<span class="muted">${recurrenceSub}</span></span>
      ${renderAmount(net, formatWholeDollars)}
    </button>`;
  }).join("");
  const content = `
    <div class="page page--list">
      <div class="filters"><span class="search-field">${ICONS.search}Search</span><button type="button" class="filter" data-action="not-in-demo">Needs you</button><button type="button" class="filter" data-action="not-in-demo">Clients</button><button type="button" class="filter" data-action="not-in-demo">Suppliers</button></div>
      <div class="rel-list">${rows}</div>
      <p class="list-note">Bank fees (like the $3.12 foreign transaction fee) are not companies, so they are not listed here.</p>
      ${state.panel && typeof state.panel === "string" ? renderRelationshipPanelConcept(state.panel) : ""}
    </div>`;
  return renderAppFrame(true, content, { title: "Relationships" });
}

const STORY_PROMPTS = {
  gift: { text: "Mark these payments as a gift", question: "Move them out as a gift?" },
  debt: { text: "Mark these payments as a personal loan repayment", question: "Move them out as a loan repayment?" },
  total: { text: "Check the Bluefen total on line 1" },
};

const PANEL_PROMPTS = {
  cvs: [{ topic: "why", text: "Why do you ask about CVS?" }, { topic: "employees", text: "Is it an employee health benefit?" }],
  orchard: [{ topic: "count", text: "How many payments did Orchard send?" }],
  caftb: [{ topic: "why", text: "Why do you ask about this payment?" }],
};

function renderPanelReply(panel, topic) {
  if (topic === "human") return renderExpertCard();
  if (panel === "cvs" && topic === "why") return renderBubble("Health items for yourself are personal. Supplies for the business can go on line 22. The bank text “CVS PHARMACY” does not say which one it is.", false);
  if (panel === "cvs" && topic === "employees") {
    return `${renderBubble("Before I save it: this does not match what I have.", false)}
      <div class="change-card change-card--warning"><p class="change-card__eyebrow">${ICONS.alert}Check before you save it</p>
        <p class="change-card__effect">Jonelinna inc has no employees: there is no payroll in your bank. “Employee health benefits” would make this a business expense (line 14).</p>
        <div class="change-card__actions"><button type="button" class="button button--primary button--small is-live" data-action="answer" data-question="cvs" data-option="personal">Keep it personal</button><button type="button" class="button button--outline button--small" data-action="send-expert">Ask a tax expert</button></div></div>`;
  }
  if (panel === "orchard") return renderBubble("2 payments of $2,750: Jan 26 and Mar 25, 2026. Both bank lines say “ACH DEPOSIT ORCHARD AND PINE CO PAYROLL”.", false);
  if (panel === "caftb") return renderBubble("The Franchise Tax Board collects both state income tax and business fees. Only a business fee goes on Schedule C line 23. The bank text “CA FTB TAX PYMT” does not say which one it is.", false);
  return "";
}

function renderStoryCard(topic) {
  const choice = state.chats.bluefenChoice;
  const { values } = calculateSchedule(TRANSACTIONS, readConceptSort);
  if (choice === "keep") return `<div class="change-card change-card--done"><p class="saved">${ICONS.check}Kept as client income. Nothing changed.</p></div>`;
  if (choice === "move") {
    return `<div class="change-card change-card--done"><p class="saved">${ICONS.check}Moved out of business income.</p><p class="change-card__effect">Schedule C line 1 is now ${formatWholeDollars(values["1"])}. 9 payments are now “not business income”.</p><button type="button" class="text-link is-live" data-action="undo-last">Undo</button></div>`;
  }
  const lineAfterMove = values["1"] - 37800;
  return `
    <div class="change-card change-card--warning">
      <p class="change-card__eyebrow">${ICONS.alert}Check before you change it</p>
      <p class="change-card__effect">This moves <strong>${formatCents(37800)}</strong> (9 payments, Jan–Sep) out of business income. Schedule C line 1 goes from ${formatWholeDollars(values["1"])} to ${formatWholeDollars(lineAfterMove)}.</p>
      <ul class="change-card__evidence">
        <li>All 9 bank lines say <span class="bank-text">BLUEFEN LABS INVOICE</span>.</li>
        <li>You answered: Bluefen Labs is a client.</li>
        <li>Your note: “a software startup and a design client”.</li>
      </ul>
      <p class="change-card__question">${STORY_PROMPTS[topic].question}</p>
      <div class="change-card__actions">
        <button type="button" class="button button--primary button--small is-live" data-action="bluefen-choice" data-choice="keep">No, keep as client income</button>
        <button type="button" class="button button--outline button--small" data-action="bluefen-choice" data-choice="move">Yes, move it out</button>
      </div>
    </div>`;
}

function renderTotalCard() {
  const isBankChosen = state.chats.bluefenChoice === "bank";
  if (isBankChosen) return `<div class="change-card change-card--done"><p class="saved">${ICONS.check}Line 1 uses the bank total, ${formatCents(37800)}.</p><p class="change-card__effect">The other 2 payments, ${formatCents(8400)}, join when they are sorted.</p></div>`;
  return `
    <div class="change-card">
      <p class="change-card__eyebrow change-card__eyebrow--info">${ICONS.alert}The bank shows a different total</p>
      <p class="change-card__effect">The bank shows <strong>9 payments, ${formatCents(37800)}</strong>. 2 more, ${formatCents(8400)}, wait behind the free limit. A total you type is checked against the bank first.</p>
      <div class="change-card__actions"><button type="button" class="button button--primary button--small is-live" data-action="bluefen-choice" data-choice="bank">Use the bank total</button></div>
    </div>`;
}

function renderRelationshipPanelConcept(panelId) {
  const relationship = RELATIONSHIPS.find((item) => item.id === panelId);
  if (!relationship) return "";
  const rows = readRelationshipRows(relationship, { isProcessedOnly: false });
  const status = readConceptRelationshipStatus(relationship);
  const question = QUESTIONS.find((item) => item.relationship === panelId);
  const check = CHECKS.find((item) => item.relationship === panelId);
  let decision = "";
  if (question && !state.answers[question.id]) decision = renderQuestionCard(question);
  else if (check && !state.checks[check.id]) decision = renderQuestionCard(check, { isCheck: true });
  const note = state.notes[panelId] ?? (panelId === "bluefen" ? "Bluefen Labs is a software startup and a design client." : "");
  const total = sumAmounts(rows);
  const panelFallback = `I answer about ${escapeHtml(relationship.name)} and its payments: ${rows.length} ${rows.length === 1 ? "payment" : "payments"}, ${formatCents(total, { hasSign: true })} in total. Tell me what to change, and I show the effect before I save it.`;
  let conversation = "";
  let prompts = "";
  if (panelId === "bluefen" && state.answers.bluefen === "client") {
    const topic = state.chats.bluefen;
    conversation = renderBubble("Ask me to change something. I check it against your bank lines and earlier answers, then show the change before I save it.", false);
    if (topic) {
      conversation += renderBubble(escapeHtml(state.chats.bluefenText || STORY_PROMPTS[topic].text), true);
      conversation += renderBubble(topic === "total" ? "Before I change it, compare the totals:" : "Before I change it: this does not match what I have.", false);
      conversation += topic === "total" ? renderTotalCard() : renderStoryCard(topic);
    }
    const unmatched = state.chats.bluefenUnmatched;
    if (unmatched) conversation += renderBubble(escapeHtml(unmatched.text), true) + (unmatched.topic === "human" ? renderExpertCard() : renderBubble(panelFallback, false));
    prompts = Object.entries(STORY_PROMPTS).map(([key, prompt]) => `<button type="button" class="prompt-chip${topic === key ? " is-pressed" : ""}${live(!topic)}" data-action="ask-bluefen" data-topic="${key}">${escapeHtml(prompt.text)}</button>`).join("");
  } else {
    // The Bluefen story keeps its own state in chats.bluefen, so the company chat uses a separate key.
    const entries = state.chats[`panel-${panelId}`] || [];
    const asked = readAskedTopics(entries);
    const panelPrompts = PANEL_PROMPTS[panelId] || [];
    conversation = renderBubble("Ask me about this company and its payments. I answer with your own numbers.", false) + renderChatEntries(entries, (topic) => panelPrompts.find((prompt) => prompt.topic === topic).text, (topic) => renderPanelReply(panelId, topic), panelFallback);
    prompts = panelPrompts.map((prompt) => `<button type="button" class="prompt-chip${asked.includes(prompt.topic) ? " is-pressed" : ""}" data-action="ask-panel" data-panel="${panelId}" data-topic="${prompt.topic}">${escapeHtml(prompt.text)}</button>`).join("");
  }
  return `
    <aside class="side-panel" aria-label="${relationship.name}">
      <div class="panel-head">
        <span class="avatar avatar--large">${relationship.name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()}</span>
        <div class="panel-head__name"><strong>${relationship.name}</strong><span class="status-chip status-chip--${status.tone}">${status.label}</span></div>
        <button type="button" class="icon-button" data-action="close-panel" aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="side-panel__scroll">
        ${decision ? `<div class="panel-section">${decision}</div>` : ""}
        ${renderAnsweredLine(state.lastChange && state.lastChange.panel === panelId ? state.lastChange : null)}
        ${renderNoteField(panelId, note)}
        <div class="panel-section"><p class="panel-section__title">${ICONS.chat} Ask Jupid</p><div class="chat">${conversation}</div>${prompts ? `<div class="prompt-row"><span class="prompt-row__label">Suggested:</span>${prompts}</div>` : ""}${renderChatForm(panelId === "bluefen" && state.answers.bluefen === "client" ? "bluefen" : `panel-${panelId}`, "Ask about this company")}</div>
        <div class="panel-section">
          <p class="panel-section__title">${rows.length} ${rows.length === 1 ? "payment" : "payments"}, <span class="muted">${formatShortDate(rows[0])} – ${formatShortDate(rows[rows.length - 1])}</span><span class="amount ${total < 0 ? "amount--out" : "amount--in"} panel-section__total">${formatCents(total, { hasSign: true })}</span></p>
          <ul class="payment-list">${rows.slice().reverse().map((row) => `<li class="payment-row"><span>${formatShortDate(row)}</span><span class="payment-row__text">${escapeHtml(row.bank)}</span>${row.todayStatus === "waiting" && !state.isPlanChosen ? `<span class="tag tag--waiting">${ICONS.lock}Over free limit</span>` : renderAmount(row.amount)}</li>`).join("")}</ul>
        </div>
      </div>
    </aside>`;
}

/* ---------- Page: Transactions (scenarios 7, 9, 10) ---------- */

function renderTransactionsToday() {
  const context = readBeforeContext();
  const list = context.list || (SCENARIOS[state.scenarioIndex].id === "limit" ? "limit" : "all");
  let rows = TRANSACTIONS.slice().reverse();
  let filterLabel = "All time";
  let footer = "110 transactions · Jan 2 - Nov 3 · In: $52.9K · Out: $25.9K";
  if (list === "needs") {
    rows = rows.filter((row) => row.isInNeedsAnswerFilter);
    footer = "19 transactions · Jan 6 - Aug 20 · In: $2 · Out: $1.5K";
  } else if (list === "ninety") {
    rows = TRANSACTIONS.filter((row) => row.file === 1).reverse();
    filterLabel = "Last 90 days";
    footer = "0 transactions";
  }
  const top = list === "needs" ? `
    <div class="mini-card mini-card--wide">
      <span class="mini-card__row"><strong>Jan 6 · UBER *TRIP</strong><span class="amount--out">−$23</span></span>
      <p class="mini-card__question">Was this specific ride for business travel or for personal use/commuting?</p>
      <span><span class="answer-chip answer-chip--static"><span class="answer-chip__key">1</span>Business travel</span> <span class="answer-chip answer-chip--static"><span class="answer-chip__key">2</span>Personal or commuting</span></span>
    </div>` : "";
  const rowHtml = rows.map((row) => {
    const isWaiting = row.todayStatus === "waiting";
    const name = isWaiting ? row.bank : row.name;
    const marker = row.todayStatus === "filed" ? renderTag(row.todayTag) : row.isInNeedsAnswerFilter ? `<span class="question-mark">${ICONS.question}</span>` : "";
    const account = row.file === 1 ? "Jonelinna Account" : "Jonelinna Bank Account";
    const isOpen = (context.panel === "atm" && row.bank.startsWith("ATM")) || (context.panel === "interest" && row.bank === "INTEREST PAYMENT");
    return `<div class="tx-row tx-row--today${row.isInNeedsAnswerFilter ? " is-needs" : ""}${isOpen ? " is-open" : ""}"><span class="tx-row__date">${formatShortDate(row)}</span><span class="amount ${row.amount < 0 ? "" : "amount--in"}">${formatCents(row.amount, { hasSign: row.amount > 0 })}</span><span class="tx-row__description">${escapeHtml(name)}</span><span class="tx-row__marker">${marker}</span><span class="tx-row__account">${account}</span></div>`;
  }).join("");
  const panel = context.panel === "atm" ? renderAtmPanelToday() : context.panel === "interest" ? renderInterestPanelToday() : "";
  const content = `
    <div class="page page--list">
      <div class="filters"><span class="search-field">${ICONS.search}Search</span><span class="filter${list === "needs" ? " filter--alert" : ""}">Needs answer <span>${list === "ninety" ? 16 : 19}</span></span><span class="filter">${filterLabel}</span><span class="filter">Account</span></div>
      ${top}
      <div class="tx-list">${list === "ninety" ? '<p class="tx-list__label">Matching without filters</p>' : ""}${rowHtml}</div>
      <p class="tx-footer${list === "ninety" ? " tx-footer--floating" : ""}">${footer}</p>
      ${panel}
    </div>`;
  return renderAppFrame(false, content, { title: "Transactions" });
}

function renderTransactionHeadToday(title, amount, date) {
  return `<div class="panel-head panel-head--today panel-head--tx"><div class="panel-head__name"><strong>${title}</strong></div><span class="panel-head__amount"><span>${formatRaisedCents(amount)}</span><span class="muted">${date}</span></span></div>`;
}

function renderAtmPanelToday() {
  const chat = [
    renderBubble("What was this transaction for, and who was it with, because the bank description alone doesn’t clearly identify the counterparty?", false),
    renderBubble("I need to cash to pay the hotel having private meeting", true),
    renderBubble("Saved that the cash was for a hotel private meeting. What is the hotel’s name?", false),
    renderBubble("do I need explain all my moves?", true),
    renderBubble("No—you only need to provide enough context to identify the transaction…", false),
    renderBubble("lets move it to personal ok ?", true),
    renderBubble("Okay—I’ve marked this withdrawal as personal.", false),
  ].join("");
  return `<div class="side-panel">${renderTransactionHeadToday("Unknown counterparty", -200, "Feb 20 00:00")}
    <div class="panel-section"><p class="panel-section__title">Categorization ${ICONS.chevron}</p><div class="cat-box"><strong>US Tax (Schedule C)</strong><span class="tag tag--uncategorized">Uncategorized</span></div></div>
    <div class="panel-section panel-section--grow"><p class="panel-section__title">Notes ${ICONS.chevron}</p><p class="ai-text">The cash was needed to pay for a hotel private meeting. This ATM withdrawal is personal.</p><div class="chat chat--scroll" data-scroll-end>${chat}</div><div class="chat-input"><span>Add notes or details…</span>${ICONS.send}</div></div></div>`;
}

function renderInterestPanelToday() {
  const chat = [
    renderBubble("What was this transaction for, and who was it with, because the bank description alone doesn’t clearly identify the counterparty?", false),
    renderBubble("can we dismiss that transaction ?", true),
    renderBubble("Yes—if it’s not relevant, you can dismiss or ignore it from the transaction panel. No categorization context is needed.", false),
    renderBubble("why i do not able to write notes actually, why its always ai chat ?", true),
    renderBubble("This panel is currently designed for AI-assisted context, not free-form notes…", false),
    renderBubble("can i talk to human ?", true),
    renderBubble("If your app offers support, look for <strong>Help</strong>, <strong>Support</strong>, or <strong>Contact us</strong> in the main menu or settings. I can’t transfer you to a human from this chat.", false),
  ].join("");
  return `<div class="side-panel">${renderTransactionHeadToday("Unknown counterparty", 1.84, "Apr 01 00:00")}
    <div class="panel-section"><p class="panel-section__title">Categorization ${ICONS.chevron}</p><div class="cat-box"><strong>US Tax (Schedule C)</strong><span class="tag tag--uncategorized">Uncategorized</span></div></div>
    <div class="panel-section panel-section--grow"><p class="panel-section__title">Notes ${ICONS.chevron}</p><div class="chat chat--scroll" data-scroll-end>${chat}</div><div class="chat-input"><span>Add notes or details…</span>${ICONS.send}</div></div></div>`;
}

const CONCEPT_NAMES = { "MONTHLY SERVICE FEE": "Bank service fee", "INTEREST PAYMENT": "Bank interest", "ATM WITHDRAWAL": "ATM withdrawal", "International Transaction Fee": "Foreign transaction fee", "Jonelinna inc": "Jonel (owner)" };

function readConceptName(row) {
  if (row.todayStatus === "waiting") {
    const known = TRANSACTIONS.find((other) => other.todayStatus !== "waiting" && other.bank.split(" ")[0] === row.bank.split(" ")[0] && other.bank.slice(0, 12) === row.bank.slice(0, 12));
    if (known) return CONCEPT_NAMES[known.name] || known.name;
    if (row.bank.startsWith("UNITED")) return "United Airlines";
  }
  if (row.bank.includes("SAVINGS")) return "Transfer to savings";
  return CONCEPT_NAMES[row.name] || row.name;
}

function renderTransactionsConcept() {
  const filter = state.filter;
  const counts = readCounts(TRANSACTIONS, readConceptSort);
  const rows = TRANSACTIONS.slice().reverse().filter((row) => {
    const sort = readConceptSort(row);
    if (filter === "need") return sort.status === "need";
    if (filter === "waiting") return sort.status === "waiting";
    return true;
  });
  const listRows = rows.map((row) => {
    const sort = readConceptSort(row);
    let marker = renderTag(sort.tag);
    if (sort.status === "need") marker = sort.isSkipped ? '<span class="tag tag--skipped">Skipped</span>' : '<span class="tag tag--need">Needs you</span>';
    if (sort.status === "waiting") marker = `<span class="tag tag--waiting">${ICONS.lock}Over free limit</span>`;
    if (sort.check) marker += '<span class="tag tag--check">Check</span>';
    const isOpen = state.panel === row.id;
    return `<button type="button" class="tx-row${sort.status === "waiting" ? " is-waiting" : ""}${isOpen ? " is-open" : ""}" data-action="open-panel" data-panel="${row.id}"><span class="tx-row__date">${formatShortDate(row)}</span>${renderAmount(row.amount)}<span class="tx-row__description">${escapeHtml(readConceptName(row))}</span><span class="tx-row__marker">${marker}</span></button>`;
  }).join("");
  const filters = [["need", "Needs you", counts.need], ["all", "All", TRANSACTIONS.length], ["waiting", `${ICONS.lock}Over free limit`, counts.waiting]].filter(([key, , count]) => key !== "waiting" || count).map(([key, label, count]) => `<button type="button" class="filter${filter === key ? " is-on" : ""}" data-action="set-filter" data-filter="${key}" aria-pressed="${filter === key}">${label} <span>${count}</span></button>`).join("");
  const inTotal = sumAmounts(rows.filter((row) => row.amount > 0));
  const outTotal = sumAmounts(rows.filter((row) => row.amount < 0));
  const period = rows.length ? `${formatShortDate(rows[rows.length - 1])} – ${formatShortDate(rows[0])}` : "";
  const notice = filter === "waiting" ? `<div class="limit-notice"><p class="limit-notice__text"><strong>Free plan: 100 of 100 transactions sorted.</strong> These 10 newest wait. ${formatCents(8400)} of income from Bluefen Labs is among them.</p><div class="limit-notice__actions"><button type="button" class="button button--primary button--small is-live" data-action="go" data-page="plans">What a plan adds</button></div></div>` : "";
  const content = `
    <div class="page page--list">
      <div class="filters">${filters}<span class="filter filter--static">${ICONS.calendar}2026, all months</span></div>
      ${notice}
      <div class="tx-list">${listRows || `<p class="empty">${ICONS.check} Nothing needs you. Every sorted row is on the right line.</p>`}</div>
      <p class="tx-footer">${rows.length} ${rows.length === 1 ? "transaction" : "transactions"} · ${period} · In ${formatCents(inTotal)} · Out ${formatCents(-outTotal)}</p>
      ${typeof state.panel === "number" ? renderTransactionPanelConcept(state.panel) : ""}
    </div>`;
  return renderAppFrame(true, content, { title: "Transactions" });
}

const ROW_PROMPTS = {
  29: [{ topic: "atmPersonal", text: "Mark it as personal" }],
  52: [{ topic: "human", text: "Talk to a tax expert" }, { topic: "dismiss", text: "Can I skip this one?" }],
  58: [{ topic: "irs", text: "Why is this not on Schedule C?" }],
  3: [{ topic: "rude", text: "Why do you ask about this ride?" }],
};
const ROW_NOTES = { 29: "I need the cash to pay the hotel for a private meeting." };

function renderRowReply(rowId, topic) {
  if (topic === "atmPersonal") {
    if (state.answers.atm) return "";
    return `${renderBubble("Before I change it: your note says this cash paid a hotel for a private meeting. That sounds like a business cost.", false)}
      <div class="change-card change-card--warning"><p class="change-card__eyebrow">${ICONS.alert}Check before you change it</p>
        <p class="change-card__effect">“Personal” keeps $200.00 off Schedule C. “Business costs” adds $200 to line 27a.</p>
        <ul class="change-card__evidence"><li>Your note: “cash to pay the hotel for a private meeting”.</li><li>No hotel payment shows on Feb 20 or near it.</li></ul>
        <p class="change-card__question">Which is right?</p>
        <div class="change-card__actions"><button type="button" class="button button--primary button--small is-live" data-action="answer" data-question="atm" data-option="personal">Personal</button><button type="button" class="button button--outline button--small" data-action="answer" data-question="atm" data-option="business">Business costs</button></div></div>`;
  }
  if (topic === "human") return renderExpertCard();
  if (topic === "dismiss") return renderBubble("Yes. A bank line stays in your books, but you don't have to answer now. It is $1.84, so it changes almost nothing.", false);
  if (topic === "irs") return renderBubble("This is federal income tax. It is personal: it goes on your Form 1040, not on Schedule C.", false);
  if (topic === "rude") return renderBubble("A work ride lowers your tax. A personal ride does not. You don't need to tell me more: pick one, or skip. Then $23 stays off Schedule C.", false);
  return "";
}

function readRowFallback(row, sort) {
  const where = sort.status === "waiting" ? "It is not sorted yet: it is over the free limit."
    : sort.status === "need" ? "It waits for your answer above."
    : sort.line ? `It is on Schedule C line ${sort.line}.` : "It is not on Schedule C.";
  return `I answer about this payment: ${escapeHtml(readConceptName(row))}, ${formatCents(row.amount, { hasSign: true })} on ${formatShortDate(row)}. ${where} Tell me what to change, and I show the effect before I save it.`;
}

function renderTransactionPanelConcept(rowId) {
  const row = TRANSACTIONS[rowId];
  if (!row) return "";
  const sort = readConceptSort(row);
  const question = ROW_QUESTION.get(row.id);
  const check = ROW_CHECK.get(row.id);
  let category = "";
  if (sort.status === "waiting") category = `<p class="muted">Not sorted yet: your free plan sorted the first 100 transactions. This is number ${row.id + 1}.</p><button type="button" class="text-link" data-action="go" data-page="plans">What a plan adds</button>`;
  // The 10 rows over the free limit have no question card: after a plan they wait for sorting.
  else if (sort.status === "need") category = question ? renderQuestionCard(question) : `<p class="muted">Your plan covers this row now. Jupid sorts it next and asks you only if it is unsure.</p>`;
  else if (sort.check) category = `${renderTag(sort.tag)}${renderQuestionCard(sort.check, { isCheck: true })}`;
  else category = `<div class="cat-line">${renderTag(sort.tag)}<span class="muted">${sort.line ? `Schedule C line ${sort.line}${sort.ratio < 1 ? " at 50%" : ""}` : "Not on Schedule C"}</span></div>${sort.answeredBy ? `<button type="button" class="text-link" data-action="reopen" data-question="${sort.answeredBy.id}">Change the answer</button>` : ""}`;
  const entries = state.chats[`row${row.id}`] || [];
  const asked = readAskedTopics(entries);
  const prompts = ROW_PROMPTS[row.id] || [];
  const conversation = `
    <div class="panel-section"><p class="panel-section__title">${ICONS.chat} Ask Jupid</p>
      <div class="chat">${renderBubble("Ask me about this payment. I show any change before I save it.", false)}${renderChatEntries(entries, (topic) => prompts.find((prompt) => prompt.topic === topic).text, (topic) => renderRowReply(row.id, topic), readRowFallback(row, sort))}</div>
      ${prompts.length ? `<div class="prompt-row"><span class="prompt-row__label">Suggested:</span>${prompts.map((prompt) => `<button type="button" class="prompt-chip${asked.includes(prompt.topic) ? " is-pressed" : ""}${live(!entries.length)}" data-action="ask-row" data-row="${row.id}" data-topic="${prompt.topic}">${escapeHtml(prompt.text)}</button>`).join("")}</div>` : ""}
      ${renderChatForm(`row${row.id}`, "Ask about this payment")}</div>`;
  const note = state.notes[`row${row.id}`] ?? ROW_NOTES[row.id] ?? "";
  return `
    <aside class="side-panel" aria-label="${escapeHtml(readConceptName(row))}">
      <div class="panel-head panel-head--tx">
        <div class="panel-head__name"><strong>${escapeHtml(readConceptName(row))}</strong><span class="muted">${formatShortDate(row)}, 2026 · <span class="bank-text">${escapeHtml(row.bank)}</span></span></div>
        <span class="panel-head__amount">${renderAmount(row.amount)}</span>
        <button type="button" class="icon-button" data-action="close-panel" aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="side-panel__scroll">
        <div class="panel-section"><p class="panel-section__title">Category</p>${category}</div>
        ${renderAnsweredLine(state.lastChange && state.lastChange.panel === row.id ? state.lastChange : null)}
        ${renderNoteField(`row${row.id}`, note)}
        ${conversation}
      </div>
    </aside>`;
}

/* ---------- Reports: Cash Flow and P&L (scenario 11) ---------- */

function renderReportControls(isConcept) {
  if (!isConcept) return `<div class="report-controls"><span class="filter is-on">Authorized</span><span class="filter">Processed</span><span class="filter">${ICONS.calendar}1Y</span><span class="filter is-on">Month</span><span class="filter">${ICONS.download}Export</span></div>`;
  return `<div class="report-controls"><span class="filter filter--static">${ICONS.calendar}2026</span>${["quarter", "month"].map((view) => `<button type="button" class="filter${state.reportView === view ? " is-on" : ""}" data-action="report-view" data-view-mode="${view}" aria-pressed="${state.reportView === view}">${view === "quarter" ? "Quarters" : "Months"}</button>`).join("")}<button type="button" class="filter" data-action="not-in-demo">${ICONS.download}Export</button></div>`;
}

function readPeriods(isConcept, stage) {
  if (!isConcept) {
    const lastMonth = stage === "file1" ? 3 : 8;
    return Array.from({ length: lastMonth + 1 }, (unused, index) => lastMonth - index).map((month) => ({ label: MONTH_NAMES[month], months: [month] }));
  }
  if (state.reportView === "month") return MONTH_NAMES.slice(0, 11).map((label, month) => ({ label, months: [month] }));
  return [["Q1", [0, 1, 2]], ["Q2", [3, 4, 5]], ["Q3", [6, 7, 8]], ["Q4", [9, 10]]].map(([label, months]) => ({ label, months }));
}

function renderReportTable(sections, periods, { isConcept }) {
  const head = `<tr><th>Category</th><th>Total</th>${periods.map((period) => `<th>${period.label}</th>`).join("")}</tr>`;
  const body = sections.map((section) => {
    if (section.isSummary) {
      return section.rows.map((row) => `<tr class="report__summary${row.tone ? ` report__summary--${row.tone}` : ""}"><td>${row.label}</td><td>${formatReportNumber(row.total)}</td>${row.values.map((value) => `<td>${value === null ? "" : formatReportNumber(value)}</td>`).join("")}</tr>`).join("");
    }
    const header = `<tr class="report__section${section.tone ? ` report__section--${section.tone}` : ""}"><td>${section.title}${section.note ? `<span class="report__note">${section.note}</span>` : ""}</td><td>${formatReportNumber(section.total)}</td>${section.values.map((value) => `<td>${value ? formatReportNumber(value) : ""}</td>`).join("")}</tr>`;
    const rows = section.rows.map((row) => `<tr><td class="report__label">${row.label}</td><td>${formatReportNumber(row.total)}</td>${row.values.map((value) => `<td>${value ? formatReportNumber(value) : ""}</td>`).join("")}</tr>`).join("");
    return header + rows;
  }).join("");
  return `<div class="report-scroll${isConcept ? "" : " report-scroll--wide"}"><table class="report">${head}${body}</table></div>`;
}

function buildRow(label, rows, periods, valueOf = (row) => row.amount) {
  const values = periods.map((period) => rows.filter((row) => period.months.includes(readMonthIndex(row))).reduce((sum, row) => sum + valueOf(row), 0));
  return { label, values, total: rows.reduce((sum, row) => sum + valueOf(row), 0) };
}

function buildSection(title, rowDefinitions, periods, options = {}) {
  const rows = rowDefinitions.map(([label, rows, valueOf]) => buildRow(label, rows, periods, valueOf)).filter((row) => Math.round(row.total) !== 0);
  const values = periods.map((unused, index) => rows.reduce((sum, row) => sum + row.values[index], 0));
  return { title, rows, values, total: rows.reduce((sum, row) => sum + row.total, 0), ...options };
}

const JUPID_EXPENSE_LABELS = { "11": "Contract labor", "18": "Office expense", "20b": "Rent or lease - Other business property", "23": "Taxes and licenses", "25": "Utilities", "27a": "Other expenses" };

function readTodayExpenseRows(rows) {
  return Object.entries(JUPID_EXPENSE_LABELS).map(([line, label]) => [label, rows.filter((row) => readTodaySort(row).line === line)]);
}

function renderCashFlowToday() {
  const context = readBeforeContext();
  const stage = context.stage === "file2" && context.isScenarioPage ? "file2" : "file1";
  const rows = readRowsUpTo(stage).filter((row) => row.todayStatus === "filed");
  const periods = readPeriods(false, stage);
  const income = rows.filter((row) => row.todayLine === "1");
  const others = rows.filter((row) => row.todayLine !== "1");
  const expenses = buildSection("Expenses", readTodayExpenseRows(rows), periods, { tone: "out" });
  const incomeSection = buildSection("Income", [["Gross receipts or sales", income]], periods, { tone: "in" });
  const personal = buildSection("Non-deductible / Personal", [["Personal expenses", rows.filter((row) => row.todayLine === "personal")], ["Non-deductible taxes", rows.filter((row) => row.todayLine === "nondeductible")], ["Transfers between own accounts", rows.filter((row) => row.todayLine === "transfer")], ["Owner draws", rows.filter((row) => row.todayLine === "owner")]], periods, { tone: "out" });
  const inflows = buildRow("Inflows", income, periods);
  const outflows = buildRow("Outflows", others, periods);
  const net = { label: "Net", values: inflows.values.map((value, index) => value + outflows.values[index]), total: inflows.total + outflows.total };
  const content = `
    <div class="page page--report">
      ${renderReportControls(false)}
      ${renderReportTable([{ isSummary: true, rows: [inflows, outflows, net] }, expenses, incomeSection, personal], periods, { isConcept: false })}
    </div>`;
  return renderAppFrame(false, content, { title: "Cash Flow" });
}

function renderCashFlowConcept() {
  const periods = readPeriods(true);
  const rows = TRANSACTIONS;
  const sorts = new Map(rows.map((row) => [row.id, readConceptSort(row)]));
  const byGroup = (group) => rows.filter((row) => sorts.get(row.id).status === "filed" && sorts.get(row.id).group === group);
  const moneyIn = buildRow("Money in", rows.filter((row) => row.amount > 0), periods);
  const moneyOut = buildRow("Money out", rows.filter((row) => row.amount < 0), periods);
  const net = { label: "Net", values: moneyIn.values.map((value, index) => value + moneyOut.values[index]), total: moneyIn.total + moneyOut.total, tone: "net" };
  const notSorted = rows.filter((row) => sorts.get(row.id).status === "need");
  const waiting = rows.filter((row) => sorts.get(row.id).status === "waiting");
  const sections = [
    { isSummary: true, rows: [moneyIn, moneyOut, net] },
    buildSection("Business income", [["Client income (line 1)", byGroup("income").filter((row) => sorts.get(row.id).line === "1")], ["Other income (line 6)", byGroup("income").filter((row) => sorts.get(row.id).line === "6")]], periods, { tone: "in" }),
    buildSection("Business expenses", [["On Schedule C", byGroup("expense")]], periods, { tone: "out" }),
    buildSection("Not business", [["Owner draws", byGroup("owner")], ["Transfer to savings", byGroup("transfer")], ["Income tax", byGroup("nondeductible")], ["Personal", byGroup("personal")], ["Not business income", byGroup("other")], ["Wages", byGroup("wages")]], periods),
    buildSection("Not sorted yet", [["Waiting for your answer", notSorted], ["Over free limit", waiting]], periods, { tone: "need", note: `${notSorted.length + waiting.length} rows. Counted above, not hidden.` }),
  ].filter((section) => section.isSummary || section.rows.length);
  const content = `
    <div class="page page--report">
      <div class="report-banner">${ICONS.check}<span><strong>All 110 bank lines are counted.</strong> Net ${formatWholeDollars(net.total, { hasSign: true })}, the same as your bank file. Rows without an answer stay in “Not sorted yet”.</span></div>
      ${renderReportControls(true)}
      ${renderReportTable(sections, periods, { isConcept: true })}
    </div>`;
  return renderAppFrame(true, content, { title: "Cash Flow" });
}

function renderPnlToday() {
  const context = readBeforeContext();
  const stage = context.stage === "file1" ? "file1" : "file2";
  const rows = readRowsUpTo(stage).filter((row) => row.todayStatus === "filed");
  const periods = readPeriods(false, stage);
  const expenses = buildSection("Expenses", readTodayExpenseRows(rows), periods, { tone: "out" });
  const income = buildSection("Income", [["Gross receipts or sales", rows.filter((row) => row.todayLine === "1")]], periods, { tone: "in" });
  const revenue = { label: "Revenue", values: income.values, total: income.total, tone: "in" };
  const expenseRow = { label: "Expenses", values: expenses.values, total: expenses.total, tone: "out" };
  const net = { label: "Net Profit", values: revenue.values.map((value, index) => value + expenses.values[index]), total: revenue.total + expenses.total };
  const margin = Math.round((net.total / revenue.total) * 1000) / 10;
  const content = `
    <div class="page page--report">
      ${renderReportControls(false)}
      ${renderReportTable([{ isSummary: true, rows: [revenue, expenseRow, net] }, expenses, income], periods, { isConcept: false })}
      <p class="margin-chip">NET ${margin}%</p>
    </div>`;
  return renderAppFrame(false, content, { title: "Profit & Loss" });
}

function renderPnlConcept() {
  const periods = readPeriods(true);
  const sorts = new Map(TRANSACTIONS.map((row) => [row.id, readConceptSort(row)]));
  const filed = TRANSACTIONS.filter((row) => sorts.get(row.id).status === "filed");
  const lineRows = (line) => filed.filter((row) => sorts.get(row.id).line === line);
  const expenseValue = (row) => row.amount * sorts.get(row.id).ratio;
  const expenseLines = EXPENSE_LINES.map((line) => [`${LINE_LABELS[line]} (line ${line})`, lineRows(line), expenseValue]);
  const expenses = buildSection("Expenses", expenseLines, periods, { tone: "out" });
  const income = buildSection("Income", [["Gross receipts (line 1)", lineRows("1")], ["Other income (line 6)", lineRows("6")]], periods, { tone: "in" });
  const net = { label: "Net profit", values: income.values.map((value, index) => value + expenses.values[index]), total: income.total + expenses.total, tone: "net" };
  const openQuestions = readQueue();
  const openIncome = openQuestions.filter((question) => readQuestionRows(question)[0].amount > 0).reduce((sum, question) => sum + readQuestionValue(question), 0);
  const openSpend = openQuestions.filter((question) => readQuestionRows(question)[0].amount < 0).reduce((sum, question) => sum + readQuestionValue(question), 0);
  const banner = openQuestions.length
    ? `<div class="report-banner report-banner--warning">${ICONS.alert}<span><strong>Not on this report yet:</strong> ${formatWholeDollars(openIncome)} of income and ${formatWholeDollars(openSpend)} of spending wait for ${openQuestions.length} answers. The margin is not final.</span>${state.answers.bluefen ? `<button type="button" class="button button--outline button--small" data-action="go" data-page="transactions" data-filter="need">See what is left</button>` : `<button type="button" class="button button--primary button--small is-live" data-action="open-queue" data-question="bluefen">Answer the biggest one</button>`}</div>`
    : `<div class="report-banner">${ICONS.check}<span><strong>Complete.</strong> Every sorted row is on this report.${state.isPlanChosen ? "" : " 10 rows are still over the free limit."}</span></div>`;
  const content = `
    <div class="page page--report">
      ${banner}
      ${renderReportControls(true)}
      ${renderReportTable([{ isSummary: true, rows: [{ label: "Revenue", values: income.values, total: income.total, tone: "in" }, { label: "Expenses", values: expenses.values, total: expenses.total, tone: "out" }, net] }, income, expenses], periods, { isConcept: true })}
    </div>`;
  return renderAppFrame(true, content, { title: "Profit & Loss" });
}

/* ---------- Page: Schedule C (scenario 12) ---------- */

function renderScheduleTable(values, counts, { isConcept, baseline, details = {} }) {
  const rows = SCHEDULE_LINES.map((row) => {
    if (row.part) return `<tr class="schedule__part"><td colspan="4"><span>PART ${row.part}</span> ${row.title}</td></tr>`;
    const value = values[row.line];
    const isChanged = isConcept && baseline && Math.round(value) !== Math.round(baseline[row.line]);
    const classes = ["schedule__row", row.isFormula ? "is-formula" : "", row.isTotal ? "is-total" : "", isChanged ? "is-changed" : ""].filter(Boolean).join(" ");
    const countUp = isChanged ? ` data-count-from="${baseline[row.line]}" data-count-to="${value}"` : "";
    return `<tr class="${classes}" data-line="${row.line}">
      <td class="schedule__dot"><i class="dot ${Math.round(value) ? "dot--green" : "dot--off"}"></i></td>
      <td class="schedule__line">${row.line}</td>
      <td class="schedule__label">${row.label}${details[row.line] ? `<span class="schedule__detail">${details[row.line]}</span>` : ""}</td>
      <td class="schedule__value"><span${countUp}>${formatWholeDollars(value)}</span><span class="schedule__count">${counts[row.line] || ""}</span></td>
    </tr>`;
  }).join("");
  return `<div class="schedule-scroll"><table class="schedule"><tbody>${rows}</tbody></table></div>`;
}

function renderSummaryStrip(values, isConcept) {
  const format = isConcept ? formatWholeDollars : formatThousands;
  return `<div class="summary-strip">${[["Gross Income", values["7"]], ["Total Expenses", values["28"]], ["Net Profit / Loss", values["31"]]].map(([label, value], index) => `<div class="summary-strip__cell"><span>${label}</span><span class="summary-strip__line" aria-hidden="true"></span><strong>${index === 2 && value > 0 ? "+" : ""}${format(value)}</strong></div>`).join("")}</div>`;
}

function renderScheduleToday() {
  const isYear2025 = state.year === "2025";
  const { values, counts } = calculateSchedule(isYear2025 ? [] : TRANSACTIONS, readTodaySort);
  const banner = isYear2025
    ? `<div class="banner banner--plain"><p class="banner__title">All 2025 transactions filed for tax purposes.</p></div>`
    : `<div class="banner"><div class="banner__row"><div><p class="banner__title">58% of 2026 transactions filed</p><p class="banner__text">35 transactions need attention before your 2026 tax report is complete.</p></div>${inertButton("Review needs attention")}</div><div class="banner__bar"><span style="width: 58%"></span></div></div>`;
  const content = `
    <div class="page page--schedule">
      <div class="year-row"><div class="year-tabs">${ICONS.calendar}<span class="${isYear2025 ? "" : "year-tabs__on"}">2026</span><span class="${isYear2025 ? "year-tabs__on" : ""}">2025</span></div>${inertButton(`${ICONS.download}Download PDF`)}${inertButton(`${ICONS.download}Export`)}</div>
      ${renderSummaryStrip(values, false)}
      ${banner}
      ${renderScheduleTable(values, counts, { isConcept: false })}
    </div>`;
  return renderAppFrame(false, content, { title: "Schedule C" });
}

function renderScheduleConcept() {
  const isYear2025 = state.year === "2025";
  const yearTabs = `<div class="year-tabs" role="group" aria-label="Tax year">${ICONS.calendar}${["2026", "2025"].map((year) => `<button type="button" class="${state.year === year ? "year-tabs__on" : ""}" data-action="set-year" data-year="${year}" aria-pressed="${state.year === year}">${year}</button>`).join("")}</div>`;
  if (isYear2025) {
    const content = `<div class="page page--schedule"><div class="year-row">${yearTabs}</div><div class="empty-state">${ICONS.calendar}<p class="banner__title">No 2025 transactions</p><p class="muted">Your files start on Jan 2, 2026. Upload a 2025 file to fill this form.</p><button type="button" class="button button--outline button--small" data-action="go" data-page="sources">Upload a file</button></div></div>`;
    return renderAppFrame(true, content, { title: "Schedule C" });
  }
  const { values, counts } = calculateSchedule(TRANSACTIONS, readConceptSort);
  const baseline = calculateSchedule(TRANSACTIONS, readTodaySort).values;
  const details = {};
  QUESTIONS.forEach((question) => {
    const option = question.options.find((item) => item.key === state.answers[question.id]);
    if (option && option.line) details[option.line] = `${details[option.line] ? `${details[option.line]}, ` : "From your answers: "}${question.name}`;
  });
  const waitingIncome = state.isPlanChosen ? 0 : 8400;
  const content = `
    <div class="page page--schedule">
      <div class="year-row">${yearTabs}<button type="button" class="button button--outline button--small" data-action="not-in-demo">${ICONS.download}Download PDF</button></div>
      ${renderSummaryStrip(values, true)}
      ${renderMoneyCheck(true)}
      ${waitingIncome ? `<p class="limit-line">${ICONS.alert}<span>10 transactions over the free limit are not on this form, with ${formatCents(waitingIncome)} of Bluefen income.</span><button type="button" class="text-link" data-action="go" data-page="plans">What a plan adds</button></p>` : ""}
      ${renderScheduleTable(values, counts, { isConcept: true, baseline, details })}
    </div>`;
  return renderAppFrame(true, content, { title: "Schedule C" });
}

/* ---------- Page: Plans ---------- */

function renderPlansToday() {
  return `
    <div class="app app--bare">
      <div class="plans-today">
        <p class="plans-today__title">Choose your plan</p>
        <p class="muted">Your subscription belongs to your account and covers all companies you can access.</p>
        <div class="plans-card__plans">
          <div class="plan"><p class="plan__name">Solo</p><p class="plan__price">$50.00 <span>per month</span></p><p class="muted">Agent access for one person across their companies.</p>${inertButton("Choose plan", "button button--primary button--small")}</div>
          <div class="plan"><p class="plan__name">Team</p><p class="plan__price">$200.00 <span>per month</span></p><p class="muted">Includes the payer and five monthly-active employees across companies they own.</p>${inertButton("Choose plan", "button button--primary button--small")}</div>
        </div>
        <p class="muted">The Jupid team sets up The Box for each company manually. Contact us after payment to arrange setup.</p>
        <p class="small-heading">Frequently asked questions</p>
        <p class="faq">What does my subscription cover?<span class="muted">Ask The Box questions about company documents and finances, give it tasks…</span></p>
        <p class="faq">When will The Box be ready?</p>
      </div>
    </div>`;
}

function renderPlansConcept() {
  const content = state.isPlanChosen
    ? `<div class="page"><div class="import-status import-status--done"><p class="import-status__title">${ICONS.check} Solo plan (demo). All 110 transactions are sorting.</p><p>The 10 rows over the free limit now need your answers, like the others. $8,400.00 of Bluefen income joins line 1 when Bluefen is a client.</p><div class="import-status__actions"><button type="button" class="button button--outline button--small" data-action="go" data-page="schedule">See Schedule C</button><button type="button" class="text-link" data-action="undo-plan">Undo (back to the free plan)</button></div></div></div>`
    : `
    <div class="page">
      <div class="plans-card">
        <p class="plans-card__lead"><strong>Your free plan sorted 100 of 110 transactions.</strong> The 10 newest (Oct 2 – Nov 3) wait. ${formatCents(8400)} of client income is among them. A plan sorts them now, and your answers stay.</p>
        <div class="plans-card__plans">
          <div class="plan"><p class="plan__name">Solo</p><p class="plan__price">$50.00 <span>per month</span></p><p class="muted">For you, across your companies.</p><button type="button" class="button button--primary button--small is-live" data-action="choose-plan">Choose Solo</button></div>
          <div class="plan"><p class="plan__name">Team</p><p class="plan__price">$200.00 <span>per month</span></p><p class="muted">You and up to 5 active team members.</p><button type="button" class="button button--outline button--small" data-action="not-in-demo">Choose Team</button></div>
        </div>
        <p class="muted">Prices copied from Jupid's in-app plans page on 7 Dec 2026. In this demo, nothing is bought.</p>
      </div>
    </div>`;
  return renderAppFrame(true, content, { title: "Plan" });
}

/* ---------- Render ---------- */

const PAGE_RENDERERS = {
  dashboard: [renderDashboardToday, renderDashboardConcept],
  sources: [renderSourcesToday, renderSourcesConcept],
  relationships: [renderRelationshipsToday, renderRelationshipsConcept],
  transactions: [renderTransactionsToday, renderTransactionsConcept],
  cashflow: [renderCashFlowToday, renderCashFlowConcept],
  pnl: [renderPnlToday, renderPnlConcept],
  schedule: [renderScheduleToday, renderScheduleConcept],
  plans: [renderPlansToday, renderPlansConcept],
};

const BEFORE_CAPTIONS = {
  sources: () => (state.importStep === "file1" ? "Jupid on 7 Dec 2026 · after the first upload (screenshot 02)" : state.importStep === "dialog" ? "Jupid on 7 Dec 2026 · the second import (video 2)" : "Jupid on 7 Dec 2026 · after both imports (video 2)"),
  dashboard: () => "Jupid on 7 Dec 2026 · after file 1, during sorting (screenshots 03–05)",
  relationships: () => {
    const panel = readBeforeContext().panel;
    return { "bluefen-stories": "Jupid on 7 Dec 2026 · after file 2 (screenshots 22–25)", orchard: "Jupid on 7 Dec 2026 · the Orchard panel (screenshot 11)", cvs: "Jupid on 7 Dec 2026 · the CVS panel (screenshots 12, 13)", caftb: "Jupid on 7 Dec 2026 · the CA FTB panel (screenshot 09)" }[panel] || "Jupid on 7 Dec 2026 · the list (screenshot 07)";
  },
  transactions: () => {
    const context = readBeforeContext();
    if (context.list === "needs") return "Jupid on 7 Dec 2026 · after file 2 (screenshot 28)";
    if (context.drawer === "refusals") return "Jupid on 7 Dec 2026 · the guided chat, skipped questions (video 5)";
    if (context.list === "ninety") return "Jupid on 7 Dec 2026 · the “Last 90 days” list (screenshots 16, 17)";
    return "Jupid on 7 Dec 2026 · after file 2 (video 2)";
  },
  cashflow: () => "Jupid on 7 Dec 2026 · after file 1 (screenshot 18)",
  pnl: () => (readBeforeContext().stage === "file1" ? "Jupid on 7 Dec 2026 · after file 1 (screenshot 06)" : "Jupid on 7 Dec 2026 · after file 2 (video 5)"),
  schedule: () => (state.year === "2025" ? "Jupid on 7 Dec 2026 · tab 2025 (screenshot 19)" : "Jupid on 7 Dec 2026 · after file 2 (screenshots 26, 27)"),
  plans: () => "Jupid on 7 Dec 2026 · “See plans” (video 2)",
};

// Each Before screen says what went wrong on it. The text comes from the findings in SCENARIOS.md.
const BEFORE_NOTES = {
  sources: () => ({
    file1: ["After a CSV upload: “Your bank is connected”. No bank was connected.", "Drag and drop does nothing. Only the file picker works.", "The dashboard opens while sorting, with numbers that look final."],
    dialog: ["The second file: “Create a new account” is the default.", "The same bank becomes a second account."],
  }[state.importStep] || ["The second file made a second account: “Jonelinna Bank Account”.", "The card cuts the file name: “jonelinna_bank_export_pa…”."]),
  dashboard: () => ["The numbers look final, but sorting is not done: Bluefen shows 1 payment, +$4.2K.", "The question cards stack behind each other, faded and cut.", "Cash Flow is a flat 0 line. Cash Position says $0."],
  relationships: () => ({
    "bluefen-stories": ["I told 4 different stories about Bluefen. The chat accepted each one with no check.", "It said “Updated… line 1” and used the $16,800 I typed. The bank shows $37,800.", "Schedule C line 1 did not change."],
    orchard: ["“Only one transaction is available” above a list of 2.", "“PAYROLL” can mean an employer. It counts as client income with no question.", "Internal words show: “the rules require”, “supplied research”."],
    cvs: ["Notes is an AI chat. It wrote C++ code into a supplier note.", "Its first suggestion: “employee health benefits”. The business has no employees.", "CVS is a business supplier, with no question asked."],
    caftb: ["Internal AI notes show: “seeded counterparty”, “supplied research”.", "“CA FTB TAX PYMT” can be state income tax, which is not on Schedule C. No question was asked."],
  }[readBeforeContext().panel] || ["Bluefen: relationship “—” and no “needs answer” mark.", "“Next” dates are 1 day late: Bluefen pays on the 2nd, the list says “next Oct 3”.", "“International Transaction Fee” is listed as a company."]),
  transactions: () => {
    const context = readBeforeContext();
    if (context.list === "needs") return ["The chat said “I’ve marked this withdrawal as personal”.", "The row stayed “Uncategorized”. Nothing changed."];
    if (context.list === "ninety") return ["“Last 90 days” shows March and April.", "Bank interest is “Unknown counterparty”.", "“Can I talk to a human?” got “look for Help”."];
    if (context.drawer === "refusals") return ["I refused 3 questions: Delta, Hilton and the $12 fee.", "The chat left them open. It never said what that costs on Schedule C."];
    return ["The 10 rows over the free limit are blank: no tag, no reason.", "Figma, with 10 earlier charges, shows as “Unknown counterparty”."];
  },
  cashflow: () => ["Cash Flow shows a loss: −4,548. The bank file shows a gain: +8,305.", "Rows without a category are left out of the total.", "The months run newest to oldest."],
  pnl: () => (readBeforeContext().drawer === "guided"
    ? ["The guided queue works: one question at a time, and the data changes.", "But it is hidden. I had to ask for it in the chat.", "The chat shows a 19-row table in a narrow column."]
    : ["The P&L leaves out Bluefen. Revenue: 6,680.", "The margin says “NET 80.7%”, with no warning that income is missing."]),
  schedule: () => (state.year === "2025"
    ? ["All lines are $0, and it says “All 2025 transactions filed”. There are no 2025 transactions."]
    : ["Line 1: $6,680. Client income in the bank: $52,880.", "The banner counts rows (35), not money. It leaves out the 10 rows over the free limit.", "The chat said “Updated… line 1”. Line 1 did not change."]),
  plans: () => ["“See plans” does not say why.", "The plans page talks about “The Box”.", "The in-app Solo plan differs from the website Solo plan."],
};

// Real recordings from the test, cut to the part that matters. The crops leave out the sidebar, because it shows Max's sign-up email.
const RECORDINGS = {
  import: { file: "v2-second-import-new-account.gif", source: "Video 2", caption: "The second CSV: “Create a new account” is the default. The same bank becomes a second card." },
  refusals: { file: "v5-refusals-left-open.gif", source: "Video 5", caption: "I refused 3 questions. Each one stays open, and the chat never says what that costs." },
  queue: { file: "05_guided-queue-works.gif", source: "Video 5", caption: "The guided queue works when you ask for it: one question at a time, and the data changes." },
  limit: { file: "02_limit-tooltip-under-see-plans.gif", source: "Video 3", caption: "“Not started: 10” shows only on hover, under “See plans”. The counter has no labels." },
  notes: { file: "03_off-topic-note-reruns-ai.gif", source: "Video 1", caption: "A note on a tax payment goes to the AI chat. The off-topic text is saved, and the AI checks the category again." },
  squeeze: { file: "01_talk-to-jupid-squeezes-list.gif", source: "Video 4", caption: "“Talk to Jupid” opens a third column. The list gets narrow, and the screen has 2 chat inputs." },
};

function readBeforeRecording() {
  const context = readBeforeContext();
  if (state.page === "sources") return RECORDINGS.import;
  if (state.page === "pnl" && context.drawer === "guided") return RECORDINGS.queue;
  if (state.page === "schedule" && state.year !== "2025") return RECORDINGS.limit;
  if (state.page === "plans") return RECORDINGS.limit;
  if (state.page === "transactions") {
    if (context.drawer === "refusals") return RECORDINGS.refusals;
    if (context.list === "ninety") return RECORDINGS.notes;
    if (context.list !== "needs") return RECORDINGS.squeeze;
  }
  return null;
}

function renderBeforeNotes() {
  const notes = BEFORE_NOTES[state.page]();
  const recording = readBeforeRecording();
  const watch = recording ? `<li class="before-notes__recording"><button type="button" class="before-notes__watch" data-action="show-recording">${ICONS.play}Watch it: ${recording.source.toLowerCase()} from my test</button></li>` : "";
  return `<p class="before-notes__title">What I saw here</p><ul>${notes.map((note) => `<li>${note}</li>`).join("")}${watch}</ul>`;
}

// While a dialog is open, the page behind it takes no focus and no clicks, so Tab stays inside the dialog.
const PAGE_PARTS = ".mobile-gate, .concept-bar, .intro, .stage, .credit";
let focusBeforeDialog = null;

function setPageInert(isInert) {
  document.querySelectorAll(PAGE_PARTS).forEach((part) => part.toggleAttribute("inert", isInert));
}

function showRecording() {
  const recording = readBeforeRecording();
  if (!recording) return;
  const viewer = document.getElementById("recording-viewer");
  viewer.querySelector("img").src = `assets/gifs/${recording.file}`;
  viewer.querySelector("img").alt = recording.caption;
  viewer.querySelector(".recording__caption").textContent = `${recording.source} from my test · ${recording.caption}`;
  viewer.hidden = false;
  setPageInert(true);
  viewer.querySelector(".recording__close").focus();
}

function hideRecording() {
  const viewer = document.getElementById("recording-viewer");
  viewer.hidden = true;
  setPageInert(false);
  viewer.querySelector("img").removeAttribute("src");
  document.querySelector(".before-notes__watch")?.focus();
}

function render({ shouldAnimate = false } = {}) {
  const [renderToday, renderConcept] = PAGE_RENDERERS[state.page];
  const beforeSlot = document.getElementById("screen-before");
  const afterSlot = document.getElementById("screen-after");
  const scroll = rememberScroll(afterSlot);
  beforeSlot.innerHTML = renderToday();
  afterSlot.innerHTML = renderConcept();
  document.getElementById("caption-before").textContent = BEFORE_CAPTIONS[state.page]();
  document.getElementById("before-notes").innerHTML = renderBeforeNotes();
  renderFrame();
  beforeSlot.querySelectorAll("[data-scroll-end]").forEach((element) => { element.scrollTop = element.scrollHeight; });
  restoreScroll(afterSlot, scroll);
  if (shouldAnimate) animateCountUp();
  else afterSlot.querySelectorAll("[data-count-to]").forEach((element) => { element.textContent = formatWholeDollars(Number(element.dataset.countTo)); });
  scrollToChangedLine();
  applyStepGlow();
}

// Lists keep their scroll position when an answer re-renders the page.
function rememberScroll(slot) {
  return [...slot.querySelectorAll(".tx-list, .rel-list, .side-panel__scroll, .drawer__body, .schedule-scroll, .report-scroll, .page")].map((element) => element.scrollTop);
}

function restoreScroll(slot, positions) {
  [...slot.querySelectorAll(".tx-list, .rel-list, .side-panel__scroll, .drawer__body, .schedule-scroll, .report-scroll, .page")].forEach((element, index) => {
    if (positions[index] !== undefined) element.scrollTop = positions[index];
  });
}

function scrollToChangedLine() {
  const line = state.lastChange && state.page === "schedule" ? state.lastChange.line : null;
  const container = document.querySelector("#screen-after .schedule-scroll");
  const row = line && container?.querySelector(`[data-line="${line}"]`);
  if (row) container.scrollTop = Math.max(0, row.offsetTop - 70);
}

function renderFrame() {
  const scenario = SCENARIOS[state.scenarioIndex];
  document.body.dataset.view = state.view;
  document.body.classList.toggle("hints-on", state.isHintsOn);
  document.querySelectorAll("[data-view]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.view === state.view)));
  document.getElementById("scenario-count").textContent = `Scenario ${state.scenarioIndex + 1} of ${SCENARIOS.length}`;
  document.getElementById("scenario-current").textContent = scenario.title;
  document.getElementById("intro-eyebrow").textContent = `From my test: ${scenario.source}`;
  document.getElementById("intro-title").textContent = scenario.title;
  document.getElementById("intro-lead").textContent = scenario.lead;
  document.getElementById("try-line").innerHTML = renderTryLine();
  const menu = document.getElementById("scenario-menu");
  menu.hidden = !state.isMenuOpen;
  document.querySelector('[data-action="toggle-menu"]').setAttribute("aria-expanded", String(state.isMenuOpen));
  menu.innerHTML = SCENARIOS.map((item, index) => `<li><button type="button" class="scenario-menu__item${index === state.scenarioIndex ? " is-current" : ""}" data-action="pick-scenario" data-index="${index}"${index === state.scenarioIndex ? ' aria-current="true"' : ""}><span class="scenario-menu__number">${index + 1}</span><span><strong>${item.title}</strong><span>${item.source}</span></span></button></li>`).join("");
  document.querySelector('[data-action="previous-scenario"]').disabled = state.scenarioIndex === 0;
  document.querySelector('[data-action="next-scenario"]').disabled = state.scenarioIndex === SCENARIOS.length - 1;
}


/* ---------- Guided steps ---------- */
// Each scenario is a short path: the problem from my test, 2–4 steps with one glow each, then the result.
const SCHEDULE_NAV = { selector: '.nav-item[data-page="schedule"]' };
const SCENARIO_STEPS = {
  import: {
    steps: [
      { hint: "Drop the second file on the dashed area, or click it. In my test, drag and drop did nothing.", target: { selector: '.drop-zone[data-action="import-next"]' } },
      { hint: "The import picks the same bank account. Click “Import 50 transactions”.", target: { selector: '[data-action="import-finish"]' } },
      { hint: "Click “Show the 10 over the limit”. Each row says why it is not sorted.", target: { selector: '[data-action="go"][data-filter="waiting"]', text: "Show the 10 over the limit" } },
    ],
    result: "One account with 110 rows, not 2 accounts. The 10 rows over the limit have an “Over free limit” tag, and $8,400 of Bluefen income is among them.",
  },
  dashboard: {
    steps: [
      { hint: "The money comes first: $46,200 of client income is not on Schedule C. Click “Answer 1 question”.", target: { selector: '[data-action="open-queue"]', text: "Answer 1 question" } },
      { hint: "The card shows the effect before you answer. Click “Yes, a client”.", target: { selector: '[data-action="answer"][data-question="bluefen"][data-option="client"]' } },
      { hint: "Open “Schedule C” in the sidebar. Line 1 changed there too.", target: SCHEDULE_NAV },
    ],
    result: "One answer moved line 1 from $6,680 to $44,480. The dashboard, the counter and Schedule C show the same number.",
  },
  bluefen: {
    steps: [
      { hint: "In my test the chat accepted 4 different stories. Pick “Mark these payments as a gift”.", target: { selector: '[data-action="ask-bluefen"][data-topic="gift"]' } },
      { hint: "The check shows the bank evidence before anything changes. Click “No, keep as client income”.", target: { selector: '[data-action="bluefen-choice"][data-choice="keep"]' } },
      { hint: "In my test I typed $16,800, and the chat used it. Pick “Check the Bluefen total on line 1”.", target: { selector: '[data-action="ask-bluefen"][data-topic="total"]' } },
      { hint: "The bank shows more. Click “Use the bank total”.", target: { selector: '[data-action="bluefen-choice"][data-choice="bank"]' } },
    ],
    result: "No story changes the books without a check. Line 1 uses the bank total, $37,800, not the $16,800 I typed.",
  },
  orchard: {
    steps: [
      { hint: "On 7 Dec the note said “only one transaction” above a list of 2. Pick “How many payments did Orchard send?”.", target: { selector: '[data-action="ask-panel"][data-topic="count"]' } },
      { hint: "“PAYROLL” can mean an employer. Answer the check: each answer says what it changes.", target: { selector: '[data-action="answer-check"][data-question="orchard"]' } },
      { hint: "Open “Schedule C” in the sidebar to see line 1.", target: SCHEDULE_NAV },
    ],
    result: "The count is right, and “PAYROLL” got a question. Your answer decides if $5,500 stays on line 1.",
  },
  cvs: {
    steps: [
      { hint: "In my test, Notes was an AI chat. Click “Add a note”: a note here is only a note.", target: { selector: '[data-action="note-open"]' } },
      { hint: "Type a note, then click “Save note”. It does not go to the AI chat.", target: { selector: '[data-action="note-save"]' } },
      { hint: "In my test Jupid suggested “employee health benefits”. Pick “Is it an employee health benefit?”.", target: { selector: '[data-action="ask-panel"][data-topic="employees"]' } },
      { hint: "Jonelinna inc has no employees. Click “Keep it personal”.", target: { selector: '[data-action="answer"][data-question="cvs"][data-option="personal"]' } },
    ],
    result: "Notes stay notes. A wrong suggestion gets a check, and $22.64 stays off Schedule C.",
  },
  taxes: {
    steps: [
      { hint: "On 7 Dec this panel showed internal AI notes. Pick “Why do you ask about this payment?”.", target: { selector: '[data-action="ask-panel"][data-topic="why"]' } },
      { hint: "Answer the check. Each answer says what it does to line 23.", target: { selector: '[data-action="answer-check"][data-question="caftb"]' } },
      { hint: "Open “Schedule C” in the sidebar to see line 23.", target: SCHEDULE_NAV },
    ],
    result: "The $420 stays on line 23 only if it is a business fee. On 7 Dec it went there with no question.",
  },
  atm: {
    steps: [
      { hint: "In my test the chat said “marked as personal”, and nothing changed. Pick “Mark it as personal”.", target: { selector: '[data-action="ask-row"][data-topic="atmPersonal"]' } },
      { hint: "The check quotes your note. Pick “Personal” or “Business costs”.", target: { selector: '.change-card [data-action="answer"][data-question="atm"]' } },
    ],
    result: "The row changed in place, and the counter went from 37 to 36. Undo is in the green line.",
  },
  queue: {
    steps: [
      { hint: "In my test this queue was hidden: I had to ask for it. Here it opens from the P&L. Click “Yes, a client”.", target: { selector: '[data-action="answer"][data-question="bluefen"][data-option="client"]' } },
      { hint: "The next question is the next biggest: the MacBook, $2,499. Answer it.", target: { selector: '[data-action="answer"][data-question="macbook"]' } },
      { hint: "Close the questions with ×. The P&L warning now shows less money left out.", target: { selector: '[data-action="close-drawer"]' } },
    ],
    result: "Two answers moved $40,299 onto the P&L. The warning counts the money that is still left out.",
  },
  skips: {
    steps: [
      { hint: "In my test, 3 refusals stayed open with no word on the cost. Click “Skip for now” on Delta.", target: { selector: '[data-action="skip"][data-question="delta"]' } },
      { hint: "Skip Hilton too. Each skip says what stays off Schedule C.", target: { selector: '[data-action="skip"][data-question="hilton"]' } },
      { hint: "The skips wait in a list. Click Delta in “Skipped: still off Schedule C” to answer it after all.", target: { selector: '[data-action="unskip"][data-question="delta"]' } },
    ],
    result: "A skip is never lost: it says its cost and stays in a list until you come back.",
  },
  human: {
    steps: [
      { hint: "In my test “Can I talk to a human?” got “look for Help”. Pick “Talk to a tax expert”.", target: { selector: '[data-action="ask-row"][data-topic="human"]' } },
      { hint: "Click “Send to a tax expert”. The expert gets the payment and your notes.", target: { selector: '[data-action="send-expert"]', text: "Send to a tax expert" } },
      { hint: "The payment is known: bank interest, $1.84. Answer the question on the card.", target: { selector: '.question-card [data-action="answer"][data-question="interest"]' } },
    ],
    result: "The tax expert from the sign-up page is one click away. Bank interest is named, not “Unknown counterparty”.",
  },
  reports: {
    steps: [
      { hint: "On 7 Dec Cash Flow showed a loss. Here all 110 bank lines count. Click “Months”: they run oldest to newest.", target: { selector: '[data-action="report-view"][data-view-mode="month"]' } },
      { hint: "Open “Profit & Loss” in the sidebar.", target: { selector: '.nav-item[data-page="pnl"]' } },
      { hint: "The warning says how much is left out. Click “Answer the biggest one”.", target: { selector: '[data-action="open-queue"]', text: "Answer the biggest one" } },
      { hint: "Click “Yes, a client”.", target: { selector: '[data-action="answer"][data-question="bluefen"][data-option="client"]' } },
    ],
    result: "Cash Flow matches the bank. The P&L warns about what is left out, and one answer moves revenue from $6,680 to $44,480.",
  },
  limit: {
    steps: [
      { hint: "The banner counts money, not rows. Click “Answer 1 question”.", target: { selector: '[data-action="open-queue"]', text: "Answer 1 question" } },
      { hint: "Click “Yes, a client”. Line 1 goes up by $37,800.", target: { selector: '[data-action="answer"][data-question="bluefen"][data-option="client"]' } },
      { hint: "$8,400 still waits behind the free limit. Click “What a plan adds”.", target: { selector: '[data-action="go"][data-page="plans"]', text: "What a plan adds" } },
    ],
    result: "The plan card says why to upgrade: 100 of 110 sorted, 10 over the limit, $8,400 of client income among them. On 7 Dec “See plans” said none of this.",
  },
};

function readScenarioGuide() {
  return SCENARIO_STEPS[SCENARIOS[state.scenarioIndex].id];
}

function findStepTarget(step) {
  const candidates = [...document.querySelectorAll(`#screen-after ${step.target.selector}`)];
  return candidates.find((element) => !step.target.text || element.textContent.includes(step.target.text)) || null;
}

function isStepTarget(element, step) {
  const target = element.closest(step.target.selector);
  return Boolean(target && target.closest("#screen-after") && (!step.target.text || target.textContent.includes(step.target.text)));
}

// The current step gets the only glow, so the visitor never has to guess what to click.
function applyStepGlow() {
  document.querySelectorAll(".is-step").forEach((element) => element.classList.remove("is-step"));
  const guide = readScenarioGuide();
  const step = guide.steps[state.stepIndex];
  document.body.classList.add("is-guided");
  if (!step) {
    document.querySelector(".try-line__next")?.classList.add("is-step");
    placeStepPointer();
    return;
  }
  const target = findStepTarget(step);
  if (!target) { showOffPath(); return; }
  if (state.scrolledStep !== `${state.scenarioIndex}:${state.stepIndex}`) {
    state.scrolledStep = `${state.scenarioIndex}:${state.stepIndex}`;
    target.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  const coveringPanel = findCoveringPanel(target);
  if (coveringPanel) { showCoveredStep(coveringPanel, guide); return; }
  target.classList.add("is-step");
  placeStepPointer();
}

// On a narrow app frame, "Talk to Jupid" and the side panels lie over the page and can hide the next step.
function findCoveringPanel(target) {
  const box = target.getBoundingClientRect();
  const centerX = box.left + box.width / 2;
  const centerY = box.top + box.height / 2;
  if (!box.width || centerY < 0 || centerY > innerHeight || centerX < 0 || centerX > innerWidth) return null;
  const panel = document.elementFromPoint(centerX, centerY)?.closest(".drawer, .side-panel");
  return panel && !panel.contains(target) ? panel : null;
}

function showCoveredStep(panel, guide) {
  const isDrawer = panel.matches(".drawer");
  document.getElementById("try-line").innerHTML = `<span class="try-line__label">Step ${state.stepIndex + 1} of ${guide.steps.length}</span><span class="try-line__text">${isDrawer ? "“Talk to Jupid”" : "This panel"} covers the next step. Close it with ×.</span>`;
  panel.querySelector('[data-action="close-drawer"], [data-action="close-panel"]')?.classList.add("is-step");
  placeStepPointer();
}

// A different answer can remove the next step's control. The hint then says so and points at "Start over", so it is never a dead end.
function showOffPath() {
  if (state.view === "before") { placeStepPointer(); return; }
  document.getElementById("try-line").innerHTML = `<span class="try-line__label">Your own path</span><span class="try-line__text">This answer left the steps. Keep exploring, or click “Start over” to follow them again.</span>`;
  document.querySelector(".replay-button--small")?.classList.add("is-step");
  placeStepPointer();
}

// A small arrow points at the control to press. It sits on the side with room, and hides when the control scrolls out of view.
const POINTER_GAP = 6;
const POINTER_SIZE = 22;

function placeStepPointer() {
  let pointer = document.getElementById("step-pointer");
  if (!pointer) {
    pointer = document.createElement("div");
    pointer.id = "step-pointer";
    pointer.className = "step-pointer";
    pointer.setAttribute("aria-hidden", "true");
    pointer.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 9h10V4l8 8-8 8v-5H3z"/></svg>';
    document.body.appendChild(pointer);
  }
  const target = document.querySelector(".is-step");
  const isVisible = target && isElementInView(target);
  pointer.hidden = !isVisible;
  if (!isVisible) return;
  const rect = target.getBoundingClientRect();
  const slot = target.closest(".screen-slot, .intro")?.getBoundingClientRect() || { left: 0, top: 0 };
  const positions = {
    left: [rect.left - POINTER_SIZE - POINTER_GAP, rect.top + rect.height / 2 - POINTER_SIZE / 2],
    top: [rect.left + Math.min(rect.width / 2, 60) - POINTER_SIZE / 2, rect.top - POINTER_SIZE - POINTER_GAP],
    bottom: [rect.left + Math.min(rect.width / 2, 60) - POINTER_SIZE / 2, rect.bottom + POINTER_GAP],
    right: [rect.right + POINTER_GAP, rect.top + rect.height / 2 - POINTER_SIZE / 2],
  };
  const fitsInSlot = ([left, top]) => left >= slot.left + POINTER_GAP && top >= slot.top + POINTER_GAP;
  // The pointer must never hide words: it takes the first side with no text under it.
  const textBoxes = readVisibleTextBoxes(target);
  const isClear = ([left, top]) => !textBoxes.some((box) => box.right - left > 2 && left + POINTER_SIZE - box.left > 2 && box.bottom - top > 2 && top + POINTER_SIZE - box.top > 2);
  const sides = ["left", "top", "bottom", "right"].filter((name) => fitsInSlot(positions[name]));
  const side = sides.find((name) => isClear(positions[name])) || sides[0] || "bottom";
  const [left, top] = positions[side];
  pointer.dataset.side = side;
  pointer.style.transform = `translate(${Math.round(left)}px, ${Math.round(top + window.scrollY)}px)`;
}

// Text boxes near the step target, so the pointer can avoid them. The search stays inside the target's screen to keep it fast.
function readVisibleTextBoxes(target) {
  const area = target.closest(".screen-slot, .intro") || document.body;
  const near = target.getBoundingClientRect();
  const reach = POINTER_SIZE + POINTER_GAP * 2;
  const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const boxes = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim() || target.contains(node)) continue;
    range.selectNodeContents(node);
    for (const box of range.getClientRects()) {
      const isNear = box.right > near.left - reach && box.left < near.right + reach && box.bottom > near.top - reach && box.top < near.bottom + reach;
      if (isNear && isTextOnTop(node, box)) boxes.push(box);
    }
  }
  return boxes;
}

// Text behind a panel or outside its scroll box is not seen, so the pointer may cover it.
function isTextOnTop(node, box) {
  const parent = node.parentElement;
  if (getComputedStyle(parent).visibility === "hidden" || !isElementInView(parent)) return false;
  const topElement = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  return Boolean(topElement && (parent.contains(topElement) || topElement.contains(parent)));
}

// The control counts as visible only inside every scroll box around it.
function isElementInView(element) {
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.bottom < 0 || rect.top > window.innerHeight) return false;
  for (let box = element.parentElement; box && box !== document.body; box = box.parentElement) {
    const style = getComputedStyle(box);
    if (!/(auto|scroll|hidden)/.test(style.overflowY + style.overflowX)) continue;
    const boxRect = box.getBoundingClientRect();
    if (rect.bottom < boxRect.top + 4 || rect.top > boxRect.bottom - 4 || rect.right < boxRect.left || rect.left > boxRect.right) return false;
  }
  return true;
}

window.addEventListener("scroll", () => placeStepPointer(), { capture: true, passive: true });
window.addEventListener("resize", () => placeStepPointer());
// Panels slide in, so the control moves after the first measure.
document.addEventListener("animationend", (event) => { if (!event.target.closest?.(".step-pointer")) placeStepPointer(); }, true);

function advanceStepOnClick(element) {
  const step = readScenarioGuide().steps[state.stepIndex];
  if (!step || !isStepTarget(element, step)) return false;
  state.stepIndex += 1;
  return true;
}

function renderTryLine() {
  const guide = readScenarioGuide();
  const step = guide.steps[state.stepIndex];
  if (step) return `<span class="try-line__label">Step ${state.stepIndex + 1} of ${guide.steps.length}</span><span class="try-line__text">${step.hint}</span>`;
  const isLast = state.scenarioIndex === SCENARIOS.length - 1;
  const next = isLast
    ? '<button type="button" class="try-line__next" data-action="pick-scenario" data-index="0">Back to scenario 1</button>'
    : '<button type="button" class="try-line__next" data-action="next-scenario">Next scenario →</button>';
  return `<span class="try-line__label try-line__label--done">${ICONS.check}Result</span><span class="try-line__text">${guide.result}</span>${next}`;
}

function readTryLine() {
  if (state.view === "before") return "This is Jupid as I tested it on 7 Dec 2026, rebuilt with fictional data. Switch to “After” or “Side by side” to use the concept.";
  const scenario = SCENARIOS[state.scenarioIndex];
  const isHome = state.page === scenario.page;
  if (!isHome) return "You are exploring on your own. The whole concept works: every answer updates every page. “Start over” returns to this scenario.";
  const hints = {
    import: { file1: "Try it: click “Upload the second file”, or drop a file on the dashed area.", dialog: "The import picks your existing account. Click “Import 50 transactions”.", done: "Both files are in one account. Try “Show the 10 waiting”, then the next scenario." }[state.importStep],
    dashboard: state.answers.bluefen ? "Line 1 changed on Schedule C too. Open “Schedule C” in the sidebar, or answer the next questions." : "Try it: click “Answer 1 question”. Jupid's own one-tap card, with the money first.",
    bluefen: state.chats.bluefen ? "Pick an answer on the card, or try another suggestion." : "Try it: pick a suggestion under “Ask Jupid”. Each change is checked against the bank first.",
    orchard: state.checks.orchard ? "The answer changed line 1 on Schedule C. Undo is in the green line." : "Try it: answer the check, or ask how many payments Orchard sent.",
    cvs: (state.chats.cvs || []).length ? "Notes stay notes. The chat answers only about your books." : "Try it: type in the Note field, then pick a suggestion under “Ask Jupid”.",
    taxes: state.checks.caftb ? "The answer changed line 23 on Schedule C." : "Try it: answer the check on the $420 payment.",
    atm: state.answers.atm ? "The row changed in place, and the counter changed. Click “Undo” to try the other answer." : "Try it: pick “Mark it as personal” under “Ask Jupid”.",
    queue: "Try it: answer with 1 or 2, or skip. Each answer shows its effect on Schedule C first.",
    skips: "Try it: click “Skip for now”. The skip says what it costs, and the item stays in a list.",
    human: state.isExpertAsked ? "Sent. The expert sees the payment and your notes." : "Try it: pick “Talk to a tax expert” under “Ask Jupid”.",
    reports: "Compare the Net line with the bank file. Switch to “Profit & Loss” in the sidebar.",
    limit: "The banner counts money. Try “Answer 1 question”, then “What a plan adds”.",
  };
  return hints[scenario.id] || "";
}

function animateCountUp() {
  countUps.forEach((frame) => cancelAnimationFrame(frame));
  countUps = [];
  const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("#screen-after [data-count-to]").forEach((element) => {
    const from = Number(element.dataset.countFrom);
    const to = Number(element.dataset.countTo);
    if (isShotMode || isReducedMotion) {
      element.textContent = formatWholeDollars(to);
      return;
    }
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / COUNT_UP_DURATION_MS);
      element.textContent = formatWholeDollars(from + (to - from) * (1 - (1 - progress) ** 3));
      if (progress < 1) countUps.push(requestAnimationFrame(step));
    };
    element.textContent = formatWholeDollars(from);
    countUps.push(requestAnimationFrame(step));
  });
}

function focusAfterRender(selector) {
  // No scroll on focus: lists and chats keep their own scroll position.
  document.querySelector(`#screen-after ${selector}`)?.focus({ preventScroll: true });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function showDisclaimer() {
  const overlay = document.getElementById("disclaimer");
  focusBeforeDialog = document.activeElement;
  overlay.hidden = false;
  setPageInert(true);
  fitDisclaimerToScreen();
  overlay.querySelector(".disclaimer__accept").focus();
}

// On a small screen every legal statement must show with no scroll, so the font shrinks until the text fits.
const DISCLAIMER_FONT_RANGE = { largestOnPhone: 10.5, largestOnTablet: 13, smallest: 8, step: 0.25 };

function fitDisclaimerToScreen() {
  const dialog = document.querySelector(".disclaimer");
  dialog.style.removeProperty("--disclaimer-font");
  if (!window.matchMedia("(max-width: 899px)").matches) return;
  let fontSize = window.innerWidth >= 600 ? DISCLAIMER_FONT_RANGE.largestOnTablet : DISCLAIMER_FONT_RANGE.largestOnPhone;
  dialog.style.setProperty("--disclaimer-font", `${fontSize}px`);
  while (dialog.scrollHeight > dialog.clientHeight && fontSize > DISCLAIMER_FONT_RANGE.smallest) {
    fontSize -= DISCLAIMER_FONT_RANGE.step;
    dialog.style.setProperty("--disclaimer-font", `${fontSize}px`);
  }
}

window.addEventListener("resize", () => {
  if (!document.getElementById("disclaimer").hidden) fitDisclaimerToScreen();
});

function hideDisclaimer() {
  document.getElementById("disclaimer").hidden = true;
  setPageInert(false);
  if (focusBeforeDialog && focusBeforeDialog !== document.body) focusBeforeDialog.focus();
}

/* ---------- Answers ---------- */

function describeChange(question, option, before, after) {
  const changedLine = Object.keys(after).find((line) => !["3", "5", "7", "28", "29", "31"].includes(line) && Math.round(after[line]) !== Math.round(before[line]));
  if (!changedLine) return { text: `${question.name || "Saved"}: ${option.label.toLowerCase()}. Not on Schedule C.`, line: null };
  const delta = after[changedLine] - before[changedLine];
  return { text: `${question.name || "Saved"}: ${option.label.toLowerCase()}. Line ${changedLine}: ${formatWholeDollars(before[changedLine])} → ${formatWholeDollars(after[changedLine])} (${formatWholeDollars(delta, { hasSign: true })}).`, line: changedLine };
}

function applyAnswer(kind, questionId, optionKey, { panel = null } = {}) {
  const list = kind === "check" ? CHECKS : QUESTIONS;
  const question = list.find((item) => item.id === questionId);
  const option = question.options.find((item) => item.key === optionKey);
  const before = calculateSchedule(TRANSACTIONS, readConceptSort).values;
  const store = kind === "check" ? state.checks : state.answers;
  state.history.push({ kind, id: questionId, previous: store[questionId], wasSkipped: state.skipped[questionId] });
  store[questionId] = optionKey;
  delete state.skipped[questionId];
  if (state.queueFocus === questionId) state.queueFocus = null;
  const after = calculateSchedule(TRANSACTIONS, readConceptSort).values;
  state.lastChange = { ...describeChange(question, option, before, after), panel: panel ?? state.panel };
}

function undoLast() {
  if (state.chats.bluefenChoice === "move") {
    state.chats.bluefenChoice = null;
    state.answers.bluefen = "client";
    state.lastChange = null;
    return;
  }
  const last = state.history.pop();
  if (!last) return;
  const store = last.kind === "check" ? state.checks : state.answers;
  if (last.previous === undefined) delete store[last.id];
  else store[last.id] = last.previous;
  if (last.wasSkipped) state.skipped[last.id] = true;
  state.lastChange = null;
}

/* ---------- Events ---------- */

const ACTIONS = {
  "show-recording": showRecording,
  "hide-recording": hideRecording,
  "not-in-demo": () => showToast(NOT_IN_DEMO),
  "accept-disclaimer": hideDisclaimer,
  "show-disclaimer": showDisclaimer,
  "toggle-menu": () => { state.isMenuOpen = !state.isMenuOpen; renderFrame(); if (state.isMenuOpen) document.querySelector(".scenario-menu__item.is-current")?.focus(); },
  "pick-scenario": (element) => { startScenario(Number(element.dataset.index)); document.querySelector('[data-action="toggle-menu"]').focus(); },
  "previous-scenario": () => startScenario(Math.max(0, state.scenarioIndex - 1)),
  "next-scenario": () => startScenario(Math.min(SCENARIOS.length - 1, state.scenarioIndex + 1)),
  "start-over": () => { startScenario(state.scenarioIndex, { isQuiet: true }); showToast("Started over. This scenario is back to the state of my test."); },
  go: (element) => {
    state.page = element.dataset.page;
    state.panel = null;
    if (element.dataset.filter) state.filter = element.dataset.filter;
    // A link inside the page leads to what it names, so the open questions must not cover it. The sidebar keeps them open.
    if (!element.classList.contains("nav-item")) state.drawer = null;
    state.lastChange = null;
    render();
    focusAfterRender(`.nav-item[data-page="${state.page}"]`);
  },
  "toggle-drawer": () => {
    state.drawer = state.drawer ? null : "queue";
    if (!state.queueRound) state.drawerTab = "ask";
    render(); focusAfterRender(state.drawer ? ".drawer .answer, .drawer .tabs__tab, .drawer .chat-form__input" : ".talk-button");
  },
  "close-drawer": () => { state.drawer = null; state.queueRound = null; state.drawerTab = "ask"; render(); focusAfterRender(".talk-button"); },
  "drawer-tab": (element) => { state.drawerTab = element.dataset.tab; render(); focusAfterRender(`.tabs__tab[data-tab="${state.drawerTab}"]`); },
  "open-queue": (element) => {
    state.drawer = "queue";
    state.drawerTab = "queue";
    state.queueFocus = element.dataset.question || null;
    startQueueRound(state.queueFocus);
    render();
    focusAfterRender(".drawer .answer");
  },
  answer: (element) => {
    const questionId = element.dataset.question;
    applyAnswer("question", questionId, element.dataset.option);
    if (element.dataset.also) state.answers[element.dataset.also] = element.dataset.option;
    render({ shouldAnimate: true });
    focusAfterRender(state.drawer ? ".drawer .answer, .drawer .change-line .text-link" : ".change-line .text-link");
  },
  "answer-check": (element) => {
    applyAnswer("check", element.dataset.question, element.dataset.option);
    render({ shouldAnimate: true });
    focusAfterRender(".change-line .text-link");
  },
  skip: (element) => {
    const question = QUESTIONS.find((item) => item.id === element.dataset.question);
    state.skipped[question.id] = true;
    if (state.queueFocus === question.id) state.queueFocus = null;
    state.lastChange = null;
    render();
    showToast(`Skipped. ${formatWholeDollars(readQuestionValue(question))} stays off Schedule C until you answer.`);
    focusAfterRender(".drawer .answer");
  },
  unskip: (element) => { delete state.skipped[element.dataset.question]; state.queueFocus = element.dataset.question; render(); focusAfterRender(".drawer .answer"); },
  "undo-last": () => { undoLast(); render(); showToast("Undone."); focusAfterRender(".answer, .is-live"); },
  reopen: (element) => {
    const id = element.dataset.question;
    state.history.push({ kind: "question", id, previous: state.answers[id] });
    delete state.answers[id];
    state.lastChange = null;
    render();
    focusAfterRender(".side-panel .answer");
  },
  "open-panel": (element) => {
    const value = element.dataset.panel;
    state.panel = Number.isNaN(Number(value)) ? value : Number(value);
    state.lastChange = null;
    render();
    focusAfterRender(".side-panel .icon-button");
  },
  "close-panel": () => { state.panel = null; render(); },
  "set-filter": (element) => { state.filter = element.dataset.filter; state.panel = null; render(); focusAfterRender(`[data-filter="${state.filter}"]`); },
  "set-year": (element) => { state.year = element.dataset.year; render(); focusAfterRender(`[data-year="${state.year}"]`); },
  "report-view": (element) => { state.reportView = element.dataset.viewMode; render(); focusAfterRender(`[data-view-mode="${state.reportView}"]`); },
  "ask-bluefen": (element) => { state.chats.bluefen = element.dataset.topic; state.chats.bluefenChoice = null; state.chats.bluefenText = null; state.chats.bluefenUnmatched = null; render(); focusAfterRender(".change-card .is-live"); },
  "bluefen-choice": (element) => {
    const choice = element.dataset.choice;
    state.chats.bluefenChoice = choice;
    if (choice === "move") {
      const before = calculateSchedule(TRANSACTIONS, readConceptSort).values;
      state.answers.bluefen = "other";
      const after = calculateSchedule(TRANSACTIONS, readConceptSort).values;
      state.lastChange = { ...describeChange(QUESTIONS[0], QUESTIONS[0].options[1], before, after), panel: "bluefen" };
    }
    render({ shouldAnimate: true });
    focusAfterRender(".change-card .text-link, .prompt-chip");
  },
  "ask-panel": (element) => {
    const key = `panel-${element.dataset.panel}`;
    const asked = state.chats[key] || [];
    if (!asked.includes(element.dataset.topic)) state.chats[key] = [...asked, element.dataset.topic];
    render();
    focusAfterRender(".side-panel .change-card .is-live, .side-panel .prompt-chip");
  },
  "ask-row": (element) => {
    const key = `row${element.dataset.row}`;
    const asked = state.chats[key] || [];
    if (!asked.includes(element.dataset.topic)) state.chats[key] = [...asked, element.dataset.topic];
    render();
    focusAfterRender(".side-panel .change-card .is-live, .side-panel .prompt-chip");
  },
  "ask-global": (element) => {
    const asked = state.chats.global || [];
    if (!asked.includes(element.dataset.topic)) state.chats.global = [...asked, element.dataset.topic];
    render();
    focusAfterRender(".drawer .change-card .is-live, .drawer .prompt-chip");
  },
  "note-open": (element) => { state.noteEditing = element.dataset.note; state.noteSaved = null; render(); focusAfterRender(".note-field__input"); },
  "note-cancel": () => { state.noteEditing = null; render(); },
  "note-save": (element) => {
    const key = element.dataset.note;
    state.notes[key] = document.getElementById(`note-${key}`).value.trim();
    state.noteEditing = null;
    state.noteSaved = key;
    render();
    focusAfterRender(`[data-action="note-open"][data-note="${key}"]`);
  },
  "send-expert": () => { state.isExpertAsked = true; render(); showToast("Sent to a tax expert (demo: nothing is sent)."); },
  "import-next": () => { state.importStep = "dialog"; render(); focusAfterRender('[data-action="import-finish"]'); },
  "import-cancel": () => { state.importStep = "file1"; render(); },
  "import-finish": () => { state.importStep = "done"; render(); focusAfterRender(".import-status .button"); },
  "choose-plan": () => { state.isPlanChosen = true; render(); showToast("Demo only: nothing is bought."); },
  "undo-plan": () => { state.isPlanChosen = false; render(); },
};

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest("button[data-view]");
  if (viewButton) {
    state.view = viewButton.dataset.view;
    render();
    return;
  }
  const isStepDone = advanceStepOnClick(event.target);
  const actionElement = event.target.closest("[data-action]");
  if (actionElement && ACTIONS[actionElement.dataset.action]) {
    ACTIONS[actionElement.dataset.action](actionElement);
    if (isStepDone) { renderFrame(); applyStepGlow(); }
    return;
  }
  if (isStepDone) { renderFrame(); applyStepGlow(); }
  if (state.isMenuOpen && !event.target.closest(".scenario-picker")) {
    state.isMenuOpen = false;
    renderFrame();
  }
});

// "Talk to a human" got "look for Help" in my test, so every chat knows the tax-expert answer.
function readChatTopics(chatKey) {
  return [...new Set([...readSuggestedTopics(chatKey), "human"])];
}

function readSuggestedTopics(chatKey) {
  if (chatKey === "global") return Object.keys(ASK_PROMPTS).filter((topic) => topic !== "resolve");
  if (chatKey === "bluefen" && state.answers.bluefen === "client") return Object.keys(STORY_PROMPTS);
  if (chatKey.startsWith("row")) return (ROW_PROMPTS[chatKey.slice(3)] || []).map((prompt) => prompt.topic);
  return (PANEL_PROMPTS[chatKey.replace(/^panel-/, "")] || []).map((prompt) => prompt.topic);
}

function sendChatMessage(chatKey, text) {
  const topic = matchTopic(text, readChatTopics(chatKey));
  // A typed message that matches the glowing chip counts as that step.
  const chip = topic && document.querySelector(`#screen-after [data-topic="${topic}"][data-action^="ask-"]`);
  const isStepDone = chip ? advanceStepOnClick(chip) : false;
  if (chatKey === "bluefen" && state.answers.bluefen === "client") {
    if (topic && topic !== "human") Object.assign(state.chats, { bluefen: topic, bluefenText: text, bluefenChoice: null, bluefenUnmatched: null });
    else state.chats.bluefenUnmatched = { text, topic };
  } else {
    const entries = state.chats[chatKey] || [];
    state.chats[chatKey] = [...entries, { text, topic }];
  }
  render();
  if (isStepDone) { renderFrame(); applyStepGlow(); }
  focusAfterRender(`#chat-${chatKey}`);
}

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-chat]");
  if (!form) return;
  event.preventDefault();
  const text = form.elements.message.value.trim();
  if (text) sendChatMessage(form.dataset.chat, text);
});

document.addEventListener("keydown", (event) => {
  const isDisclaimerOpen = !document.getElementById("disclaimer").hidden;
  if (event.key === "Escape") {
    if (!document.getElementById("recording-viewer").hidden) hideRecording();
    else if (isDisclaimerOpen) hideDisclaimer();
    else if (state.isMenuOpen) { state.isMenuOpen = false; renderFrame(); document.querySelector('[data-action="toggle-menu"]').focus(); }
    else if (state.drawer) ACTIONS["close-drawer"]();
    else if (state.panel !== null) ACTIONS["close-panel"]();
    return;
  }
  if (isDisclaimerOpen || event.target.closest?.("input, textarea, select") || event.metaKey || event.ctrlKey || event.altKey || state.view === "before") return;
  // Jupid's own question cards answer with number keys. WCAG 2.1.4: a one-key shortcut works only while focus is in the card or its panel.
  const card = event.target.closest?.("[data-question-card]") || event.target.closest?.("#screen-after .drawer, #screen-after .side-panel")?.querySelector("[data-question-card]");
  const answer = card?.querySelectorAll(".answer")[Number(event.key) - 1];
  if (answer) answer.click();
});

document.getElementById("hints-toggle").addEventListener("change", (event) => {
  state.isHintsOn = event.target.checked;
  renderFrame();
});

window.addEventListener("hashchange", () => {
  const index = SCENARIOS.findIndex((scenario) => scenario.id === window.location.hash.slice(1));
  if (index >= 0 && index !== state.scenarioIndex) startScenario(index);
});

/* ---------- Start ---------- */

if (isShotMode) document.body.classList.add("is-shot");
document.getElementById("hints-toggle").checked = state.isHintsOn;
const startIndex = SCENARIOS.findIndex((scenario) => scenario.id === window.location.hash.slice(1));
startScenario(startIndex >= 0 ? startIndex : 0, { isQuiet: true });
// Screenshot option: &steps=N plays the first N guided steps, so an image can show the fix.
for (let step = 0; step < Number(params.get("steps") || 0); step += 1) document.querySelector("#screen-after .is-step")?.click();
if (isShotMode) setTimeout(() => document.activeElement?.blur(), 0);
// Max's rule: the disclaimer shows on every start, on every device. Only screenshot mode skips it.
if (!isShotMode) showDisclaimer();
