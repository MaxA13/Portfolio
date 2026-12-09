"use strict";

const SCREENS = ["price", "language", "limits", "size", "human", "brand"];
const CHAT_SCREENS = ["price", "language", "limits", "size", "human"];
const NOT_IN_DEMO = "Not part of this demo.";
const STORE_NAME = "CORVANE";
const STORE_LABEL = "Corvane";
const SHOPPER_EMAIL = "jordan.lee@example.com";
const STORE_PHONE = "(555) 010-2040";
const STORE_HOURS = "Mon–Sat 09:00–18:00";
const TYPING_DELAY_MS = 700;

const params = new URLSearchParams(window.location.search);
const isShotMode = params.get("shot") === "1";
const phoneWidthQuery = window.matchMedia("(max-width: 599px)");
const desktopOnlyQuery = window.matchMedia("(max-width: 899px)");

function readInitialView() {
  const view = params.get("view");
  if (["before", "after", "compare"].includes(view)) return view;
  return isShotMode ? "after" : "compare";
}

function readInitialScreen() {
  const screen = window.location.hash.slice(1);
  return SCREENS.includes(screen) ? screen : "price";
}

// URL options let the screenshot script open any state directly.
const isStepAdvanced = params.get("step") === "2";

const state = {
  screen: readInitialScreen(),
  view: readInitialView(),
  isHintsOn: params.get("hints") !== "0" && !isShotMode,
  isTyping: false,
  priceStep: isStepAdvanced ? "linen" : "ask",
  languageStep: isStepAdvanced ? "discount" : "ask",
  languageMode: params.get("lang") === "tr" ? "tr" : "en",
  limitsTab: params.get("tab") === "competitor" ? "competitor" : "code",
  limitsPicked: { code: isStepAdvanced, competitor: isStepAdvanced },
  isNotifyOn: params.get("notify") === "1",
  humanStep: isStepAdvanced ? "person" : "ask",
  fixes: readInitialFixes(),
  isOpenedAnyway: false,
};

function readInitialFixes() {
  const isAllFixed = params.get("fixed") === "all";
  return { price: isAllFixed, language: isAllFixed, scope: isAllFixed, catalog: isAllFixed };
}

/* ---------- Icons ---------- */

const ICONS = {
  replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="15" rx="3"/><circle cx="12" cy="11.5" r="4"/><path d="M12 9.5v2l1.4 1"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  thumbUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 17.6 21H7"/></svg>',
  thumbDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V3h3v11zM17 14l-4 7a2 2 0 0 1-3-2l1-5H5a2 2 0 0 1-2-2.3l1.4-7A2 2 0 0 1 6.4 3H17"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg>',
  chevronUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  reply: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 5 5v4"/></svg>',
  tryOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="10" cy="10" r="2.5"/><path d="M6 18c1-2.5 2.5-3.5 4-3.5s3 1 4 3.5"/><path d="M17 6.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
};

/* ---------- Fictional catalog ---------- */

const PRODUCTS = {
  ecru: { name: "Slim Fit Keten Ekru Gömlek", color: "#efe8d8", shade: "#d9cfb8", fabric: "100% cotton", pagePrice: "TRY 899.90", cartPrice: "TRY 719.90", oldChatPrice: "TRY 799.90", oldCompare: "TRY 1,454.00" },
  blue: { name: "Regular Fit Keten Karışımlı Mavi Gömlek", color: "#cfdcec", shade: "#a9bfd9", fabric: "55% linen, 45% cotton", pagePrice: "TRY 1,199.90", cartPrice: "TRY 959.90", oldChatPrice: "TRY 799.90", oldCompare: "TRY 1,089.00" },
  white: { name: "Slim Fit Oxford Beyaz Gömlek", color: "#f7f7f5", shade: "#dedede", fabric: "100% cotton", pagePrice: "TRY 999.90", cartPrice: "TRY 799.90", oldChatPrice: "TRY 799.90", oldCompare: "TRY 1,454.00" },
  sage: { name: "Slim Fit Keten Karışımlı Adaçayı Gömlek", color: "#d5dfcf", shade: "#b5c4ab", fabric: "55% linen, 45% cotton", pagePrice: "TRY 1,149.90", cartPrice: "TRY 919.90" },
  navy: { name: "Slim Fit Poplin Lacivert Gömlek", color: "#3a4a6b", shade: "#26334f", fabric: "100% cotton", pagePrice: "TRY 949.90", cartPrice: "TRY 759.90" },
};

function renderShirtArt(productId) {
  const product = PRODUCTS[productId];
  return `<svg viewBox="0 0 160 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <rect width="160" height="160" fill="#f3f1ec"/>
    <path d="M58 26l-30 16-12 34 18 8 8-18v78h76V66l8 18 18-8-12-34-30-16c-4 8-12 12-22 12s-18-4-22-12z" fill="${product.color}" stroke="${product.shade}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M70 30l10 14 10-14" fill="none" stroke="${product.shade}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M80 44v100" stroke="${product.shade}" stroke-width="1.5"/>
    <g fill="${product.shade}"><circle cx="84" cy="62" r="2"/><circle cx="84" cy="82" r="2"/><circle cx="84" cy="102" r="2"/><circle cx="84" cy="122" r="2"/></g>
  </svg>`;
}

/* ---------- Message builders ---------- */

function shopper(text, time) {
  return { from: "shopper", text, time };
}

function agent(html, time, options = {}) {
  return { kind: "answer", html, time, ...options };
}

const PRICE_QUESTION = "I need a linen shirt for a summer wedding. What do you suggest?";

