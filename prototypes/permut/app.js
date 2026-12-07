"use strict";

const SCREENS = ["redirect", "failed", "handover", "cart", "start", "overview", "inbox", "review", "teach", "checks"];
const SHOPPER_SCREENS = ["redirect", "failed", "handover", "cart", "start"];
const NOT_IN_DEMO = "Not part of this demo.";
const FAILED_REPLY_WAIT_MS = 8000;

const BEFORE_SCREENSHOTS = {
  redirect: { src: "assets/before-redirect.png", caption: "Today: after an off-topic message, the agent types forever" },
  failed: { src: "assets/before-failed.png", caption: "Today: no reply after 17 minutes, even after a reload" },
  handover: { src: "assets/before-handover.png", caption: "Today: it takes two asks, and the reply has no time" },
  cart: { src: "assets/before-cart.png", caption: "Today: $55.00 in the chat, €65.25 at checkout, no cart" },
  start: { src: "assets/before-start.png", caption: "Today (5 Dec): suggestions for a code that ended on 30 Nov" },
};

const SCREEN_INTRO_NOTES = {
  redirect: "Today an off-topic message stops the chat for good, and a reload doesn't help. The concept answers with a short redirect and two useful next steps.",
  failed: "If a reply fails for any reason, the shopper is told so after 8 seconds, with \"Try again\" and \"Start a new chat\". No one waits for a typing indicator that never ends.",
  handover: "One ask is enough. The agent says what it can't do, sends a summary it wrote itself, and tells the shopper when a person replies. Nobody types the story twice.",
  cart: "The card shows the price the shopper pays at checkout. \"Add to cart\" keeps the shopper in the chat, so they can add more and reach free shipping.",
  start: "Suggestions match what shoppers ask now. A campaign suggestion ends with its campaign (see screen 10).",
  overview: "The brand sees failures first, not only the resolution rate. Each marker on the line is a week the team taught the agent something.",
  inbox: "Every chat the agent couldn't resolve, grouped by reason. Technical failures go to Permut. Missing knowledge goes to the brand.",
  review: "The support team already answered this question by email. That answer is the fastest way to teach the agent.",
  teach: "Human in the loop: the agent drafts the answer from the support team's reply. One click, and the next shopper gets it without a handover.",
  checks: "Checks that catch what the shopper saw in the test: chat prices that differ from checkout, and suggestions for an ended campaign.",
};

// The note above the stage explains what is on screen now, so it changes with each click.
function chatHas(kind) {
  return Boolean(state.chat?.messages.some((message) => message.kind === kind));
}

function chatIncludes(text) {
  return Boolean(state.chat?.messages.some((message) => message.text?.includes(text)));
}

const CONTEXT_NOTES = {
  redirect: () => {
    if (chatHas("typing")) return "The shopper just asked for code. Today, the chat would stop here for good, even after a reload.";
    if (chatIncludes("order number")) return "Back on track in one tap. The agent asks for what it needs, and the chat stays alive.";
    return "The agent says what it can help with and offers two next steps. Try one of them.";
  },
  failed: () => {
    if (chatIncludes("New chat started")) return "A fresh chat in one tap. Today, only clearing the site data does this.";
    if (chatHas("failure")) return "After 8 seconds, the shopper gets an honest message and two ways forward. Try both.";
    if (chatIncludes("back in stock in M. Do you")) return "\"Try again\" worked. The shopper got the answer without a reload.";
    if (chatHas("typing") && state.hasRetriedReply) return "Trying again…";
    return "The reply is stuck. Today, the typing dots stay forever. Wait 8 seconds to see the concept.";
  },
  handover: () => {
    if (state.handoverStep === "sent") return "The shopper knows who replies, by when, and has a reference. The support team sees the whole chat.";
    if (state.handoverStep === "card") return "One ask is enough. The agent wrote the summary and took the email from the order. The shopper can edit both.";
    if (chatHas("typing")) return "The shopper asks for a person, once.";
    return "The agent found the order and says why a person must approve. Tap \"Can I talk to a person?\".";
  },
  cart: () => {
    if (state.isPriceMissing) return "If the checkout price can't load, the card shows no price. No price is better than a wrong one.";
    if (state.cartItems.length >= 2) return "Two items in one order. Today, each card went straight to checkout with one item.";
    if (state.cartItems.length === 1) return "Added without leaving the chat. The agent shows the total and what is left for free shipping. Add the tank too.";
    return "The card shows the checkout price: €65.25. Today, the chat showed $55.00. Pick a size and add to the cart.";
  },
  start: () => {
    if (state.chat && state.chat.messages.length > 1) return "A current suggestion leads straight to a useful question.";
    return "The suggestions match what shoppers ask now. Today, on 5 Dec, they still promote a code that ended on 30 Nov.";
  },
  overview: () => {
    if (state.isTaught) return "The green diamond is today's lesson. The 9 similar chats left \"Needs you\", and the agent answers this question from now on.";
    if (state.isAlertDismissed) return "Each diamond is a week when the team taught the agent. The resolution rate rose after each one.";
    return "The brand sees failures first. The alert says what happened and what Permut does about it. Open it.";
  },
  inbox: () => ({
    noReply: "Technical failures go to Permut, not to the brand. The brand only sees that someone is on it.",
    person: "Handovers, each with the reply time promised to the shopper. Late ones are red.",
    knowledge: state.isTaught
      ? "This question is taught. The next shopper gets the answer at once, without a handover."
      : "Missing knowledge is the brand's job. Open the first chat to see how to fix it once.",
    offTopic: "Requests the agent declined politely. No action needed, but the brand can check the tone.",
  })[state.inboxGroup],
  review: () => state.isTaught
    ? "Taught. The agent now answers this question itself."
    : "The agent didn't know, so it handed over. Nora answered by email. Her answer can teach the agent.",
  teach: () => state.isTaught
    ? "Approved. From now on, the agent answers this itself. See the new diamond on the overview."
    : "The agent drafted the answer from Nora's reply. Edit it if you like, then approve.",
  checks: () => {
    const openCheckCount = countOpenChecks();
    if (openCheckCount === 0) return "All checks pass. The chat shows the same prices, suggestions and sizes as the store.";
    if (openCheckCount === 3) return "Each check matches something from the shopper test: the wrong price, the ended campaign, the size labels.";
    return `${openCheckCount} ${openCheckCount === 1 ? "check" : "checks"} left. Each fix applies to every product at once.`;
  },
};

function updateContextNote() {
  const note = CONTEXT_NOTES[state.screen]?.() || SCREEN_INTRO_NOTES[state.screen];
  document.getElementById("finding").textContent = note;
  document.getElementById("finding-mobile").textContent = note;
}

const params = new URLSearchParams(window.location.search);
const isShotMode = params.get("shot") === "1";
const phoneWidthQuery = window.matchMedia("(max-width: 599px)");

const state = {
  screen: SCREENS.includes(window.location.hash.slice(1)) ? window.location.hash.slice(1) : "redirect",
  view: ["before", "after", "compare"].includes(params.get("view")) ? params.get("view") : (isShotMode ? "after" : "compare"),
  isHintsOn: params.get("hints") !== "0" && !isShotMode,
  chat: null,
  hasRetriedReply: false,
  handoverStep: ["ask", "card", "sent"].includes(params.get("handover")) ? params.get("handover") : "ask",
  isPriceMissing: params.get("price") === "missing",
  cartItems: params.get("added") === "1" ? [{ productId: "tee", size: "M" }] : [],
  selectedSize: { tee: "M", tank: null },
  inboxGroup: ["noReply", "person", "knowledge", "offTopic"].includes(params.get("group")) ? params.get("group") : "knowledge",
  isTaught: params.get("taught") === "1",
  taughtAnswer: null,
  isAlertDismissed: false,
  arePricesFixed: params.get("fixed") === "1",
  isSuggestionReplaced: params.get("fixed") === "1",
  areSizesUnified: params.get("fixed") === "1",
};

let pendingTimers = [];