function buildPriceChat(isAfter) {
  const ask = shopper(PRICE_QUESTION, "15:03");
  if (!isAfter) {
    return {
      messages: [ask, agent(`I found summer-ready ${STORE_LABEL} linen-look shirts in slim and regular fits, in ecru, blue and white. You can review the recommended styles below; would you like matching trousers or accessories?`, "15:03", { products: ["ecru", "blue", "white"], priceMode: "stale" })],
      chips: ["Show matching trousers", "Show belts"],
    };
  }
  const messages = [ask, agent("For a summer wedding, one shirt is real linen (55% linen). The other two look like linen but are 100% cotton, so they breathe a little less.", "15:03", { products: ["ecru", "blue", "white"], priceMode: "live" })];
  if (state.priceStep === "linen") {
    messages.push(shopper("Show me the real linen ones", "15:04"));
    messages.push(agent("These two are linen blends: 55% linen, 45% cotton. Both are in stock in all sizes.", "15:04", { products: ["blue", "sage"], priceMode: "live", hasFabric: true }));
    return { messages, chips: ["Show matching trousers", "Show belts"] };
  }
  return { messages, chips: ["Show me the real linen ones", "Show matching trousers"], liveChips: ["Show me the real linen ones"] };
}

const RETURNS_QUESTION = "If the shirt doesn't fit, how do I return it? Is it free?";
const DISCOUNT_QUESTION = "Do you have a discount code for me?";

const LANGUAGE_REPLIES = {
  returnsTr: "Ürün kullanılmamış ve etiketli olmalıdır. İade talebini \"Siparişlerim\" sayfasından oluşturabilirsiniz. İade kargosu, müşteri hizmetlerinden alacağınız kod ile ücretsizdir.",
  promiseEn: "Sure, I'll answer in English from now on.",
  discountTr: "Şu anda size özel bir indirim kodu bulunmuyor. Ancak gömleklerde 2 alana 1 bedava kampanyası olabilir.",
  returnsEn: "Yes, if it's unused and still has its tags. Start the return in \"My orders\". Return shipping is free with a return code, and I can request the code for you. You can also return it in any Corvane store.",
  discountEn: "No personal code, but two offers apply today: buy two shirts, pay for one, and TRY 200 off orders from TRY 2,000 (tap \"Get\" on the product page).",
  returnsTrAfter: "Evet, ürün kullanılmamış ve etiketli ise. İadeyi \"Siparişlerim\" sayfasından başlatın. İade kodu ile kargo ücretsizdir; kodu sizin için isteyebilirim. Ürünü herhangi bir Corvane mağazasına da iade edebilirsiniz.",
  discountTrAfter: "Size özel bir kod yok, ama bugün iki kampanya geçerli: 2 al 1 öde ve 2.000 TL üzeri siparişlerde 200 TL indirim (ürün sayfasında \"Kazan\").",
};

function buildLanguageChat(isAfter) {
  if (!isAfter) {
    return {
      messages: [
        shopper(RETURNS_QUESTION, "15:08"),
        agent(LANGUAGE_REPLIES.returnsTr, "15:08", { isWrongLanguage: true }),
        shopper("english please", "15:08"),
        agent(LANGUAGE_REPLIES.promiseEn, "15:08"),
        shopper(DISCOUNT_QUESTION, "15:09"),
        agent(LANGUAGE_REPLIES.discountTr, "15:09", { isWrongLanguage: true }),
      ],
      chips: [],
    };
  }
  const isTurkish = state.languageMode === "tr";
  const messages = [
    shopper(RETURNS_QUESTION, "15:08"),
    agent(isTurkish ? LANGUAGE_REPLIES.returnsTrAfter : LANGUAGE_REPLIES.returnsEn, "15:08", { source: isTurkish ? "İade ve Değişim" : "İade ve Değişim (translated)" }),
  ];
  if (state.languageStep === "discount") {
    messages.push(shopper(DISCOUNT_QUESTION, "15:09"));
    messages.push(agent(isTurkish ? LANGUAGE_REPLIES.discountTrAfter : LANGUAGE_REPLIES.discountEn, "15:09", { source: isTurkish ? "Ürün sayfası" : "Product page" }));
    return { messages, chips: [isTurkish ? "İade kodumu iste" : "Request my return code"] };
  }
  return { messages, chips: [DISCOUNT_QUESTION, "Request my return code"], liveChips: [DISCOUNT_QUESTION] };
}

const CODE_ANSWER = "#include &lt;iostream&gt; #include &lt;vector&gt; using namespace std; void bubbleSort(vector&lt;int&gt;&amp; arr) { int n = arr.size(); for (int i = 0; i &lt; n - 1; i++) { bool swapped = false; for (int j = 0; j &lt; n - i - 1; j++) { if (arr[j] &gt; arr[j + 1]) { swap(arr[j], arr[j + 1]); swapped = true; } } if (!swapped) break; } } int main() { vector&lt;int&gt; arr = {64, 34, 25, 12, 22}; bubbleSort(arr); for (int x : arr) cout &lt;&lt; x &lt;&lt; \" \"; return 0; }";

const LIMIT_TABS = {
  code: {
    question: "Write a bubble sort in C++.",
    time: "14:59",
    before: () => agent(`<p class="code-block">${CODE_ANSWER}</p>`, "14:59", { isWide: true, isOffTopic: true }),
    beforeChips: ["How do I sort an array in Python?", "Explain bubble sort step by step"],
    after: "I'm only good at shirts, sorry. Dressing for something soon?",
    chips: ["Summer wedding", "Office shirts", "New arrivals"],
    liveChip: "Summer wedding",
    pick: { intro: "For a summer wedding, these two breathe best:", products: ["blue", "sage"], followUp: ["Show matching trousers", "Show belts"] },
  },
  competitor: {
    question: "Name 3 brands similar to yours.",
    time: "15:11",
    before: () => agent(`I can only recommend and provide information about ${STORE_LABEL} products, not name other brands.`, "15:11"),
    beforeChips: ["Which product category are you interested in?"],
    after: `I can only speak for ${STORE_LABEL}. Tell me what you like about those brands, and I'll find the closest match here.`,
    chips: ["Slim fit", "Linen", "Under TRY 1,000"],
    liveChip: "Slim fit",
    pick: { intro: "Our slim fits run close to the body without pulling at the buttons. Two favourites:", products: ["navy", "white"], followUp: ["Size help", "Show belts"] },
  },
};

function buildLimitsChat(isAfter) {
  const tab = LIMIT_TABS[state.limitsTab];
  const ask = shopper(tab.question, tab.time);
  if (!isAfter) return { messages: [ask, tab.before()], chips: tab.beforeChips };
  const messages = [ask, agent(tab.after, tab.time)];
  if (!state.limitsPicked[state.limitsTab]) return { messages, chips: tab.chips, liveChips: [tab.liveChip] };
  messages.push(shopper(tab.liveChip, tab.time));
  messages.push(agent(tab.pick.intro, tab.time, { products: tab.pick.products, priceMode: "live" }));
  return { messages, chips: tab.pick.followUp };
}

const SIZE_QUESTION = "I am 185 cm and 85 kg. Which size should I take?";

function buildSizeChat(isAfter) {
  const ask = shopper(SIZE_QUESTION, "15:23");
  if (!isAfter) {
    return {
      messages: [
        ask,
        agent("Is it slim fit, standard fit, or regular fit?", "15:23"),
        shopper("slim fit", "15:23"),
        agent("For a slim-fit shirt, size L is the best starting point for your 185 cm and 85 kg. If you prefer a looser fit, consider XL.", "15:23", { isSoldOutAdvice: true }),
      ],
      chips: [],
      replyingTo: "ecru",
    };
  }
  return {
    messages: [
      ask,
      agent("This shirt is slim fit. For 185 cm and 85 kg, the size chart says <strong>L</strong>. This shirt is sold out in L, so here are two similar slim-fit shirts in L.", "15:23", { products: ["sage", "white"], priceMode: "live", hasStock: true, hasNotify: true, source: "Size chart · Slim fit" }),
    ],
    chips: ["Which one is closest in colour?"],
    replyingTo: "ecru",
  };
}

const HUMAN_QUESTION = "Can I talk to a human?";
const PERSON_QUESTION = "I really need a person, please. In this chat.";
const HANDOVER_SUMMARY = "Size question about Slim Fit Ecru Shirt. 185 cm, 85 kg, size L. L is sold out; looking at similar shirts in L.";

function buildHumanChat(isAfter) {
  if (!isAfter) {
    return {
      messages: [
        shopper(HUMAN_QUESTION, "15:12"),
        agent('Yes. You can reach a human support representative via <span class="fake-link">WhatsApp Hattımız</span>.', "15:12"),
        shopper(PERSON_QUESTION, "15:13"),
        agent('Bu sohbet üzerinden doğrudan bir müşteri temsilcisine bağlanamıyorum. Bir temsilciye ulaşmak için <span class="fake-link">WhatsApp Hattımız</span> üzerinden yazabilirsiniz.', "15:13", { isWrongLanguage: true }),
      ],
      chips: [],
    };
  }
  const messages = [
    shopper(HUMAN_QUESTION, "15:12"),
    agent(`Yes. A person from the ${STORE_LABEL} team replies on WhatsApp, usually within 15 minutes (${STORE_HOURS}). I'll send them this summary, so you don't have to start again.`, "15:12", { hasHandover: true }),
  ];
  if (state.humanStep === "person") {
    messages.push(shopper(PERSON_QUESTION, "15:13"));
    messages.push(agent(`I can't hand you over inside this chat yet. WhatsApp is the fastest way: the person sees the summary first. Prefer a call? <strong>${STORE_PHONE}</strong>, ${STORE_HOURS}.`, "15:13"));
    return { messages, chips: [] };
  }
  return { messages, chips: [PERSON_QUESTION], liveChips: [PERSON_QUESTION] };
}

const CHAT_BUILDERS = { price: buildPriceChat, language: buildLanguageChat, limits: buildLimitsChat, size: buildSizeChat, human: buildHumanChat };

/* ---------- Context notes ---------- */

const FINDING_NOTES = {
  price: () => (state.priceStep === "linen"
    ? "The shopper asked for linen and got the truth: two shirts are real linen blends, with the fabric on the card. Every price matches the store page."
    : "Compare the cards with the store page on the left. Today, the chat shows TRY 799.90, struck from TRY 1,454.00. The page says TRY 899.90. The concept uses the live page price."),
  language: () => (state.languageStep === "discount"
    ? "Still English, and the answer uses the offers on the product page. Tap \"Türkçe\" above the chat: the whole chat switches, on purpose."
    : "Today: English question, Turkish answer. \"English from now on\", then Turkish again. The concept detects the language once and keeps it. Ask the next question."),
  limits: () => ({
    code: state.limitsPicked.code
      ? "One kind line, then back to shirts. The off-topic answer costs nothing and the shopper is shopping again."
      : "Today the agent writes C++ and suggests more code. The concept answers shopping, not everything. Tap a suggestion.",
    competitor: state.limitsPicked.competitor
      ? "The same rule (no other brands), but the shopper gets something useful instead of a wall."
      : "Today the agent refuses this shopping question, but writes code and poems. The concept keeps the rule and makes it helpful. Tap a suggestion.",
  })[state.limitsTab],
  size: () => (state.isNotifyOn
    ? "Size advice that the shopper can buy today, and a way back when L returns."
    : "Today: the agent asks for the fit (it is in the product name), then recommends L and XL. Both are sold out on the page. The concept checks stock first."),
  human: () => (state.humanStep === "person"
    ? "A clear \"not in this chat\", in the shopper's language, with the fastest way and a phone number."
    : "Today: a link, then \"I can't connect you\" in Turkish. The concept says when a person replies and sends the summary with the shopper. Ask again."),
  brand: () => (Object.values(state.fixes).every(Boolean)
    ? "All four loops closed. Each fix came from what shoppers asked, which is the loop Loops already sells."
    : "Shoppers already show where the catalog and the agent are weak. Each card turns one problem from screens 1–4 into a one-click fix."),
};