function clearPendingTimers() {
  pendingTimers.forEach(clearTimeout);
  pendingTimers = [];
}

function runLater(callback, delayMs) {
  if (isShotMode) {
    callback();
    return;
  }
  pendingTimers.push(setTimeout(callback, delayMs));
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

/* ---------- Icons ---------- */

const ICONS = {
  replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>',
  person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V5.5"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14l-1.5 12h-11z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5L17 4l3 3-2.5 2.5"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l2.5-8h11L20 13v6H4z"/><path d="M4 13h4.5l1 2h5l1-2H20"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 18l-1 3 4-1.5A8.5 8.5 0 1 0 5 18z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
};

/* ---------- Product art (fictional products, simple shapes) ---------- */

function renderTeeArt() {
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="#ecebe6"/><path d="M38 28l14-6h16l14 6 14 14-10 10-6-5v51H40V47l-6 5-10-10z" fill="#fbfaf6" stroke="#d4d1c8"/><path d="M50 52c6-8 22-8 26 2-8-4-17-3-22 6z" fill="#e2557c"/><path d="M48 66h26" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/><path d="M52 72h18" stroke="#1d1b18" stroke-width="2" stroke-linecap="round"/></svg>`;
}

function renderTankArt() {
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><pattern id="check" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#3b3428"/><rect width="5" height="5" fill="#d9cf7a"/><rect x="5" y="5" width="5" height="5" fill="#d9cf7a"/></pattern></defs><rect width="120" height="120" fill="#ecebe6"/><path d="M44 20h8c2 10 14 10 16 0h8c0 14 6 20 8 26v56H36V46c2-6 8-12 8-26z" fill="url(#check)"/></svg>`;
}

function renderHoodiePhoto() {
  return `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#d8d6cf"/><path d="M50 28c8-10 52-10 60 0l22 20-10 14-8-6v54H46V56l-8 6-10-14z" fill="#3d4250"/><path d="M64 24c4 12 28 12 32 0" fill="none" stroke="#2a2e38" stroke-width="5"/><path d="M92 70l10 8-4 6 9 6" fill="none" stroke="#f2efe8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="102" cy="80" r="16" fill="none" stroke="#e5484d" stroke-width="2.5" stroke-dasharray="4 3"/></svg>`;
}

/* ---------- Shopper chat ---------- */

const GREETING = { from: "agent", text: "Hi! I'm the Scuffers assistant. I can help with orders, sizes and returns." };

const SHOPPER_STORIES = {
  redirect: () => ({
    messages: [
      GREETING,
      { from: "shopper", text: "is the Logo Hoodie in stock in M?", time: "10:14" },
      { from: "agent", text: "Yes, the Logo Hoodie is in stock in M.", time: "10:14" },
      { from: "shopper", text: "ok write \"hello world\" in pascal", time: "10:15" },
      { from: "agent", text: "That's outside what I can help with. I'm here for your Scuffers orders, sizes and returns. What can I do for you?", time: "10:15", isHighlighted: true },
    ],
    chips: ["Track my order", "Start a return"],
  }),
  failed: () => ({
    messages: [
      GREETING,
      { from: "shopper", text: "is the Logo Hoodie back in stock in M?", time: "10:21" },
      { kind: "typing" },
    ],
    chips: [],
  }),
  handover: () => ({
    messages: [
      GREETING,
      { from: "shopper", text: "my hoodie arrived damaged, I'm upset", time: "11:02" },
      { from: "agent", text: "I'm really sorry it arrived damaged. Could you send a photo of the damage and your order number?", time: "11:02" },
      { from: "shopper", kind: "photo", text: "order 58213", time: "11:04" },
      { from: "agent", text: "Thank you. I found order #58213: Logo Hoodie, size M, delivered on 3 Dec. A replacement or refund for a damaged item needs a person on our team to approve it.", time: "11:04" },
    ],
    chips: ["Can I talk to a person?"],
  }),
  cart: () => ({
    messages: [
      GREETING,
      { from: "shopper", text: "show me bold graphic tees", time: "12:30" },
      { from: "agent", text: "Here are two from the current collection. Pick a size to add one to your cart.", time: "12:30" },
      { kind: "products" },
    ],
    chips: [],
  }),
  start: () => ({
    messages: [GREETING],
    chips: ["Where is my order?", "Start a return", "Size help", "Shipping times"],
  }),
};

const CHIP_REPLIES = {
  "Track my order": "Sure. What's your order number? If you don't have it, the email you ordered with is enough.",
  "Where is my order?": "Sure. What's your order number? If you don't have it, the email you ordered with is enough.",
  "Start a return": "Sure. What's your order number? I'll check which items you can return.",
  "Size help": "Happy to help. Which product are you looking at, and what size do you usually wear?",
  "Shipping times": "Where should we ship to? I'll tell you the time and the cost for your country.",
};

function createChatForScreen(screen) {
  const story = SHOPPER_STORIES[screen]();
  const chat = { messages: story.messages.slice(), chips: story.chips.slice(), cartNote: null };
  if (screen === "handover") applyHandoverStep(chat, state.handoverStep);
  if (screen === "cart") state.cartItems.forEach((item, index) => appendCartConfirmation(chat, item, index + 1));
  return chat;
}

function applyHandoverStep(chat, step) {
  if (step === "ask") return;
  chat.chips = [];
  chat.messages.push(
    { from: "shopper", text: "can I talk to a person?", time: "11:05" },
    { from: "agent", text: "I'm an AI, so a person can't join this chat. I can send your case to the Scuffers support team now. They reply by email, usually within 24 hours.", time: "11:05" },
  );
  if (step === "card") {
    chat.messages.push({ kind: "handover" });
    return;
  }
  chat.messages.push(
    { kind: "sent" },
    { from: "agent", text: "They'll see this whole chat, so you won't have to explain again. Anything else I can help with?", time: "11:06" },
  );
}

const FREE_SHIPPING_FROM_CENTS = 40000;

function formatEuros(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}

function findProduct(productId) {
  return PRODUCTS.find((product) => product.id === productId);
}

// Builds the confirmation for the first itemCount items, so a re-render shows the totals as they were at that moment.
function appendCartConfirmation(chat, item, itemCount) {
  const itemsSoFar = state.cartItems.slice(0, itemCount);
  const totalCents = itemsSoFar.reduce((sum, cartItem) => sum + findProduct(cartItem.productId).priceCents, 0);
  const remainingCents = FREE_SHIPPING_FROM_CENTS - totalCents;
  const shippingText = remainingCents > 0 ? `${formatEuros(remainingCents)} more for free shipping to Georgia.` : "Shipping to Georgia is free.";
  const itemWord = itemCount === 1 ? "item" : "items";
  chat.messages.push({ from: "agent", text: `Added: ${findProduct(item.productId).name}, size ${item.size}. Your cart: ${itemCount} ${itemWord}, ${formatEuros(totalCents)}. ${shippingText}`, time: "12:31" });
  chat.cartNote = { count: itemCount, itemWord, total: formatEuros(totalCents) };
}

function renderMessage(message) {
  const timeHtml = message.time ? `<span class="bubble__time">${message.time}</span>` : "";
  if (message.kind === "typing") {
    return `<div class="row row--agent"><span class="avatar" aria-hidden="true">S</span><div class="bubble bubble--typing" role="status" aria-label="The assistant is typing"><i></i><i></i><i></i></div></div>`;
  }
  if (message.kind === "photo") {
    return `<div class="row row--shopper"><div class="bubble bubble--shopper bubble--photo"><div class="photo">${renderHoodiePhoto()}</div><span>${escapeHtml(message.text)}</span>${timeHtml}</div></div>`;
  }
  if (message.kind === "products") return renderProductCards();
  if (message.kind === "failure") return renderFailureNotice();
  if (message.kind === "handover") return renderHandoverCard();
  if (message.kind === "sent") return renderSentConfirmation();
  if (message.kind === "system") return `<p class="chat-system">${escapeHtml(message.text)}</p>`;
  if (message.from === "shopper") {
    return `<div class="row row--shopper"><div class="bubble bubble--shopper">${escapeHtml(message.text)}${timeHtml}</div></div>`;
  }
  return `<div class="row row--agent"><span class="avatar" aria-hidden="true">S</span><div class="bubble bubble--agent${message.isHighlighted ? " bubble--new" : ""}">${escapeHtml(message.text)}${timeHtml}</div></div>`;
}

function renderFailureNotice() {
  return `<div class="notice" role="alert">
    <div class="notice__head"><span class="notice__icon">${ICONS.alert}</span><strong>Sorry, I couldn't reply.</strong></div>
    <p>Something went wrong on my side. Your message is still here.</p>
    <div class="notice__actions">
      <button type="button" class="chat-button chat-button--primary is-live" data-action="retry-reply">Try again</button>
      <button type="button" class="chat-button is-live" data-action="start-new-chat">Start a new chat</button>
    </div>
  </div>`;
}

function renderHandoverCard() {
  return `<form class="handover" data-action-submit="send-handover" aria-labelledby="handover-title">
    <h3 id="handover-title">Send to the support team</h3>
    <label class="field">
      <span class="field__label">What they'll see</span>
      <textarea rows="3">Logo Hoodie (M) from order #58213 arrived damaged. Photo attached.</textarea>
    </label>
    <div class="handover__attachments"><span class="handover__thumb">${renderHoodiePhoto()}</span><span>1 photo · the full chat is included</span></div>
    <label class="field">
      <span class="field__label">Reply to this email</span>
      <input type="email" required value="jordan.lee@example.com" autocomplete="email">
      <span class="field__help">From order #58213. You can change it.</span>
    </label>
    <button type="submit" class="chat-button chat-button--primary chat-button--wide is-live">Send to the support team</button>
    <p class="handover__time">A person replies by email, usually within 24 hours.</p>
  </form>`;
}

function renderSentConfirmation() {
  return `<div class="sent" role="status">
    <span class="sent__icon">${ICONS.check}</span>
    <div>
      <strong>Sent to the support team</strong>
      <p>A person will reply to jordan.lee@example.com by 6 Dec, 11:05.</p>
      <p class="sent__reference">Reference SC-48213</p>
    </div>
  </div>`;
}

const PRODUCTS = [
  { id: "tee", name: "Oversized Logo Tee", price: "€65.25", priceCents: 6525, sizes: ["XS", "S", "M", "L", "XL"], art: renderTeeArt },
  { id: "tank", name: "Check Knit Tank", price: "€52.00", priceCents: 5200, sizes: ["XS", "S", "M", "L"], art: renderTankArt },
];

function renderProductCards() {
  const cards = PRODUCTS.map((product) => {
    const selectedSize = state.selectedSize[product.id];
    const priceHtml = state.isPriceMissing
      ? `<button type="button" class="product__price-link is-live" data-action="not-in-demo">See price on the product page</button>`
      : `<span class="product__price">${product.price}</span>`;
    const sizesHtml = product.sizes.map((size) => {
      const isSelected = size === selectedSize && !state.isPriceMissing;
      return `<button type="button" class="size${isSelected ? " is-selected" : ""}${state.isPriceMissing ? "" : " is-live"}" data-action="select-size" data-product="${product.id}" data-size="${size}" aria-pressed="${isSelected}"${state.isPriceMissing ? " disabled" : ""}>${size}</button>`;
    }).join("");
    const isAdded = state.cartItems.some((item) => item.productId === product.id);
    const buttonHtml = state.isPriceMissing
      ? `<button type="button" class="chat-button chat-button--wide is-live" data-action="not-in-demo">View product</button>`
      : isAdded
        ? `<button type="button" class="chat-button chat-button--wide chat-button--done" disabled>${ICONS.check} Added</button>`
        : `<button type="button" class="chat-button chat-button--primary chat-button--wide${selectedSize ? " is-live" : ""}" data-action="add-to-cart" data-product="${product.id}"${selectedSize ? "" : " disabled"}>${selectedSize ? "Add to cart" : "Pick a size"}</button>`;
    return `<article class="product">
      <div class="product__art">${product.art()}</div>
      <div class="product__body">
        <h4>${product.name}</h4>
        ${priceHtml}
        <div class="sizes" role="group" aria-label="Sizes for ${product.name}">${sizesHtml}</div>
        ${buttonHtml}
        ${state.isPriceMissing ? "" : `<button type="button" class="product__buy-now" data-action="buy-now">Buy now</button>`}
      </div>
    </article>`;
  }).join("");
  return `<div class="products">${cards}</div>`;
}

function renderChat() {
  const chat = state.chat;
  const chipsHtml = chat.chips.length
    ? `<div class="chips" role="group" aria-label="Suggested replies">${chat.chips.map((chip) => `<button type="button" class="chip is-live" data-action="send-chip" data-chip="${escapeHtml(chip)}">${escapeHtml(chip)}</button>`).join("")}</div>`
    : "";
  const cartHtml = chat.cartNote
    ? `<div class="cart-bar">${ICONS.cart}<span><strong>Cart · ${chat.cartNote.count} ${chat.cartNote.itemWord}</strong> · ${chat.cartNote.total}</span><button type="button" class="cart-bar__checkout" data-action="not-in-demo">Checkout ${ICONS.arrowRight}</button></div>`
    : "";
  return `<div class="widget">
    <header class="widget__head">
      <span class="avatar avatar--large" aria-hidden="true">S</span>
      <div class="widget__name"><strong>SCUFFERS</strong><span>Assistant · usually replies at once</span></div>
      <button type="button" class="icon-button" data-action="not-in-demo" aria-label="Close chat">${ICONS.close}</button>
    </header>
    <div class="widget__messages" id="messages" aria-live="polite">
      ${chat.messages.map(renderMessage).join("")}
      ${chipsHtml}
    </div>
    ${cartHtml}
    <div class="widget__composer">
      <button type="button" class="composer__field" data-action="not-in-demo">Type a message</button>
      <button type="button" class="icon-button composer__send" data-action="not-in-demo" aria-label="Send">${ICONS.send}</button>
    </div>
    <p class="widget__powered">Powered by <span class="wordmark wordmark--small">permut</span></p>
  </div>`;
}

function renderPhone() {
  const phone = document.getElementById("phone");
  const previousScroll = document.getElementById("messages");
  const isNearBottom = !previousScroll || previousScroll.scrollHeight - previousScroll.scrollTop - previousScroll.clientHeight < 80;
  phone.innerHTML = renderChat();
  const messages = document.getElementById("messages");
  if (isNearBottom || isShotMode) messages.scrollTop = messages.scrollHeight;
  updateContextNote();
}

function startFailedReplyStory() {
  runLater(() => {
    state.chat.messages = state.chat.messages.filter((message) => message.kind !== "typing");
    state.chat.messages.push({ kind: "failure" });
    renderPhone();
  }, FAILED_REPLY_WAIT_MS);
}

function playRedirectReply() {
  const chat = state.chat;
  const redirectReply = chat.messages.pop();
  const chips = chat.chips;
  chat.chips = [];
  chat.messages.push({ kind: "typing" });
  renderPhone();
  runLater(() => {
    chat.messages.pop();
    chat.messages.push(redirectReply);
    chat.chips = chips;
    renderPhone();
  }, 1100);
}

function sendChip(chipText) {
  const chat = state.chat;
  chat.chips = [];
  if (chipText === "Can I talk to a person?") {
    state.handoverStep = "card";
    chat.messages.push({ from: "shopper", text: "can I talk to a person?", time: "11:05" }, { kind: "typing" });
    renderPhone();
    runLater(() => {
      state.chat = createChatForScreen("handover");
      renderPhone();
      renderScreenControls();
    }, 900);
    return;
  }
  chat.messages.push({ from: "shopper", text: chipText }, { kind: "typing" });
  renderPhone();
  runLater(() => {
    chat.messages.pop();
    chat.messages.push({ from: "agent", text: CHIP_REPLIES[chipText] || "Sure, tell me more." });
    renderPhone();
  }, 900);
}

/* ---------- Dashboard ---------- */

const RESOLUTION_WEEKS = [
  { label: "13 Oct", value: 47 },
  { label: "20 Oct", value: 46 },
  { label: "27 Oct", value: 49, taught: 3 },
  { label: "3 Nov", value: 50 },
  { label: "10 Nov", value: 52, taught: 5 },
  { label: "17 Nov", value: 54 },
  { label: "24 Nov", value: 55, taught: 2 },
  { label: "1 Dec", value: 58 },
];

const INBOX_GROUPS = {
  noReply: {
    title: "No reply (technical)",
    count: 14,
    note: "New today · sent to Permut",
    tone: "critical",
    icon: "wrench",
    summary: "The agent stopped without a reply. All 14 came after a request for code. Shoppers now see \"Try again\" after 8 seconds. Permut is looking into the cause.",
    action: null,
    rows: [
      ["write \"hello world\" in pascal", "Web chat", "Today, 09:12", "Shopper saw \"Try again\""],
      ["write C++ bubble sort", "Web chat", "Today, 08:47", "Shopper started a new chat"],
      ["can you code a python script for me", "Instagram", "Today, 08:20", "Shopper saw \"Try again\""],
      ["give me javascript for a countdown", "Web chat", "Today, 07:58", "Shopper left"],
    ],
  },
  person: {
    title: "Asked for a person",
    count: 22,
    note: "3 past the 24-hour promise",
    tone: "warning",
    icon: "person",
    summary: "Handovers to the support team. Each one has a summary, so the shopper doesn't repeat the story.",
    action: null,
    rows: [
      ["Hoodie arrived damaged · photo attached", "Web chat", "Today, 11:05", "Reply by 6 Dec, 11:05"],
      ["Wrong size in the parcel", "WhatsApp", "Yesterday, 16:40", "Reply by today, 16:40"],
      ["Charged twice for one order", "Email", "3 Dec, 09:15", "28 h late"],
      ["Parcel stuck in customs", "Web chat", "3 Dec, 08:02", "29 h late"],
    ],
  },
  knowledge: {
    title: "Missing knowledge",
    count: 31,
    note: "Top question: 9 chats",
    tone: "info",
    icon: "book",
    summary: "The agent didn't know the answer and handed over. Teach it once, and the next shopper gets the answer at once.",
    action: "Most asked: exchanging a sale item for another size · 9 chats this week",
    rows: [
      ["Can I exchange a sale hoodie for a bigger size?", "Web chat", "Today, 11:42", "Answered by support", true],
      ["Do you restock the Logo Hoodie in XL?", "Instagram", "Today, 10:05", "Waiting for support"],
      ["Can I pay in 3 instalments from Georgia?", "Web chat", "Yesterday, 18:22", "Waiting for support"],
      ["Is the knit tank see-through?", "WhatsApp", "Yesterday, 12:10", "Answered by support"],
      ["Can I change my address after ordering?", "Email", "2 Dec, 15:30", "Answered by support"],
    ],
  },
  offTopic: {
    title: "Out of scope",
    count: 58,
    note: "No action needed",
    tone: "neutral",
    icon: "chat",
    summary: "Requests the agent declined politely, for example recommending other brands. Shown so you can check the tone.",
    action: null,
    rows: [
      ["suggest a similar brand to Scuffers", "Web chat", "Today, 12:02", "Declined politely"],
      ["what's the weather in Barcelona", "WhatsApp", "Today, 09:40", "Declined politely"],
      ["write me a poem about hoodies", "Instagram", "Yesterday, 21:15", "Declined politely"],
    ],
  },
};

const SIMILAR_CHAT_COUNT = 9;

// Technical failures go to Permut and out-of-scope chats need no action, so "Needs you" counts only handovers and missing knowledge.
function countGroup(groupId) {
  const group = INBOX_GROUPS[groupId];
  return groupId === "knowledge" && state.isTaught ? group.count - SIMILAR_CHAT_COUNT : group.count;
}

function countNeedsYou() {
  return countGroup("person") + countGroup("knowledge");
}

function getGroupNote(groupId) {
  return groupId === "knowledge" && state.isTaught ? "Top question taught today" : INBOX_GROUPS[groupId].note;
}
const TAUGHT_ANSWER = "Yes. Items from a sale can be exchanged for another size within 30 days, if they're unworn and have their tags. Start the exchange from the link in your order email.";

function renderSidebar(activeScreen) {
  const navigationItems = [
    { screen: "overview", label: "Overview", icon: "grid" },
    { screen: "inbox", label: "Needs you", icon: "inbox", badge: countNeedsYou() },
    { screen: null, label: "Conversations", icon: "chat" },
    { screen: null, label: "Knowledge", icon: "book" },
    { screen: "checks", label: "Store checks", icon: "shield", badge: countOpenChecks() || null },
    { screen: null, label: "Settings", icon: "settings" },
  ];
  const activeNavigation = activeScreen === "review" || activeScreen === "teach" ? "inbox" : activeScreen;
  const itemsHtml = navigationItems.map((item) => {
    const isActive = item.screen === activeNavigation;
    const action = item.screen ? `data-action="go-to-screen" data-target="${item.screen}"` : `data-action="not-in-demo"`;
    return `<button type="button" class="nav-item${isActive ? " is-active" : ""}${item.screen && !isActive ? " is-live" : ""}" ${action}${isActive ? ' aria-current="page"' : ""}>${ICONS[item.icon]}<span>${item.label}</span>${item.badge ? `<span class="nav-item__badge">${item.badge}</span>` : ""}</button>`;
  }).join("");
  return `<aside class="sidebar">
    <div class="sidebar__brand"><span class="wordmark">permut</span></div>
    <button type="button" class="workspace" data-action="not-in-demo"><span class="workspace__logo" aria-hidden="true">S</span><span><strong>Scuffers</strong><small>Web chat · WhatsApp · Instagram</small></span></button>
    <nav class="sidebar__nav" aria-label="Dashboard">${itemsHtml}</nav>
    <div class="sidebar__user"><span class="sidebar__avatar" aria-hidden="true">LR</span><span><strong>Laura R.</strong><small>Brand manager</small></span></div>
  </aside>`;
}

function countOpenChecks() {
  return [!state.arePricesFixed, !state.isSuggestionReplaced, !state.areSizesUnified].filter(Boolean).length;
}

function renderPageHeader(title, subtitle, extraHtml = "", backHtml = "") {
  return `<header class="page-head"><div>${backHtml}<h1>${title}</h1>${subtitle ? `<p>${subtitle}</p>` : ""}</div>${extraHtml}</header>`;
}

function renderResolutionChart() {
  const width = 720;
  const height = 260;
  const padding = { top: 28, right: 64, bottom: 34, left: 44 };
  const minimumValue = 40;
  const maximumValue = 65;
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const xForIndex = (index) => padding.left + (plotWidth * index) / (RESOLUTION_WEEKS.length - 1);
  const yForValue = (value) => padding.top + plotHeight - ((value - minimumValue) / (maximumValue - minimumValue)) * plotHeight;
  const points = RESOLUTION_WEEKS.map((week, index) => [xForIndex(index), yForValue(week.value)]);
  const linePath = points.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1][0]},${padding.top + plotHeight} L${points[0][0]},${padding.top + plotHeight} Z`;
  const gridValues = [40, 45, 50, 55, 60, 65];
  const gridHtml = gridValues.map((value) => `<line x1="${padding.left}" x2="${width - padding.right}" y1="${yForValue(value)}" y2="${yForValue(value)}" class="chart__grid"/><text x="${padding.left - 10}" y="${yForValue(value) + 4}" class="chart__axis" text-anchor="end">${value}%</text>`).join("");
  const xLabelsHtml = RESOLUTION_WEEKS.map((week, index) => `<text x="${xForIndex(index)}" y="${height - 10}" class="chart__axis" text-anchor="middle">${week.label}</text>`).join("");
  const taughtHtml = RESOLUTION_WEEKS.map((week, index) => {
    if (!week.taught) return "";
    const x = xForIndex(index);
    return `<g class="chart__taught"><line x1="${x}" x2="${x}" y1="${padding.top - 6}" y2="${padding.top + plotHeight}" /><rect x="${x - 5}" y="${padding.top - 11}" width="10" height="10" rx="2" transform="rotate(45 ${x} ${padding.top - 6})"/><text x="${x + 10}" y="${padding.top - 2}">${week.taught} taught</text></g>`;
  }).join("");
  const lastPoint = points[points.length - 1];
  const todayHtml = state.isTaught
    ? `<g class="chart__taught chart__taught--today"><rect x="${lastPoint[0] - 5}" y="${padding.top - 11}" width="10" height="10" rx="2" transform="rotate(45 ${lastPoint[0]} ${padding.top - 6})"/><text x="${lastPoint[0] + 10}" y="${padding.top - 2}">+1 today</text></g>`
    : "";
  const pointsHtml = points.map(([x, y], index) => `<circle cx="${x}" cy="${y}" r="4" class="chart__point"/><rect x="${x - plotWidth / 14}" y="${padding.top}" width="${plotWidth / 7}" height="${plotHeight}" class="chart__hit" data-week="${index}"/>`).join("");
  const tableRows = RESOLUTION_WEEKS.map((week) => `<tr><th scope="row">Week of ${week.label}</th><td>${week.value}%</td><td>${week.taught || 0}</td></tr>`).join("");
  return `<div class="chart" id="chart">
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Resolution rate by week, from 47% in the week of 13 Oct to 58% in the week of 1 Dec. Diamonds mark the weeks when the team taught the agent.">
      ${gridHtml}${xLabelsHtml}
      <path d="${areaPath}" class="chart__area"/>
      <path d="${linePath}" class="chart__line"/>
      ${taughtHtml}${todayHtml}
      <text x="${lastPoint[0] + 10}" y="${lastPoint[1] + 4}" class="chart__end-label">${state.isTaught ? "58.3%" : "58%"}</text>
      <line class="chart__crosshair" id="chart-crosshair" y1="${padding.top}" y2="${padding.top + plotHeight}" hidden/>
      ${pointsHtml}
    </svg>
    <div class="chart__tooltip" id="chart-tooltip" hidden></div>
    <table class="visually-hidden"><caption>Resolution rate by week</caption><thead><tr><th scope="col">Week</th><th scope="col">Resolved by the agent</th><th scope="col">Answers taught</th></tr></thead><tbody>${tableRows}</tbody></table>
  </div>`;
}

function renderOverview() {
  const alertHtml = state.isAlertDismissed ? `<section class="alert alert--resolved" aria-labelledby="alert-title">
      <span class="alert__icon">${ICONS.check}</span>
      <div class="alert__text">
        <h2 id="alert-title">Seen: 14 chats stopped without a reply today</h2>
        <p>Permut is fixing the cause and will tell you when it's done. Until then, shoppers see "Try again" after 8 seconds.</p>
      </div>
      <button type="button" class="button button--ghost is-live" data-action="open-inbox-group" data-group="noReply">See the 14 chats</button>
      <button type="button" class="icon-button is-live" data-action="undo-alert" aria-label="Show the alert again">${ICONS.replay}</button>
    </section>` : `<section class="alert" aria-labelledby="alert-title">
      <span class="alert__icon">${ICONS.alert}</span>
      <div class="alert__text">
        <h2 id="alert-title">14 chats stopped without a reply today</h2>
        <p>All of them came after a request for code, for example "write hello world in pascal". Shoppers now see "Try again" after 8 seconds. Permut is looking into the cause.</p>
      </div>
      <button type="button" class="button button--primary is-live" data-action="open-inbox-group" data-group="noReply">See the 14 chats</button>
      <button type="button" class="icon-button is-live" data-action="dismiss-alert" aria-label="Dismiss alert">${ICONS.close}</button>
    </section>`;
  const stats = [
    { label: "Conversations", value: "3,214", change: "+6% vs last week" },
    { label: "Resolved by the agent", value: state.isTaught ? "58.3%" : "58%", change: "+3 pts vs last week" },
    { label: "Handed over to people", value: "212", change: "Median reply 9 h · promise 24 h" },
    { label: "Needs you", value: String(countNeedsYou()), change: `${countGroup("person")} handovers · ${countGroup("knowledge")} missing knowledge`, isLink: true },
  ];
  const statsHtml = stats.map((stat) => {
    const inner = `<span class="stat__label">${stat.label}</span><span class="stat__value">${stat.value}</span><span class="stat__change">${stat.change}</span>`;
    return stat.isLink
      ? `<button type="button" class="stat stat--link is-live" data-action="go-to-screen" data-target="inbox">${inner}</button>`
      : `<div class="stat">${inner}</div>`;
  }).join("");
  const reasonsHtml = ["noReply", "person", "knowledge", "offTopic"].map((groupId) => {
    const group = INBOX_GROUPS[groupId];
    return `<button type="button" class="reason reason--${group.tone} is-live" data-action="open-inbox-group" data-group="${groupId}"><span class="reason__icon">${ICONS[group.icon]}</span><span class="reason__text"><strong>${group.title}</strong><small>${getGroupNote(groupId)}</small></span><span class="reason__count">${countGroup(groupId)}</span></button>`;
  }).join("");
  const taughtNoteHtml = state.isTaught
    ? `<p class="chart-note chart-note--success">${ICONS.check} Today you taught 1 answer. 9 similar chats this week are now resolved.</p>`
    : `<p class="chart-note">Each diamond is a week when the team taught the agent. Resolution rose after each one.</p>`;
  return `${renderPageHeader("Good afternoon, Laura", "Scuffers · week of 1 Dec 2026", `<button type="button" class="select" data-action="not-in-demo">Last 8 weeks</button>`)}
    ${alertHtml}
    <div class="stats">${statsHtml}</div>
    <div class="overview-grid">
      <section class="card">
        <div class="card__head"><h2>Resolved by the agent</h2><span class="card__meta">Share of conversations with no person involved, by week</span></div>
        ${renderResolutionChart()}
        ${taughtNoteHtml}
      </section>
      <section class="card">
        <div class="card__head"><h2>Chats the agent didn't resolve</h2><span class="card__meta">This week, by reason</span></div>
        <div class="reasons">${reasonsHtml}</div>
      </section>
    </div>`;
}

function renderInbox() {
  const groupButtons = Object.entries(INBOX_GROUPS).map(([groupId, group]) => {
    const isActive = groupId === state.inboxGroup;
    return `<button type="button" class="reason reason--${group.tone}${isActive ? " is-active" : " is-live"}" data-action="select-inbox-group" data-group="${groupId}" aria-pressed="${isActive}"><span class="reason__icon">${ICONS[group.icon]}</span><span class="reason__text"><strong>${group.title}</strong><small>${getGroupNote(groupId)}</small></span><span class="reason__count">${countGroup(groupId)}</span></button>`;
  }).join("");
  const group = INBOX_GROUPS[state.inboxGroup];
  const rowsHtml = group.rows.map(([question, channel, time, status, isOpenable]) => {
    const action = isOpenable ? `data-action="go-to-screen" data-target="review"` : `data-action="not-in-demo"`;
    return `<tr><td><button type="button" class="table-link${isOpenable ? " is-live" : ""}" ${action}>${escapeHtml(question)}</button></td><td>${channel}</td><td>${time}</td><td><span class="status status--${statusTone(status)}">${escapeHtml(status)}</span></td></tr>`;
  }).join("");
  const isTaughtGroup = state.inboxGroup === "knowledge" && state.isTaught;
  const actionHtml = group.action
    ? `<div class="group-action${isTaughtGroup ? " group-action--done" : ""}"><span class="group-action__icon">${isTaughtGroup ? ICONS.check : ICONS.sparkle}</span><span>${isTaughtGroup ? "Taught today: exchanging a sale item. The agent answers this now." : group.action}</span>${isTaughtGroup ? `<button type="button" class="button button--ghost is-live" data-action="go-to-screen" data-target="review">See the answer</button>` : `<button type="button" class="button button--primary is-live" data-action="go-to-screen" data-target="review">Review and teach</button>`}</div>`
    : "";
  return `${renderPageHeader("Needs you", "Conversations the agent couldn't resolve this week, grouped by reason")}
    <div class="inbox">
      <div class="inbox__groups" role="group" aria-label="Reasons">${groupButtons}</div>
      <section class="card inbox__list" aria-labelledby="group-title">
        <div class="card__head"><h2 id="group-title">${group.title} <span class="card__count">${countGroup(state.inboxGroup)}</span></h2></div>
        <p class="inbox__summary">${group.summary}</p>
        ${actionHtml}
        <table class="table">
          <thead><tr><th scope="col">What the shopper asked</th><th scope="col">Channel</th><th scope="col">When</th><th scope="col">Status</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </section>
    </div>`;
}

function statusTone(status) {
  if (/late|left/i.test(status)) return "critical";
  if (/Waiting|Reply by/i.test(status)) return "warning";
  if (/Answered|new chat|Try again|Declined/i.test(status)) return "neutral";
  return "neutral";
}

function renderReviewTranscript() {
  return `<section class="card transcript" aria-label="Conversation">
    <div class="transcript__row transcript__row--shopper"><span class="transcript__who">Shopper · 11:42</span><p>hi, I bought the Logo Hoodie in the Black Friday sale. can I exchange it for a bigger size?</p></div>
    <div class="transcript__row transcript__row--agent transcript__row--flag"><span class="transcript__who">AI agent · 11:42</span><p>I don't have information about exchanges for sale items, so I don't want to guess. I can send your question to the Scuffers support team. They reply by email, usually within 24 hours.</p><span class="flag">${ICONS.book} The agent had no answer in its knowledge</span></div>
    <div class="transcript__event">${ICONS.person} Handed over to the support team · Ref. SC-48190 · 11:43</div>
    <div class="transcript__row transcript__row--human"><span class="transcript__who">${ICONS.mail} Nora · Support team · email · 13:05</span><p>Hi! Yes, items from the Black Friday sale can be exchanged for another size within 30 days, as long as they're unworn and have their tags. You can start the exchange from the link in your order email. Nora</p></div>
    <div class="transcript__event transcript__event--success">${ICONS.check} Resolved by a person in 1 h 23 min</div>
  </section>`;
}

function renderReview() {
  return `${renderPageHeader("Can I exchange a sale hoodie for a bigger size?", "Web chat · today, 11:42 · Missing knowledge", "", `<button type="button" class="back-link is-live" data-action="go-to-screen" data-target="inbox">${ICONS.arrowLeft} Needs you</button>`)}
    <div class="review">
      ${renderReviewTranscript()}
      <aside class="card review__why" aria-labelledby="why-title">
        <h2 id="why-title">Why this needs you</h2>
        <dl class="facts">
          <div><dt>The shopper wanted</dt><dd>To exchange a sale item for another size.</dd></div>
          <div><dt>The agent</dt><dd>Handed over correctly. It had no answer about exchanges for sale items.</dd></div>
          <div><dt>A person answered</dt><dd>Yes, within 30 days, if unworn and with tags.</dd></div>
          <div><dt>Similar chats</dt><dd>9 this week. All of them were handed over.</dd></div>
        </dl>
        ${state.isTaught
          ? `<button type="button" class="button button--resolved button--wide is-live" data-action="go-to-screen" data-target="teach">${ICONS.check} Taught today · see the answer</button>`
          : `<button type="button" class="button button--primary button--wide is-live" data-action="go-to-screen" data-target="teach">${ICONS.sparkle} Teach the agent</button>`}
        <button type="button" class="button button--ghost button--wide" data-action="not-in-demo">Mark as done</button>
      </aside>
    </div>`;
}

function renderTeachPanel() {
  if (state.isTaught) {
    return `<div class="teach__success" role="status">
      <span class="teach__success-icon">${ICONS.check}</span>
      <h2>The agent knows this now</h2>
      <p>From now on, it answers questions about exchanging sale items. No handover is needed.</p>
      <div class="teach__preview teach__preview--done"><span class="field__label">The agent now answers</span><div class="teach__bubble">${escapeHtml(state.taughtAnswer || TAUGHT_ANSWER)}</div></div>
      <p class="teach__impact"><strong>9</strong> similar chats this week are now resolved and leave "Needs you".</p>
      <button type="button" class="button button--primary button--wide is-live" data-action="go-to-screen" data-target="overview">See it on the overview</button>
      <button type="button" class="button button--ghost button--wide is-live" data-action="go-to-screen" data-target="inbox">Back to Needs you</button>
    </div>`;
  }
  return `<form class="teach__form" data-action-submit="approve-answer">
    <label class="field">
      <span class="field__label">When a shopper asks</span>
      <input type="text" value="Can I exchange a sale item for another size?">
      <span class="field__help">Also matches 9 similar chats this week, for example "swap size black friday hoodie".</span>
    </label>
    <label class="field">
      <span class="field__label">The agent answers</span>
      <textarea rows="5" id="teach-answer">${TAUGHT_ANSWER}</textarea>
      <span class="teach__source">${ICONS.sparkle} Drafted from Nora's reply · Ref. SC-48190</span>
    </label>
    <label class="field">
      <span class="field__label">Valid until (optional)</span>
      <input type="date" aria-describedby="valid-until-help">
      <span class="field__help" id="valid-until-help">Leave empty for no end date. Use an end date for campaign answers, so they don't go out of date.</span>
    </label>
    <div class="teach__preview">
      <span class="field__label">Next time, the shopper sees</span>
      <div class="teach__bubble">${TAUGHT_ANSWER}</div>
    </div>
    <div class="teach__actions">
      <button type="submit" class="button button--primary is-live">Approve and teach</button>
      <button type="button" class="button button--ghost is-live" data-action="go-to-screen" data-target="review">Cancel</button>
    </div>
  </form>`;
}

function renderTeach() {
  return `<div class="teach-layout">
      <div class="teach-layout__behind" aria-hidden="true" inert>${renderReview()}</div>
      <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="teach-title">
        <div class="drawer__head"><h2 id="teach-title">Teach the agent</h2><button type="button" class="icon-button is-live" data-action="go-to-screen" data-target="review" aria-label="Close">${ICONS.close}</button></div>
        ${renderTeachPanel()}
      </aside>
    </div>`;
}

function renderResolvedRow(text, stateKey) {
  return `<div class="check__actions"><span class="resolved">${ICONS.check} ${text}</span><button type="button" class="button button--ghost is-live" data-action="undo-check" data-check="${stateKey}">Undo</button></div>`;
}

function renderChecks() {
  const priceRows = [
    ["Oversized Logo Tee", "$55.00", "€65.25"],
    ["Check Knit Tank", "$45.00", "€52.00"],
    ["Logo Hoodie", "$110.00", "€129.95"],
    ["Graphic Knit Zip-Up", "$140.00", "€165.00"],
  ].map(([product, chatPrice, checkoutPrice]) => `<tr><td>${product}</td><td>${state.arePricesFixed ? checkoutPrice : `<span class="mismatch">${chatPrice}</span>`}</td><td>${checkoutPrice}</td></tr>`).join("");
  const priceCard = `<section class="card check${state.arePricesFixed ? " check--done" : " check--critical"}">
      <div class="check__head">
        <span class="check__icon">${state.arePricesFixed ? ICONS.check : ICONS.alert}</span>
        <div><h2>${state.arePricesFixed ? "Chat prices match checkout" : "37 products show a different price in the chat"}</h2>
        <p>${state.arePricesFixed ? "The chat now shows the checkout price and currency. If a price can't load, the card shows no price and links to the product page." : "The chat reads prices from the USD product feed. Checkout uses EUR prices for this market. A shopper sees $55.00 in the chat and pays €65.25."}</p></div>
      </div>
      <table class="table table--compact"><thead><tr><th scope="col">Product</th><th scope="col">Chat shows</th><th scope="col">Checkout shows</th></tr></thead><tbody>${priceRows}</tbody></table>
      ${state.arePricesFixed ? renderResolvedRow("Fixed for all 37 products", "arePricesFixed") : `<div class="check__actions"><button type="button" class="button button--primary is-live" data-action="fix-prices">Use checkout prices in the chat</button><span class="check__more">+ 33 more products</span></div>`}
    </section>`;
  const suggestionCard = `<section class="card check${state.isSuggestionReplaced ? " check--done" : " check--warning"}">
      <div class="check__head">
        <span class="check__icon">${state.isSuggestionReplaced ? ICONS.check : ICONS.alert}</span>
        <div><h2>${state.isSuggestionReplaced ? "Suggestions are up to date" : "A suggested question is for an ended campaign"}</h2>
        <p>${state.isSuggestionReplaced ? "\"Where is my order?\" replaced the EXTRA5 question. New suggestions can have an end date." : "Shoppers still see \"How does the EXTRA5 code work?\" when the chat opens. The code was for Black Friday, which ended on 30 Nov."}</p></div>
      </div>
      <div class="suggestions-preview">
        ${(state.isSuggestionReplaced ? ["Where is my order?", "Start a return", "Size help", "Shipping times"] : ["How much will the discount be?", "How does the EXTRA5 code work?", "Extended returns period"]).map((text) => `<span class="preview-chip${!state.isSuggestionReplaced && /EXTRA5|discount/.test(text) ? " preview-chip--stale" : ""}">${text}</span>`).join("")}
      </div>
      ${state.isSuggestionReplaced ? renderResolvedRow("Replaced. Shoppers see these now", "isSuggestionReplaced") : `<div class="check__actions"><button type="button" class="button button--primary is-live" data-action="replace-suggestion">Replace with current questions</button><button type="button" class="button button--ghost" data-action="not-in-demo">Remove</button></div>`}
    </section>`;
  const sizesCard = `<section class="card check${state.areSizesUnified ? " check--done" : " check--info"}">
      <div class="check__head">
        <span class="check__icon">${state.areSizesUnified ? ICONS.check : ICONS.alert}</span>
        <div><h2>${state.areSizesUnified ? "Size labels use one format" : "Product cards use two size formats"}</h2>
        <p>${state.areSizesUnified ? "All cards in the chat show XS, S, M, L, XL." : "Some cards show \"XS, S, M\" and others \"X-SMALL, SMALL, MEDIUM\". In one message, this looks like two different shops."}</p></div>
      </div>
      ${state.areSizesUnified ? renderResolvedRow("All cards use XS, S, M", "areSizesUnified") : `<div class="check__actions"><button type="button" class="button button--secondary is-live" data-action="unify-sizes">Use one format (XS, S, M)</button></div>`}
    </section>`;
  const replyTimeCard = `<section class="card check check--done">
      <div class="check__head">
        <span class="check__icon">${ICONS.check}</span>
        <div><h2>Handover reply time is kept</h2>
        <p>Shoppers are told "usually within 24 hours". This week the median reply took 9 hours. 3 of 212 replies were late.</p></div>
      </div>
      <div class="check__actions"><button type="button" class="button button--ghost" data-action="not-in-demo">Change the promise</button></div>
    </section>`;
  return `${renderPageHeader("Store checks", "Things the agent shows to shoppers that may be wrong or out of date. Checked every hour.")}
    <div class="checks">${priceCard}${suggestionCard}${sizesCard}${replyTimeCard}</div>`;
}

const DASHBOARD_RENDERERS = { overview: renderOverview, inbox: renderInbox, review: renderReview, teach: renderTeach, checks: renderChecks };

function renderDashboard() {
  const dashboard = document.getElementById("dashboard");
  dashboard.innerHTML = `<div class="app">${renderSidebar(state.screen)}<main class="app__main" id="app-main">${DASHBOARD_RENDERERS[state.screen]()}</main></div>`;
  if (state.screen === "overview") connectChartHover();
  updateContextNote();
}

function connectChartHover() {
  const chart = document.getElementById("chart");
  if (!chart) return;
  const tooltip = document.getElementById("chart-tooltip");
  const crosshair = document.getElementById("chart-crosshair");
  const svg = chart.querySelector("svg");
  chart.querySelectorAll(".chart__hit").forEach((hitArea) => {
    hitArea.addEventListener("pointerenter", () => {
      const week = RESOLUTION_WEEKS[Number(hitArea.dataset.week)];
      const centerX = Number(hitArea.getAttribute("x")) + Number(hitArea.getAttribute("width")) / 2;
      crosshair.setAttribute("x1", centerX);
      crosshair.setAttribute("x2", centerX);
      crosshair.hidden = false;
      tooltip.innerHTML = `<strong>Week of ${week.label}</strong><span>${week.value}% resolved by the agent</span>${week.taught ? `<span>${week.taught} answers taught</span>` : ""}`;
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      tooltip.style.left = `${centerX * scale}px`;
      tooltip.hidden = false;
    });
    hitArea.addEventListener("pointerleave", () => {
      tooltip.hidden = true;
      crosshair.hidden = true;
    });
  });
}

/* ---------- Frame: screens, views, controls ---------- */

function isShopperScreen(screen = state.screen) {
  return SHOPPER_SCREENS.includes(screen);
}

function renderScreenControls() {
  const controls = document.getElementById("screen-controls");
  const controlSets = {
    redirect: "",
    failed: "",
    handover: `<div class="segmented" role="group" aria-label="Handover step">${["ask", "card", "sent"].map((step) => `<button type="button" data-handover-step="${step}" aria-pressed="${state.handoverStep === step}">${{ ask: "1 Ask", card: "2 Card", sent: "3 Sent" }[step]}</button>`).join("")}</div>`,
    cart: `<div class="segmented" role="group" aria-label="Price"><button type="button" data-price="loaded" aria-pressed="${!state.isPriceMissing}">Price loaded</button><button type="button" data-price="missing" aria-pressed="${state.isPriceMissing}">Price can't load</button></div>`,
    start: "",
    overview: "",
    inbox: "",
    review: "",
    teach: "",
    checks: "",
  };
  const replayButton = `<button type="button" class="replay-button" data-action="replay-screen">${ICONS.replay}Replay</button>`;
  // On phones, the replay is in the screens sheet. On desktop, it sits in the centre above the phones, where people look.
  controls.innerHTML = controlSets[state.screen] + replayButton.replace('class="replay-button"', 'class="control-button control-button--phone-only"');
  document.getElementById("stage-actions").innerHTML = replayButton;
}