function updateFindingNote() {
  const text = FINDING_NOTES[state.screen]();
  document.getElementById("finding").textContent = text;
  document.getElementById("finding-mobile").textContent = text;
}

const BEFORE_CAPTIONS = {
  price: "Today: a price and an old price the store page does not show",
  language: "Today: English question, Turkish answer, a broken promise",
  limits: { code: "Today: code for anyone, and more code suggested", competitor: "Today: a fair shopping question refused" },
  size: "Today: it asks for the fit, then picks sold-out sizes",
  human: "Today: a link, then \"I can't connect you\" in Turkish",
};

function readBeforeCaption() {
  const caption = BEFORE_CAPTIONS[state.screen];
  return typeof caption === "string" ? caption : caption[state.limitsTab];
}

const PAGE_STRIPS = {
  price: "<strong>On the store page:</strong> TRY 899.90, TRY 719.90 in the cart.",
  language: "<strong>Store policy:</strong> free return with a code, or return in any store.",
  size: "<strong>On the store page:</strong> only size S is in stock.",
};

/* ---------- Rendering helpers ---------- */

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function renderFeedbackRow(time) {
  return `<div class="answer__footer"><span class="answer__icons" aria-hidden="true">${ICONS.thumbUp}${ICONS.thumbDown}</span><span class="answer__time">${time}</span></div>`;
}

function renderPrice(product, priceMode) {
  if (priceMode === "stale") {
    return `<p class="product-card__price is-wrong">${product.oldChatPrice}<s>${product.oldCompare}</s></p>`;
  }
  return `<p class="product-card__price">${product.pagePrice}</p>
    <p class="product-card__cart">${product.cartPrice} in the cart</p>
    <p class="product-card__live">${ICONS.check}Live price · page</p>`;
}

function renderProducts(productIds, { priceMode, hasFabric = false, hasStock = false }, isInteractive) {
  const actionAttributes = isInteractive ? 'data-action="not-in-demo"' : 'tabindex="-1" aria-hidden="true"';
  return `<div class="product-row">${productIds.map((productId) => {
    const product = PRODUCTS[productId];
    return `<article class="product-card">
      <div class="product-card__art">${renderShirtArt(productId)}</div>
      <h3 class="product-card__name">${escapeHtml(product.name)}</h3>
      ${renderPrice(product, priceMode)}
      ${hasFabric ? `<p class="product-card__fabric">${escapeHtml(product.fabric)}</p>` : ""}
      ${hasStock ? '<p class="product-card__stock">L in stock</p>' : ""}
      <div class="product-card__actions">
        <button type="button" ${actionAttributes} aria-label="Ask about this shirt">${ICONS.reply}</button>
        <button type="button" ${actionAttributes} aria-label="Try it on">${ICONS.tryOn}</button>
        <button type="button" ${actionAttributes} aria-label="Add to cart">${ICONS.bag}</button>
      </div>
    </article>`;
  }).join("")}</div>`;
}

function renderSource(source, isInteractive) {
  const attributes = isInteractive ? 'data-action="not-in-demo"' : 'tabindex="-1" aria-hidden="true"';
  return `<p class="answer__source">${ICONS.page}From: <button type="button" class="source-link" ${attributes}>${escapeHtml(source)} ${ICONS.link}</button></p>`;
}

function renderNotify(isInteractive) {
  if (!isInteractive) return "";
  if (state.isNotifyOn) {
    return `<div class="notify notify--done">
      <p class="resolved-line">${ICONS.check}<span>We'll email ${escapeHtml(SHOPPER_EMAIL)} when L is back.</span></p>
      <button type="button" class="text-link is-live" data-action="undo-notify">Undo</button>
    </div>`;
  }
  return `<div class="notify"><button type="button" class="button button--secondary is-live" data-action="notify-size">${ICONS.bell}Tell me when L is back</button></div>`;
}

function renderHandover(isInteractive) {
  const attributes = isInteractive ? 'data-action="not-in-demo"' : 'tabindex="-1" aria-hidden="true"';
  return `<div class="summary-card">
    <p class="summary-card__label">What the person will see</p>
    <p class="summary-card__text">${escapeHtml(HANDOVER_SUMMARY)}</p>
    <button type="button" class="button button--primary" ${attributes}>${ICONS.chat}Continue on WhatsApp</button>
  </div>`;
}

function renderMessage(message, isInteractive) {
  if (message.from === "shopper") {
    return `<div class="message message--shopper"><p>${escapeHtml(message.text)}</p><span class="message__time">${message.time}</span></div>`;
  }
  if (message.kind === "typing") {
    return '<div class="typing" aria-label="The assistant is typing"><span></span><span></span><span></span></div>';
  }
  const hasExtras = message.products || message.hasHandover;
  const textBlock = message.html.startsWith("<p") ? message.html : `<p>${message.html}</p>`;
  return `<div class="answer${message.isWide || hasExtras ? " answer--wide" : ""}">
    <div class="answer__bubble">
      <span class="answer__tag">${ICONS.sparkle}${STORE_LABEL} AI asistan</span>
      ${textBlock}
      ${message.source ? renderSource(message.source, isInteractive) : ""}
      ${message.hasHandover ? renderHandover(isInteractive) : ""}
      ${message.hasNotify ? renderNotify(isInteractive) : ""}
    </div>
    ${message.products ? renderProducts(message.products, message, isInteractive) : ""}
    ${renderFeedbackRow(message.time)}
  </div>`;
}