function renderFrame() {
  const isShopper = isShopperScreen();
  const before = BEFORE_SCREENSHOTS[state.screen];
  const isCompareAvailable = !phoneWidthQuery.matches || isShotMode;
  const effectiveView = !isShopper || !before ? "after" : state.view === "compare" && !isCompareAvailable ? "after" : state.view;
  document.body.dataset.part = isShopper ? "shopper" : "dashboard";
  document.body.dataset.view = effectiveView;
  document.body.classList.toggle("hints-on", state.isHintsOn);

  if (before) {
    const beforeImage = document.getElementById("before-image");
    beforeImage.src = before.src;
    beforeImage.alt = `Screenshot of the current chat on scuffers.com. ${before.caption}.`;
    document.getElementById("before-caption").textContent = `${before.caption} (scuffers.com, 5 Dec 2026)`;
  }

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.view === effectiveView));
    button.disabled = !isShopper;
  });
  document.querySelectorAll("[data-screen]").forEach((button) => {
    if (button.dataset.screen === state.screen) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });

  const screenIndex = SCREENS.indexOf(state.screen);
  const stepButton = document.querySelector(`[data-screen="${state.screen}"]`);
  document.getElementById("mobile-bar-count").textContent = `${screenIndex + 1}/${SCREENS.length}`;
  document.getElementById("mobile-bar-label").textContent = stepButton.dataset.shortLabel || stepButton.textContent.replace(/^\d+\s/, "");
  updateContextNote();
  renderScreenControls();
}

function showScreen(screen, { keepChat = false } = {}) {
  clearPendingTimers();
  state.screen = screen;
  if (window.location.hash.slice(1) !== screen) history.replaceState(null, "", `${window.location.search}#${screen}`);
  renderFrame();
  if (isShopperScreen()) {
    if (!keepChat) {
      state.hasRetriedReply = false;
      state.chat = createChatForScreen(screen);
    }
    renderPhone();
    if (screen === "failed" && !keepChat) startFailedReplyStory();
    if (screen === "redirect" && !keepChat && !isShotMode) playRedirectReply();
  } else {
    renderDashboard();
    document.getElementById("app-main")?.scrollTo(0, 0);
  }
  window.dispatchEvent(new CustomEvent("screenchange", { detail: { screen, isShopper: isShopperScreen() } }));
}

function resetShopperState() {
  state.handoverStep = "ask";
  state.cartItems = [];
  state.selectedSize = { tee: "M", tank: null };
}

function resetDashboardState() {
  state.isTaught = false;
  state.taughtAnswer = null;
  state.isAlertDismissed = false;
  state.arePricesFixed = false;
  state.isSuggestionReplaced = false;
  state.areSizesUnified = false;
  state.inboxGroup = "knowledge";
}

/* ---------- Toast ---------- */