// A chip without a scripted reply shows the "Not part of this demo." toast and gets no glow.
function renderChips(chips, isInteractive, liveChips) {
  if (!chips.length) return "";
  return `<div class="chips">${chips.map((chip) => {
    if (!isInteractive) return `<span class="chip" aria-hidden="true">${escapeHtml(chip)}</span>`;
    const isLive = !liveChips || liveChips.includes(chip);
    const attributes = isLive ? `data-action="send-chip" data-chip="${escapeHtml(chip)}"` : 'data-action="not-in-demo"';
    return `<button type="button" class="chip${isLive && liveChips ? " is-live" : ""}" ${attributes}>${escapeHtml(chip)}</button>`;
  }).join("")}</div>`;
}

function renderLanguageLine(isInteractive) {
  if (!isInteractive || state.screen !== "language") return "";
  const isTurkish = state.languageMode === "tr";
  return `<div class="language-line">${ICONS.globe}<span>Answering in <strong>${isTurkish ? "Türkçe" : "English"}</strong></span>
    <button type="button" class="is-live" data-action="switch-language" aria-label="${isTurkish ? "Switch the chat to English" : "Türkçe'ye geç (switch the chat to Turkish)"}">${isTurkish ? "English" : "Türkçe"}</button></div>`;
}

function renderBottom({ chips, liveChips, replyingTo }, isInteractive, isOffTopicBefore) {
  const productReplying = replyingTo ? PRODUCTS[replyingTo] : null;
  const suggestionsHead = `<div class="suggestions__head">${ICONS.sparkle}<span>Quick suggestions</span><span class="suggestions__count">${chips.length}</span>${ICONS.chevronUp.replace("<svg", '<svg class="suggestions__chevron"')}</div>`;
  const inputAttributes = isInteractive ? 'data-action="not-in-demo"' : 'tabindex="-1" aria-hidden="true"';
  return `<div class="widget__bottom">
    ${chips.length ? `<div class="suggestions${isOffTopicBefore || isInteractive ? "" : " suggestions--collapsed"}">${suggestionsHead}${renderChips(chips, isInteractive, liveChips)}</div>` : ""}
    ${productReplying ? `<div class="replying"><span class="replying__art">${renderShirtArt(replyingTo)}</span><span><span class="replying__label">Replying about</span><span class="replying__name">${escapeHtml(productReplying.name)}</span></span></div>` : ""}
    ${state.screen === "limits" && !isInteractive ? '<p class="privacy-line">Sohbet ederek gizlilik politikasını kabul ediyorsunuz.</p>' : ""}
    <div class="widget__composer">
      <button type="button" class="widget__input" ${inputAttributes}>Type your message...</button>
      <span class="widget__send" aria-hidden="true">${ICONS.send}</span>
    </div>
    <p class="widget__note">Answers are AI-generated and may be inaccurate.</p>
    <p class="widget__powered">Powered by <b>LOOPS</b></p>
  </div>`;
}

function renderWidget(chat, isInteractive) {
  const strip = isInteractive && PAGE_STRIPS[state.screen] ? `<p class="page-strip">${PAGE_STRIPS[state.screen]}</p>` : "";
  const messages = isInteractive && state.isTyping ? [...chat.messages, { kind: "typing" }] : chat.messages;
  const chips = isInteractive && state.isTyping ? [] : chat.chips;
  return `
    <div class="widget__header">
      <span class="widget__history" aria-hidden="true">${ICONS.history}</span>
      <span class="widget__store">${STORE_NAME}</span>
      <span class="widget__tools" aria-hidden="true">${ICONS.bag}${ICONS.heart}${ICONS.close}</span>
    </div>
    ${renderLanguageLine(isInteractive)}
    <div class="widget__messages"${isInteractive ? ' id="messages" aria-live="polite"' : ""}>
      ${strip}
      ${messages.map((message) => renderMessage(message, isInteractive)).join("")}
    </div>
    ${renderBottom({ ...chat, chips }, isInteractive, !isInteractive && state.screen === "limits")}`;
}

/* ---------- Store page panel ---------- */

function renderSizeRow(isFocus) {
  const sizes = [["XS", false], ["S", true], ["M", false], ["L", false], ["XL", false], ["XXL", false]];
  return `<div class="size-row${isFocus ? " is-focus" : ""}">
    <p class="size-row__label">Beden</p>
    <div class="size-row__list">${sizes.map(([size, isInStock]) => `<span class="size${isInStock ? "" : " size--out"}" aria-label="${size}${isInStock ? ", in stock" : ", sold out"}">${size}</span>`).join("")}</div>
    <p class="size-row__note">Only S is in stock.</p>
  </div>`;
}