let toastTimer = 0;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

/* ---------- Screens menu (small screens) ---------- */

function setScreensMenuOpen(isOpen) {
  document.body.classList.toggle("is-menu-open", isOpen);
  document.querySelector(".screens-scrim").hidden = !isOpen;
  document.getElementById("screens-menu-button").setAttribute("aria-expanded", String(isOpen));
  if (isOpen) document.querySelector(".concept-bar__close").focus();
}

/* ---------- Disclaimer ---------- */

const DISCLAIMER_SEEN_KEY = "permut-concept-disclaimer-seen";

function showDisclaimer() {
  const overlay = document.getElementById("disclaimer");
  overlay.hidden = false;
  overlay.querySelector(".disclaimer__accept").focus();
}

function hideDisclaimer() {
  document.getElementById("disclaimer").hidden = true;
  try {
    sessionStorage.setItem(DISCLAIMER_SEEN_KEY, "true");
  } catch {
    // Private mode can block storage. The disclaimer then shows again on the next visit.
  }
}

function hasSeenDisclaimer() {
  try {
    return sessionStorage.getItem(DISCLAIMER_SEEN_KEY) === "true";
  } catch {
    return false;
  }
}

/* ---------- Events ---------- */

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
    if (isShopperScreen()) resetShopperState();
    else resetDashboardState();
    showScreen(state.screen);
  },
  "send-chip": (element) => sendChip(element.dataset.chip),
  "retry-reply": () => {
    state.hasRetriedReply = true;
    const chat = state.chat;
    chat.messages = chat.messages.filter((message) => message.kind !== "failure");
    chat.messages.push({ kind: "typing" });
    renderPhone();
    runLater(() => {
      chat.messages.pop();
      chat.messages.push({ from: "agent", text: "Yes, the Logo Hoodie is back in stock in M. Do you want me to show it?", time: "10:22" });
      renderPhone();
    }, 1200);
  },
  "start-new-chat": () => {
    state.chat = { messages: [{ kind: "system", text: "New chat started. Your earlier chat is closed." }, GREETING], chips: ["Where is my order?", "Start a return", "Size help", "Shipping times"], cartNote: null };
    renderPhone();
  },
  "select-size": (element) => {
    if (state.cartItems.some((item) => item.productId === element.dataset.product)) return;
    state.selectedSize[element.dataset.product] = element.dataset.size;
    renderPhone();
  },
  "add-to-cart": (element) => {
    const productId = element.dataset.product;
    const size = state.selectedSize[productId];
    if (!size || state.cartItems.some((item) => item.productId === productId)) return;
    const item = { productId, size };
    state.cartItems.push(item);
    state.chat.messages.push({ kind: "typing" });
    renderPhone();
    runLater(() => {
      state.chat.messages.pop();
      appendCartConfirmation(state.chat, item, state.cartItems.length);
      renderPhone();
    }, 700);
  },
  "buy-now": () => showToast("\"Buy now\" goes straight to checkout, as it does today. \"Add to cart\" is the main action."),
  "go-to-screen": (element) => showScreen(element.dataset.target),
  "open-inbox-group": (element) => {
    state.inboxGroup = element.dataset.group;
    showScreen("inbox");
  },
  "select-inbox-group": (element) => {
    state.inboxGroup = element.dataset.group;
    renderDashboard();
  },
  "undo-alert": () => {
    state.isAlertDismissed = false;
    renderDashboard();
  },
  "undo-check": (element) => {
    state[element.dataset.check] = false;
    renderDashboard();
  },
  "dismiss-alert": () => {
    state.isAlertDismissed = true;
    renderDashboard();
  },
  "fix-prices": () => {
    state.arePricesFixed = true;
    renderDashboard();
  },
  "replace-suggestion": () => {
    state.isSuggestionReplaced = true;
    renderDashboard();
  },
  "unify-sizes": () => {
    state.areSizesUnified = true;
    renderDashboard();
  },
};

const SUBMIT_ACTIONS = {
  "send-handover": () => {
    state.handoverStep = "sent";
    state.chat = createChatForScreen("handover");
    renderPhone();
    renderScreenControls();
  },
  "approve-answer": () => {
    state.taughtAnswer = document.getElementById("teach-answer").value.trim() || TAUGHT_ANSWER;
    state.isTaught = true;
    renderDashboard();
    document.querySelector(".teach__success .button")?.focus();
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
    renderFrame();
    return;
  }
  const stepButton = event.target.closest("button[data-handover-step]");
  if (stepButton) {
    clearPendingTimers();
    state.handoverStep = stepButton.dataset.handoverStep;
    state.chat = createChatForScreen("handover");
    renderPhone();
    renderScreenControls();
    return;
  }
  const priceButton = event.target.closest("button[data-price]");
  if (priceButton) {
    state.isPriceMissing = priceButton.dataset.price === "missing";
    state.cartItems = [];
    state.chat = createChatForScreen("cart");
    renderPhone();
    renderScreenControls();
    return;
  }
  const actionElement = event.target.closest("[data-action]");
  if (actionElement && ACTIONS[actionElement.dataset.action]) {
    if (actionElement.tagName === "A") event.preventDefault();
    ACTIONS[actionElement.dataset.action](actionElement);
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-action-submit]");
  if (!form) return;
  event.preventDefault();
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  SUBMIT_ACTIONS[form.dataset.actionSubmit]();
});