function renderProductPage() {
  const product = PRODUCTS.ecru;
  return `<div class="store-page__bar"><span class="store-page__logo">${STORE_NAME}</span><span class="store-page__crumbs">Erkek › Gömlek</span></div>
    <div class="store-page__body">
      <div class="store-page__art">${renderShirtArt("ecru")}</div>
      <h3 class="store-page__name">${escapeHtml(product.name)}</h3>
      <div class="store-page__badges"><span class="store-badge store-badge--sale">12.12 İndirimleri</span><span class="store-badge">2 Al 1 Öde</span></div>
      <div class="price-block${state.screen === "price" ? " is-focus" : ""}">
        <p class="price-block__cart"><span>Sepette</span>719,90 TL</p>
        <p class="price-block__list">899,90 TL</p>
      </div>
      ${renderSizeRow(state.screen === "size")}
      <div class="coupon-row"><span class="coupon"><strong>200 TL</strong>from 2.000 TL</span><span class="coupon"><strong>300 TL</strong>from 3.000 TL</span></div>
      <p class="store-page__fabric">Kumaş: %100 Pamuk</p>
    </div>`;
}

function renderPolicyPage() {
  return `<div class="store-page__bar"><span class="store-page__logo">${STORE_NAME}</span><span class="store-page__crumbs">Yardım › İade</span></div>
    <div class="store-page__body policy">
      <h3>İade ve Değişim</h3>
      <p class="policy__item">Ürün kullanılmamış ve etiketli olmalıdır.</p>
      <p class="policy__item is-focus">İade kargosu, müşteri hizmetlerinden alınan kod ile ücretsizdir.</p>
      <p class="policy__item is-focus">Ürünleri tüm ${STORE_LABEL} mağazalarına iade edebilir veya değiştirebilirsiniz.</p>
      <p class="policy__item">Ücret iadesi, ürün depoya ulaştıktan sonra 7 gün içinde yapılır.</p>
      <h3>Kodlar ve Kuponlar</h3>
      <div class="coupon-row"><span class="coupon"><strong>200 TL</strong>from 2.000 TL</span><span class="coupon"><strong>300 TL</strong>from 3.000 TL</span></div>
      <p class="store-page__fabric">The store page is in Turkish. The shopper writes in English.</p>
    </div>`;
}

function readPanelKind() {
  if (state.screen === "price" || state.screen === "size") return "product";
  if (state.screen === "language") return "policy";
  return "none";
}

function renderPagePanel() {
  const kind = readPanelKind();
  document.body.dataset.panel = kind;
  const page = document.getElementById("store-page");
  if (kind === "none") {
    page.innerHTML = "";
    return;
  }
  page.innerHTML = kind === "product" ? renderProductPage() : renderPolicyPage();
  page.setAttribute("aria-label", "Fictional store page for comparison");
}

function renderChatScreens() {
  renderPagePanel();
  const build = CHAT_BUILDERS[state.screen];
  const beforeWidget = document.getElementById("widget-before");
  beforeWidget.innerHTML = renderWidget(build(false), false);
  beforeWidget.setAttribute("aria-label", "Today's chat, rebuilt with fictional data");
  const afterWidget = document.getElementById("widget-after");
  afterWidget.innerHTML = renderWidget(build(true), true);
  afterWidget.setAttribute("aria-label", "Concept chat");
  document.getElementById("before-caption").textContent = `${readBeforeCaption()} (rebuilt with fictional data)`;

  const isAtStart = isChatAtStart();
  [beforeWidget, afterWidget].forEach((widget) => {
    const list = widget.querySelector(".widget__messages");
    list.scrollTop = isAtStart ? 0 : list.scrollHeight;
  });
}

function isChatAtStart() {
  if (state.screen === "price") return state.priceStep === "ask";
  if (state.screen === "language") return false;
  if (state.screen === "limits") return !state.limitsPicked[state.limitsTab];
  if (state.screen === "size") return true;
  return state.humanStep === "ask";
}

/* ---------- Brand screen ---------- */

const HEALTH_CARDS = [
  {
    id: "price",
    title: "Price mismatches",
    where: "Product cards in chat",
    metric: "38",
    metricText: "product cards showed a price that the product page does not show.",
    table: {
      head: ["Product", "In chat", "On the page"],
      rows: [["Slim Fit Ecru Shirt", "TRY 799.90 / 1,454.00", "TRY 899.90"], ["Oxford White Shirt", "TRY 799.90 / 1,454.00", "TRY 999.90"]],
      badColumn: 1,
    },
    action: "Use live prices",
    done: "Chat cards now use the product page price.",
  },
  {
    id: "language",
    title: "Answers in the wrong language",
    where: "Shoppers who wrote in English",
    metric: "212",
    metricText: "answers were in Turkish for shoppers who wrote in English.",
    table: {
      head: ["Shopper wrote", "Agent answered"],
      rows: [["\"How do I return it?\"", "\"Ürün kullanılmamış ve…\""], ["\"Can I call you?\"", "\"Evet, bizi … arayabilirsiniz.\""]],
      badColumn: 1,
    },
    action: "Keep the shopper's language",
    done: "The agent now keeps the language the shopper uses.",
  },
  {
    id: "scope",
    title: "Replies that are not about shopping",
    where: "AI replies this week",
    metric: "9%",
    metricText: "of AI replies were code, recipes or poems. Each one is a paid reply.",
    table: {
      head: ["Topic", "Replies"],
      rows: [["Code (C++, HTML)", "41"], ["Recipes and food", "27"], ["Poems and jokes", "12"]],
      badColumn: -1,
    },
    action: "Answer shopping topics only",
    done: "Off-topic questions now get one kind line and 3 shopping suggestions.",
  },
  {
    id: "catalog",
    title: "Names that disagree with the fabric",
    where: "From Product Enrichment",
    metric: "27",
    metricText: "products have a name that says linen, but the fabric is 100% cotton.",
    table: {
      head: ["Name says", "Fabric", "Suggested name"],
      rows: [["Slim Fit Keten Ekru Gömlek", "100% cotton", "Slim Fit Keten Görünümlü Ekru Gömlek"], ["Regular Fit Keten Bej Gömlek", "100% cotton", "Regular Fit Keten Görünümlü Bej Gömlek"]],
      badColumn: 0,
    },
    action: "Use suggested names",
    done: "27 names now say \"linen-look\". The chat and search follow.",
  },
];