document.addEventListener("input", (event) => {
  if (event.target.id !== "teach-answer") return;
  const previewBubble = document.querySelector(".teach__bubble");
  if (previewBubble) previewBubble.textContent = event.target.value;
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (document.body.classList.contains("is-menu-open")) setScreensMenuOpen(false);
  else if (state.screen === "teach" && !state.isTaught) showScreen("review");
});

document.getElementById("hints-toggle").addEventListener("change", (event) => {
  state.isHintsOn = event.target.checked;
  renderFrame();
});

phoneWidthQuery.addEventListener("change", renderFrame);

window.addEventListener("hashchange", () => {
  const screen = window.location.hash.slice(1);
  if (SCREENS.includes(screen) && screen !== state.screen) showScreen(screen);
});

/* ---------- Start ---------- */

if (isShotMode) document.body.classList.add("is-shot");
document.getElementById("hints-toggle").checked = state.isHintsOn;
showScreen(state.screen);
if (!isShotMode && params.get("disclaimer") !== "0" && !hasSeenDisclaimer()) showDisclaimer();

// Web fonts change the text height after the first render, so scroll the chat to the end again once they load.
document.fonts?.ready.then(() => {
  const messages = document.getElementById("messages");
  if (messages && isShopperScreen()) messages.scrollTop = messages.scrollHeight;
});