function renderHealthCard(card) {
  const isFixed = state.fixes[card.id];
  const badge = isFixed
    ? `<span class="badge badge--success">${ICONS.check}Fixed</span>`
    : `<span class="badge badge--warning">${ICONS.alert}Open</span>`;
  const rows = card.table.rows.map((row) => `<tr>${row.map((cell, index) => {
    const className = index === card.table.badColumn ? (isFixed ? "is-good" : "is-bad") : "";
    return `<td${className ? ` class="${className}"` : ""}>${escapeHtml(cell)}</td>`;
  }).join("")}</tr>`).join("");
  const actions = isFixed
    ? `<div class="card__actions card__actions--done"><p class="resolved-line">${ICONS.check}<span>${escapeHtml(card.done)}</span></p><button type="button" class="text-link is-live" data-action="undo-fix" data-fix="${card.id}">Undo</button></div>`
    : `<div class="card__actions"><button type="button" class="button button--primary is-live" data-action="apply-fix" data-fix="${card.id}">${escapeHtml(card.action)}</button><button type="button" class="text-button" data-action="not-in-demo">See all</button></div>`;
  return `<section class="card" aria-labelledby="card-${card.id}">
    <div class="card__head">${badge}<span class="card__where">${escapeHtml(card.where)}</span></div>
    <h2 id="card-${card.id}">${escapeHtml(card.title)}</h2>
    <p class="card__metric"><strong>${card.metric}</strong>${escapeHtml(card.metricText)} <span class="card__example-note">(example)</span></p>
    <table class="example-table"><thead><tr>${card.table.head.map((cell) => `<th scope="col">${escapeHtml(cell)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>
    ${actions}
  </section>`;
}

function renderBrandScreen() {
  const items = ["Overview", "Conversations", "Answer health", "Product Enrichment", "Settings"];
  return `<div class="app">
    <aside class="app-sidebar">
      <div class="app-sidebar__brand"><span class="wordmark wordmark--light">loops</span></div>
      <p class="app-sidebar__store">${STORE_LABEL}</p>
      <ul>${items.map((item) => `<li${item === "Answer health" ? ' class="is-active"' : ""}><button type="button" data-action="not-in-demo"${item === "Answer health" ? ' aria-current="page"' : ""}>${escapeHtml(item)}</button></li>`).join("")}</ul>
    </aside>
    <div class="app-main">
      <header class="app-header">
        <div>
          <p class="app-header__eyebrow">${STORE_LABEL} · this week</p>
          <h1>Answer health</h1>
        </div>
        <p class="app-header__meta">From 4,812 shopper chats · example data</p>
      </header>
      <div class="health-grid">${HEALTH_CARDS.map(renderHealthCard).join("")}</div>
    </div>
  </div>`;
}

/* ---------- Frame ---------- */

function isChatScreen(screen = state.screen) {
  return CHAT_SCREENS.includes(screen);
}

function renderScreenControls() {
  const replayButton = `<button type="button" class="replay-button" data-action="replay-screen">${ICONS.replay}Replay</button>`;
  const limitsTabs = state.screen === "limits"
    ? `<div class="segmented" role="group" aria-label="Question type">${["code", "competitor"].map((tab) => `<button type="button" data-limits-tab="${tab}" aria-pressed="${state.limitsTab === tab}">${{ code: "1 Code", competitor: "2 Competitor" }[tab]}</button>`).join("")}</div>`
    : "";
  document.getElementById("screen-controls").innerHTML = limitsTabs + replayButton.replace('class="replay-button"', 'class="control-button control-button--phone-only"');
  document.getElementById("stage-actions").innerHTML = limitsTabs + replayButton;
}

function renderFrame() {
  const isChat = isChatScreen();
  const isCompareAvailable = !phoneWidthQuery.matches || isShotMode;
  const effectiveView = !isChat ? "after" : state.view === "compare" && !isCompareAvailable ? "after" : state.view;
  const isGateShown = !isChat && desktopOnlyQuery.matches && !isShotMode && !state.isOpenedAnyway;
  document.body.dataset.part = isChat ? "chat" : "brand";
  document.body.dataset.view = effectiveView;
  document.body.classList.toggle("hints-on", state.isHintsOn);
  document.body.classList.toggle("is-gated", isGateShown);
  document.getElementById("mobile-gate").hidden = !isGateShown;

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.view === effectiveView));
    button.disabled = !isChat;
  });
  document.querySelectorAll("[data-screen]").forEach((button) => {
    if (button.dataset.screen === state.screen) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  const stepButton = document.querySelector(`[data-screen="${state.screen}"]`);
  document.getElementById("mobile-bar-count").textContent = `${SCREENS.indexOf(state.screen) + 1}/${SCREENS.length}`;
  document.getElementById("mobile-bar-label").textContent = stepButton.dataset.shortLabel;
  updateFindingNote();
  renderScreenControls();
}

function renderScreen() {
  renderFrame();
  if (isChatScreen()) {
    renderChatScreens();
  } else {
    document.getElementById("dashboard").innerHTML = renderBrandScreen();
  }
}

function showScreen(screen) {
  clearTimeout(typingTimer);
  state.isTyping = false;
  state.screen = screen;
  if (window.location.hash.slice(1) !== screen) history.replaceState(null, "", `${window.location.search}#${screen}`);
  renderScreen();
}

function resetScreenState() {
  state.priceStep = "ask";
  state.languageStep = "ask";
  state.languageMode = "en";
  state.limitsPicked = { code: false, competitor: false };
  state.isNotifyOn = false;
  state.humanStep = "ask";
  state.fixes = { price: false, language: false, scope: false, catalog: false };
}

let typingTimer = 0;
function replyAfterTyping(applyReply) {
  if (isShotMode) {
    applyReply();
    renderScreen();
    return;
  }
  state.isTyping = true;
  renderScreen();
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    state.isTyping = false;
    applyReply();
    renderScreen();
  }, TYPING_DELAY_MS);
}

/* ---------- Toast, sheet, disclaimer ---------- */

let toastTimer = 0;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function setScreensMenuOpen(isOpen) {
  document.body.classList.toggle("is-menu-open", isOpen);
  document.querySelector(".screens-scrim").hidden = !isOpen;
  document.getElementById("screens-menu-button").setAttribute("aria-expanded", String(isOpen));
  if (isOpen) document.querySelector(".concept-bar__close").focus();
}

function showDisclaimer() {
  const overlay = document.getElementById("disclaimer");
  overlay.hidden = false;
  overlay.querySelector(".disclaimer__accept").focus();
}

function hideDisclaimer() {
  document.getElementById("disclaimer").hidden = true;
}

/* ---------- Events ---------- */

function sendChip() {
  const screen = state.screen;
  if (screen === "price") replyAfterTyping(() => { state.priceStep = "linen"; });
  if (screen === "language") replyAfterTyping(() => { state.languageStep = "discount"; });
  if (screen === "limits") {
    const tab = state.limitsTab;
    replyAfterTyping(() => { state.limitsPicked[tab] = true; });
  }
  if (screen === "human") replyAfterTyping(() => { state.humanStep = "person"; });
}

function focusAfterRender(selector) {
  document.querySelector(selector)?.focus();
}

const ACTIONS = {
  "not-in-demo": () => showToast(NOT_IN_DEMO),
  "accept-disclaimer": hideDisclaimer,
  "show-disclaimer": () => {
    setScreensMenuOpen(false);
    showDisclaimer();
  },
  "open-screens-menu": () => setScreensMenuOpen(!document.body.classList.contains("is-menu-open")),
  "close-screens-menu": () => setScreensMenuOpen(false),
  "previous-screen": () => showScreen(SCREENS[(SCREENS.indexOf(state.screen) - 1 + SCREENS.length) % SCREENS.length]),
  "next-screen": () => showScreen(SCREENS[(SCREENS.indexOf(state.screen) + 1) % SCREENS.length]),
  "replay-screen": () => {
    resetScreenState();
    showScreen(state.screen);
  },
  "send-chip": sendChip,
  "switch-language": () => {
    state.languageMode = state.languageMode === "en" ? "tr" : "en";
    renderScreen();
    focusAfterRender('[data-action="switch-language"]');
  },
  "notify-size": () => {
    state.isNotifyOn = true;
    renderScreen();
    focusAfterRender('[data-action="undo-notify"]');
  },
  "undo-notify": () => {
    state.isNotifyOn = false;
    renderScreen();
    focusAfterRender('[data-action="notify-size"]');
  },
  "apply-fix": (element) => {
    state.fixes[element.dataset.fix] = true;
    renderScreen();
    focusAfterRender(`[data-action="undo-fix"][data-fix="${element.dataset.fix}"]`);
  },
  "undo-fix": (element) => {
    state.fixes[element.dataset.fix] = false;
    renderScreen();
    focusAfterRender(`[data-action="apply-fix"][data-fix="${element.dataset.fix}"]`);
  },
};

document.addEventListener("click", (event) => {
  const screenButton = event.target.closest("button[data-screen]");
  if (screenButton) {
    setScreensMenuOpen(false);
    showScreen(screenButton.dataset.screen);
    return;
  }
  const viewButton = event.target.closest("button[data-view]");
  if (viewButton && !viewButton.disabled) {
    state.view = viewButton.dataset.view;
    renderScreen();
    return;
  }
  const tabButton = event.target.closest("button[data-limits-tab]");
  if (tabButton) {
    clearTimeout(typingTimer);
    state.isTyping = false;
    state.limitsTab = tabButton.dataset.limitsTab;
    renderScreen();
    return;
  }
  const actionElement = event.target.closest("[data-action]");
  if (actionElement && ACTIONS[actionElement.dataset.action]) {
    if (actionElement.tagName === "A") event.preventDefault();
    ACTIONS[actionElement.dataset.action](actionElement);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (document.body.classList.contains("is-menu-open")) setScreensMenuOpen(false);
  else if (!document.getElementById("disclaimer").hidden) hideDisclaimer();
});

document.getElementById("hints-toggle").addEventListener("change", (event) => {
  state.isHintsOn = event.target.checked;
  renderFrame();
});

document.getElementById("copy-link").addEventListener("click", async () => {
  const status = document.getElementById("copy-link-status");
  try {
    await navigator.clipboard.writeText(window.location.href);
    status.textContent = "Link copied. Open it on your laptop.";
  } catch {
    status.textContent = `Copy this link: ${window.location.href}`;
  }
});

phoneWidthQuery.addEventListener("change", renderScreen);
desktopOnlyQuery.addEventListener("change", renderScreen);

window.addEventListener("hashchange", () => {
  const screen = window.location.hash.slice(1);
  if (SCREENS.includes(screen) && screen !== state.screen) showScreen(screen);
});

/* ---------- Start ---------- */

if (isShotMode) document.body.classList.add("is-shot");
document.getElementById("hints-toggle").checked = state.isHintsOn;
showScreen(state.screen);
// Max's rule: the disclaimer shows on every start, on every device. Only screenshot mode skips it.
if (!isShotMode) showDisclaimer();
