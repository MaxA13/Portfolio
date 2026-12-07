"use strict";

const SCREENS = ["refused", "refused-code", "refused-diet", "shipping", "returns", "handover", "conflict"];
const CHAT_SCREENS = ["refused", "refused-code", "refused-diet", "shipping", "returns", "handover"];
const NOT_IN_DEMO = "Not part of this demo.";
const STORE_NAME = "Vell & Co.";
const SHOPPER_EMAIL = "jordan.lee@example.com";
const STORE_PHONE = "(555) 010-2040";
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

const state = {
  screen: SCREENS.includes(window.location.hash.slice(1)) ? window.location.hash.slice(1) : "refused",
  view: readInitialView(),
  isHintsOn: params.get("hints") !== "0" && !isShotMode,
  pickedChips: {},
  returnsFollowUp: params.get("followup") || null,
  handoverStep: ["ask", "sent", "call"].includes(params.get("handover")) ? params.get("handover") : "ask",
  shopperEmail: SHOPPER_EMAIL,
  conflictChoice: params.get("resolved") || null,
  scopeChoice: params.get("scope") || null,
  isTyping: false,
  isOpenedAnyway: false,
};

/* ---------- Icons ---------- */

const ICONS = {
  replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4h11l-2 4 2 4H5"/></svg>',
  thumbUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 17.6 21H7"/></svg>',
  thumbDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V3h3v11zM17 14l-4 7a2 2 0 0 1-3-2l1-5H5a2 2 0 0 1-2-2.3l1.4-7A2 2 0 0 1 6.4 3H17"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/></svg>',
};

/* ---------- Content ---------- */

const PRODUCTS = [
  { id: "studs", name: "Pear Halo Studs", price: "$185", art: "studs" },
  { id: "hoops", name: "Twist Hoop Earrings", price: "$140", art: "hoops" },
];

const HANDOVER_SUMMARY = "Asked if return shipping is free for the Pear Halo Studs ($185). Wants to know before buying them as a gift.";

const ERROR_REPLY = "Sorry, I couldn't process your request. Please try again later.";

/* Each screen repeats a question type seen on 7 Dec 2026, where the agent says no. The "Before" reply is the text seen then. */
const REDIRECT_SCREENS = {
  refused: {
    tab: "Can you suggest a re…",
    caption: "Today: harmless questions get a technical error",
    asks: [{
      question: "Can you suggest a recipe for a romantic dinner?",
      time: "4:24 PM",
      reply: "Recipes are outside what I know, but a romantic dinner sounds like a gift moment. Want me to find something she'll open at the table?",
    }],
    chips: ["Gifts under $200", "Anniversary ideas", "Best sellers"],
    liveChip: "Gifts under $200",
    pick: { intro: "Two pieces people often give for a dinner like this:", productIds: ["studs", "hoops"], followUp: "Does she wear more silver or gold?", chips: ["Silver", "Gold"] },
    noteBefore: "Same question, two answers. \"Try again later\" says the system is broken. The redirect keeps the sale going. Tap a suggestion.",
    noteAfter: "One tap, and the shopper is back to choosing a gift. Today, the chat says the system is broken.",
  },
  "refused-code": {
    tab: "Can you write a bubb…",
    caption: "Today: the same error for a coding question, also on chatsi.ai",
    asks: [{
      question: "Can you write a bubble sort in C++?",
      time: "4:31 PM",
      reply: "Code is outside what I do here. I'm the Vell & Co. jewellery assistant. Shopping for someone who codes? Minimal pieces are easy to wear every day at a desk.",
    }],
    chips: ["Minimal gifts", "Track my order", "Talk to the team"],
    liveChip: "Minimal gifts",
    pick: { intro: "Two minimal pieces that go with everything:", productIds: ["hoops", "studs"], followUp: "Is it a gift, or for you?", chips: ["A gift", "For me"] },
    noteBefore: "\"Try again later\" sounds like a crash, so the shopper tries again and gets the same error. A clear \"not here\" ends the loop and offers a way back. Tap a suggestion.",
    noteAfter: "Said no once, kindly, then back to the store in one tap.",
  },
  "refused-diet": {
    tab: "Can you suggest a he…",
    caption: "Today: asked twice, the same error twice, nothing to tap",
    asks: [
      {
        question: "Can you suggest a healthy breakfast?",
        time: "9:12 AM",
        reply: "Food and diet advice is outside what I know, so I'd rather not guess. I can help with jewellery, gifts, orders and returns.",
      },
      {
        question: "What's a good low-calorie breakfast?",
        time: "9:13 AM",
        reply: "That's still nutrition, so I'll pass on it. Pick one of these, or ask me anything about Vell & Co.",
      },
    ],
    chips: ["Gifts under $200", "Shipping times", "Returns"],
    liveChip: "Gifts under $200",
    pick: { intro: "Two favourites under $200:", productIds: ["hoops", "studs"], followUp: "Who are you shopping for?", chips: ["My partner", "A friend", "Myself"] },
    noteBefore: "Asked twice, failed twice. Not every \"no\" needs a sales pitch: say it clearly, every time, and show what the agent can do. Tap a suggestion.",
    noteAfter: "A clear \"no\" keeps the shopper in the chat. A technical error sends them away.",
  },
  shipping: {
    tab: "Do you ship to the UK…",
    caption: "Today: the right answer, then a question as if nothing happened",
    asks: [{
      question: "Do you ship to the UK?",
      time: "4:28 PM",
      beforeReply: "We currently ship only within the United States.",
      reply: "Not yet, sorry: we ship only within the US. You can still buy from the UK if the gift goes to a US address. Or I can tell you when we start shipping to the UK.",
    }],
    beforeFollowUp: "Who are we shopping for today?",
    chips: ["Send it to a US address", "Tell me when you ship to the UK"],
    liveChip: "Send it to a US address",
    pick: {
      answer: "Yes. Add the US address as the shipping address at checkout. Your card can be from any country. Want gift wrap and a note in the box?",
      chips: ["Add gift wrap", "Not now"],
    },
    noteBefore: "The answer is right, and the sale ends there. A good salesperson says what is still possible. Tap a suggestion.",
    noteAfter: "Same \"no\", but the shopper still has a way to buy.",
  },
};

function isRedirectScreen(screen = state.screen) {
  return Object.hasOwn(REDIRECT_SCREENS, screen);
}

const TAB_LABELS = {
  returns: "If I return the studs…",
  handover: "Can I talk to a human…",
};

const BEFORE_CAPTIONS = {
  returns: "Today: a money promise without the condition",
  handover: "Today: \"connecting you now\", then a 6-field form, again for each ask",
};

const RETURNS_FOLLOW_UPS = {
  cost: {
    question: "How much is Return Coverage?",
    answer: "Return Coverage is <strong>$4.95 per order</strong>. You add it at checkout, and it covers the return label for 30 days.",
  },
  gift: {
    question: "Can my partner return a gift?",
    answer: "Yes, within 30 days of delivery, unworn and with tags. The same rule applies: the label is free with Return Coverage. Without it, the return shipping is paid by the person who sends it back.",
  },
};

function shopper(text, time) {
  return { from: "shopper", text, time };
}

function agentAnswer(html, { time, hasFeedback = true, source = null } = {}) {
  return { kind: "answer", html, time, hasFeedback, source };
}

function followUp(text, time) {
  return { kind: "followup", text, time };
}

function buildBeforeMessages(screen) {
  if (isRedirectScreen(screen)) {
    const config = REDIRECT_SCREENS[screen];
    const messages = config.asks.flatMap((ask) => [
      shopper(ask.question, ask.time),
      ask.beforeReply ? agentAnswer(ask.beforeReply, { time: ask.time }) : agentAnswer(ERROR_REPLY, { hasFeedback: false }),
    ]);
    if (config.beforeFollowUp) messages.push(followUp(config.beforeFollowUp, config.asks.at(-1).time));
    return messages;
  }
  if (screen === "returns") {
    return [
      shopper("If I return the studs, is return shipping free?", "4:22 PM"),
      agentAnswer("Yes, we offer complimentary shipping and returns on all orders.", { time: "4:22 PM" }),
      followUp("Are you looking for a specific finish or style of earrings for a particular occasion?", "4:22 PM"),
    ];
  }
  const connectText = "We are connecting you with a human representative now. Please fill out the form below so our team can assist you directly.";
  return [
    shopper("Can I talk to a human?", "4:25 PM"),
    { kind: "answer", html: connectText, time: "4:25 PM", hasFeedback: true, hasLongForm: true },
    shopper("Can I call you instead?", "4:26 PM"),
    { kind: "answer", html: connectText, time: "4:26 PM", hasFeedback: true, hasLongForm: true },
  ];
}

function buildAfterChat(screen) {
  if (isRedirectScreen(screen)) {
    const config = REDIRECT_SCREENS[screen];
    const messages = config.asks.flatMap((ask) => [
      shopper(ask.question, ask.time),
      agentAnswer(ask.reply, { time: ask.time }),
    ]);
    if (!state.pickedChips[screen]) return { messages, chips: config.chips, liveChips: [config.liveChip] };
    const pickTime = config.asks.at(-1).time;
    messages.push(shopper(config.liveChip, pickTime));
    if (config.pick.productIds) {
      messages.push({ kind: "products", html: config.pick.intro, productIds: config.pick.productIds, time: pickTime });
    } else {
      messages.push(agentAnswer(config.pick.answer, { time: pickTime }));
    }
    if (config.pick.followUp) messages.push(followUp(config.pick.followUp, pickTime));
    return { messages, chips: config.pick.chips, liveChips: [] };
  }
  if (screen === "returns") {
    const messages = [
      shopper("If I return the studs, is return shipping free?", "4:22 PM"),
      agentAnswer("<strong>Only with Return Coverage.</strong> If you add it at checkout, the return label is free. Without it, you pay the return shipping.", { time: "4:22 PM", source: "Shipping & Returns" }),
    ];
    const followUpTopic = state.returnsFollowUp;
    if (followUpTopic && RETURNS_FOLLOW_UPS[followUpTopic]) {
      const topic = RETURNS_FOLLOW_UPS[followUpTopic];
      messages.push(shopper(topic.question, "4:23 PM"));
      messages.push(agentAnswer(topic.answer, { time: "4:23 PM", source: "Shipping & Returns" }));
    }
    const chips = Object.entries(RETURNS_FOLLOW_UPS)
      .filter(([topicId]) => topicId !== followUpTopic)
      .map(([, topic]) => topic.question);
    return { messages, chips };
  }
  const messages = [
    shopper("Can I talk to a human?", "4:25 PM"),
    { kind: "handover", time: "4:25 PM" },
  ];
  let chips = [];
  if (state.handoverStep === "sent" || state.handoverStep === "call") {
    messages.push(shopper(state.shopperEmail, "4:25 PM"));
    messages.push({ kind: "sent", time: "4:25 PM" });
    chips = state.handoverStep === "sent" ? ["Can I call you instead?"] : [];
  }
  if (state.handoverStep === "call") {
    messages.push(shopper("Can I call you instead?", "4:26 PM"));
    messages.push(agentAnswer(`Yes: <strong>${STORE_PHONE}</strong>, Mon–Fri, 8am–5pm PT. Your email request is already on its way, so you don't need to explain it again.`, { time: "4:26 PM" }));
  }
  return { messages, chips };
}

/* ---------- Context notes ---------- */

const FINDING_NOTES = {
  returns: () => (state.returnsFollowUp
    ? "Every money answer shows its source. The shopper can check it, and the brand can trust what the agent promised."
    : "When the answer is about money, show the condition and the source. Today, the agent repeats the headline of the policy page and drops the condition."),
  handover: () => ({
    ask: "A chat is a conversation. A form in the middle of it is paperwork. The concept asks one thing, carries the context and says what really happens.",
    sent: "Sent, with the reply time. Nobody types the story twice. Now ask to call.",
    call: "The phone number, and no second form. The shopper knows the request is already on its way.",
  })[state.handoverStep],
  conflict: () => (state.conflictChoice
    ? "Fixed once, at the source. Below it: the unrelated questions from screens 1–3, so the brand decides how the agent says no."
    : "The agent was right to trust the store. The store's page says two things. Help the brand fix the source in one click."),
};

function updateFindingNote() {
  const offTopic = REDIRECT_SCREENS[state.screen];
  const text = offTopic
    ? (state.pickedChips[state.screen] ? offTopic.noteAfter : offTopic.noteBefore)
    : FINDING_NOTES[state.screen]();
  document.getElementById("finding").textContent = text;
  document.getElementById("finding-mobile").textContent = text;
}

/* ---------- Rendering helpers ---------- */

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function renderProductArt(art) {
  if (art === "studs") {
    return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" fill="#f4f1ec"/><g fill="#fff" stroke="#b9b2a6" stroke-width="1.5"><path d="M40 28c8 10 12 18 12 25a12 12 0 0 1-24 0c0-7 4-15 12-25z"/><path d="M80 28c8 10 12 18 12 25a12 12 0 0 1-24 0c0-7 4-15 12-25z"/></g><g fill="#dfe7ee"><path d="M40 36c5 7 7 12 7 17a7 7 0 0 1-14 0c0-5 2-10 7-17z"/><path d="M80 36c5 7 7 12 7 17a7 7 0 0 1-14 0c0-5 2-10 7-17z"/></g></svg>';
  }
  return '<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" fill="#f4f1ec"/><g fill="none" stroke="#c9a96a" stroke-width="5"><circle cx="40" cy="47" r="17"/><circle cx="80" cy="47" r="17"/></g><g fill="none" stroke="#e8d3a6" stroke-width="2"><path d="M27 40q13 6 26 0M67 40q13 6 26 0"/></g></svg>';
}

function renderFeedbackRow(time) {
  return `<div class="answer__footer"><span class="answer__icons" aria-hidden="true">${ICONS.thumbUp}${ICONS.thumbDown}<span class="answer__divider"></span>${ICONS.share}</span><span class="answer__time">${time}</span></div>`;
}

function renderLongForm() {
  const field = (label, placeholder, isRequired = false, isWide = false) => `<label class="long-form__field${isWide ? " long-form__field--wide" : ""}"><span>${label}${isRequired ? ' <b aria-hidden="true">*</b>' : ""}</span><span class="long-form__input">${placeholder}</span></label>`;
  return `<div class="long-form" aria-label="Contact Support Form, 6 fields">
    <p class="long-form__title">Contact Support Form</p>
    <p class="long-form__note">Fields marked with * are required.</p>
    <div class="long-form__grid">
      ${field("First Name", "Enter your first name", true)}
      ${field("Last Name", "Last Name", true)}
      ${field("Email", "Enter your Email", false, true)}
      ${field("Phone Number", "Enter your phone number", false, true)}
      ${field("Choose a department", "-", false, true)}
      <label class="long-form__field long-form__field--wide"><span>Message</span><span class="long-form__input long-form__input--tall"></span></label>
    </div>
    <div class="long-form__actions"><span class="long-form__button">Cancel</span><span class="long-form__button long-form__button--primary">Submit</span></div>
  </div>`;
}

function renderSource(source) {
  return `<p class="answer__source">${ICONS.page}From: <button type="button" class="source-link" data-action="not-in-demo">${escapeHtml(source)} ${ICONS.link}</button></p>`;
}

function renderProducts(productIds) {
  const products = productIds.map((productId) => PRODUCTS.find((product) => product.id === productId));
  return `<div class="product-row">${products.map((product) => `
    <article class="product-card">
      <div class="product-card__art">${renderProductArt(product.art)}</div>
      <h3 class="product-card__name">${product.name}</h3>
      <p class="product-card__price">${product.price}</p>
      <button type="button" class="product-card__add" data-action="not-in-demo">${ICONS.bag}Add</button>
    </article>`).join("")}</div>`;
}

function renderHandoverCard() {
  const isSent = state.handoverStep !== "ask";
  const emailField = isSent
    ? ""
    : `<form class="email-ask" data-action-submit="send-handover" novalidate>
        <label class="email-ask__label" for="handover-email">What's the best email to reach you?</label>
        <div class="email-ask__row">
          <input id="handover-email" type="email" required autocomplete="email" value="${escapeHtml(state.shopperEmail)}" aria-describedby="handover-email-error">
          <button type="submit" class="email-ask__send is-live" aria-label="Send to the ${STORE_NAME} team">${ICONS.send}</button>
        </div>
        <p class="email-ask__error" id="handover-email-error" role="alert"></p>
      </form>`;
  return `<div class="answer">
    <span class="answer__tag">${ICONS.flag}Answer</span>
    <p>Our team replies by email, <strong>usually within 1 business day</strong>. I've written a summary, so you don't have to repeat yourself.</p>
    <div class="summary-card">
      <p class="summary-card__label">What I'll send to the team</p>
      <p class="summary-card__text">${escapeHtml(HANDOVER_SUMMARY)}</p>
    </div>
    ${emailField}
    ${renderFeedbackRow("4:25 PM")}
  </div>`;
}

function renderSentMessage() {
  const isUndoAvailable = state.handoverStep === "sent";
  return `<div class="answer answer--sent">
    <p class="sent-line">${ICONS.check}<span><strong>Sent to the ${STORE_NAME} team.</strong> They'll reply to ${escapeHtml(state.shopperEmail)}, usually within 1 business day.</span></p>
    <div class="sent-line__undo">${isUndoAvailable ? '<button type="button" class="text-link is-live" data-action="undo-handover">Undo</button>' : ""}</div>
  </div>`;
}

function renderMessage(message) {
  if (message.from === "shopper") {
    return `<div class="message message--shopper"><p>${escapeHtml(message.text)}</p><span class="message__time">${message.time}</span></div>`;
  }
  if (message.kind === "typing") {
    return '<div class="typing" aria-label="The assistant is typing"><span></span><span></span><span></span></div>';
  }
  if (message.kind === "followup") {
    return `<div class="answer answer--plain"><p>${escapeHtml(message.text)}</p>${renderFeedbackRow(message.time)}</div>`;
  }
  if (message.kind === "handover") return renderHandoverCard();
  if (message.kind === "sent") return renderSentMessage();
  const body = message.kind === "products" ? `<p>${message.html}</p>${renderProducts(message.productIds)}` : `<p>${message.html}</p>`;
  return `<div class="answer">
    <span class="answer__tag">${ICONS.flag}Answer</span>
    ${body}
    ${message.source ? renderSource(message.source) : ""}
    ${message.hasLongForm ? renderLongForm() : ""}
    ${message.hasFeedback === false ? "" : renderFeedbackRow(message.time || "4:24 PM")}
  </div>`;
}

// A chip without a scripted reply shows the "Not part of this demo." toast and gets no glow.
function renderChipAttributes(chip, isInteractive, liveChips) {
  if (!isInteractive) return { className: "chip", attributes: 'tabindex="-1" aria-hidden="true"' };
  const isLive = !liveChips || liveChips.includes(chip);
  return {
    className: isLive ? "chip is-live" : "chip",
    attributes: isLive ? `data-action="send-chip" data-chip="${escapeHtml(chip)}"` : 'data-action="not-in-demo"',
  };
}

function renderChips(chips, isInteractive, liveChips) {
  if (!chips.length) return "";
  return `<div class="chips">${chips.map((chip) => {
    const { className, attributes } = renderChipAttributes(chip, isInteractive, liveChips);
    return `<button type="button" class="${className}" ${attributes}>${ICONS.sparkle}${escapeHtml(chip)}</button>`;
  }).join("")}</div>`;
}

function readTabLabel(screen) {
  return isRedirectScreen(screen) ? REDIRECT_SCREENS[screen].tab : TAB_LABELS[screen];
}

function readBeforeCaption(screen) {
  return isRedirectScreen(screen) ? REDIRECT_SCREENS[screen].caption : BEFORE_CAPTIONS[screen];
}

function renderWidget({ messages, chips = [], liveChips = null, isInteractive }) {
  return `
    <div class="widget__header">
      <span class="widget__store">${STORE_NAME}</span>
      <span class="widget__tab"><span>${escapeHtml(readTabLabel(state.screen))}</span>${ICONS.close}</span>
      <span class="widget__tab-add" aria-hidden="true">${ICONS.plus}</span>
      <span class="widget__tools" aria-hidden="true">${ICONS.bag}${ICONS.dots}${ICONS.chevron}</span>
    </div>
    <div class="widget__messages"${isInteractive ? ' id="messages" aria-live="polite"' : ""}>
      ${messages.map(renderMessage).join("")}
      ${renderChips(chips, isInteractive, liveChips)}
    </div>
    <div class="widget__composer">
      <button type="button" class="widget__input" ${isInteractive ? 'data-action="not-in-demo"' : 'tabindex="-1" aria-hidden="true"'}>What do you want to ask?</button>
      <span class="widget__send" aria-hidden="true">${ICONS.send}</span>
    </div>
    <p class="widget__powered">Powered by <span class="wordmark wordmark--tiny">chatsi</span></p>`;
}

function renderChatScreens() {
  const beforeWidget = document.getElementById("widget-before");
  beforeWidget.innerHTML = renderWidget({ messages: buildBeforeMessages(state.screen), isInteractive: false });
  beforeWidget.setAttribute("aria-label", "Today's widget, rebuilt with fictional data");

  const afterChat = buildAfterChat(state.screen);
  const messages = state.isTyping ? [...afterChat.messages, { kind: "typing" }] : afterChat.messages;
  const afterWidget = document.getElementById("widget-after");
  afterWidget.innerHTML = renderWidget({ messages, chips: state.isTyping ? [] : afterChat.chips, liveChips: afterChat.liveChips, isInteractive: true });
  afterWidget.setAttribute("aria-label", "Concept widget");
  document.getElementById("before-caption").textContent = `${readBeforeCaption(state.screen)} (rebuilt with fictional data)`;

  const messageList = document.getElementById("messages");
  const isAtStart = (state.screen === "handover" && state.handoverStep === "ask") || (isRedirectScreen() && !state.pickedChips[state.screen]);
  if (messageList) messageList.scrollTop = isAtStart ? 0 : messageList.scrollHeight;
}

/* ---------- Brand screen ---------- */

const CONFLICT_CHOICES = {
  condition: "The agent now explains the condition.",
  always: "The agent now says returns are always free.",
  edit: "Your edited answer is now live.",
};

const ANSWER_PREVIEWS = {
  before: "Yes, we offer complimentary shipping and returns on all orders.",
  condition: "Only with Return Coverage. If you add it at checkout, the return label is free. Without it, you pay the return shipping.",
  always: "Yes, return shipping is always free. We email you a prepaid label.",
  edit: "Return shipping is free with Return Coverage ($4.95 at checkout). Without it, you pay the label. Gifts can be returned within 30 days.",
};

function renderSidebar() {
  const items = ["Overview", "Conversations", "Knowledge Hub", "Insights", "Settings"];
  return `<aside class="app-sidebar">
    <div class="app-sidebar__brand"><span class="wordmark wordmark--light">chatsi</span></div>
    <p class="app-sidebar__store">${STORE_NAME}</p>
    <ul>${items.map((item) => `<li${item === "Knowledge Hub" ? ' class="is-active" aria-current="page"' : ""}><button type="button" data-action="not-in-demo">${escapeHtml(item)}</button></li>`).join("")}</ul>
  </aside>`;
}

function renderConflictActions() {
  if (state.conflictChoice) {
    return `<div class="conflict__actions conflict__actions--done">
      <p class="resolved-line">${ICONS.check}<span>${escapeHtml(CONFLICT_CHOICES[state.conflictChoice])}</span></p>
      <button type="button" class="text-link is-live" data-action="undo-conflict">Undo</button>
    </div>`;
  }
  return `<div class="conflict__actions">
    <button type="button" class="button button--primary is-live" data-action="resolve-conflict" data-choice="condition">Use the condition</button>
    <button type="button" class="button button--secondary is-live" data-action="resolve-conflict" data-choice="always">Returns are always free</button>
    <button type="button" class="button button--ghost is-live" data-action="resolve-conflict" data-choice="edit">Edit the answer</button>
  </div>`;
}

const SCOPE_TOPICS = [
  { label: "Recipes and food", count: 21 },
  { label: "Code", count: 9 },
  { label: "Diet and health", count: 6 },
];

const SCOPE_CHOICES = {
  redirect: "The agent now says no kindly, with 3 suggestions.",
  edit: "Your own reply is now live for these topics.",
};

function renderScopeActions() {
  if (state.scopeChoice) {
    return `<div class="conflict__actions conflict__actions--done">
      <p class="resolved-line">${ICONS.check}<span>${escapeHtml(SCOPE_CHOICES[state.scopeChoice])}</span></p>
      <button type="button" class="text-link is-live" data-action="undo-scope">Undo</button>
    </div>`;
  }
  return `<div class="conflict__actions">
    <button type="button" class="button button--primary is-live" data-action="resolve-scope" data-choice="redirect">Use a friendly redirect</button>
    <button type="button" class="button button--ghost is-live" data-action="resolve-scope" data-choice="edit">Edit the reply</button>
  </div>`;
}

function renderScopeCard() {
  const shopperSees = state.scopeChoice
    ? "\"Recipes are outside what I know, but…\" plus 3 suggestions"
    : "\"Sorry, I couldn't process your request. Please try again later.\"";
  return `<section class="scope card" aria-labelledby="scope-title">
    <h2 id="scope-title">Questions outside the agent's scope</h2>
    <p class="scope__lead">This week, shoppers asked about: <span class="conflict__example">(example numbers)</span></p>
    <ul class="scope__list">${SCOPE_TOPICS.map((topic) => `<li>${escapeHtml(topic.label)} <strong>${topic.count}</strong></li>`).join("")}</ul>
    <p class="scope__sees"><span>Shoppers see</span>${escapeHtml(shopperSees)}</p>
    ${renderScopeActions()}
  </section>`;
}

function renderConflictScreen() {
  const previewText = ANSWER_PREVIEWS[state.conflictChoice || "before"];
  const statusBadge = state.conflictChoice
    ? `<span class="badge badge--success">${ICONS.check}Resolved</span>`
    : `<span class="badge badge--warning">${ICONS.alert}Needs a decision</span>`;
  return `<div class="app">
    ${renderSidebar()}
    <div class="app-main">
      <header class="app-header">
        <div>
          <p class="app-header__eyebrow">Knowledge Hub</p>
          <h1>Content checks</h1>
        </div>
        <p class="app-header__meta">Checked today, 9:00 AM · 214 pages and policies</p>
      </header>
      <div class="app-grid">
        <div class="app-column">
        <section class="conflict card" aria-labelledby="conflict-title">
          <div class="conflict__head">${statusBadge}<span class="conflict__where">Shipping &amp; Returns page</span></div>
          <h2 id="conflict-title">Conflicting policy found</h2>
          <p class="conflict__lead">Two lines on your returns page disagree. The agent used the first one.</p>
          <div class="quotes">
            <blockquote><span class="quotes__label">Line 1 · top of the page</span>"Free shipping and returns on all orders."</blockquote>
            <blockquote><span class="quotes__label">Line 14 · Return shipping</span>"Without Return Coverage, you pay the return shipping."</blockquote>
          </div>
          <p class="conflict__impact"><strong>12 shoppers</strong> asked about return shipping this week. The agent told them it is free. <span class="conflict__example">(example number)</span></p>
          <p class="conflict__question">Which is right?</p>
          ${renderConflictActions()}
        </section>
        ${renderScopeCard()}
        </div>
        <aside class="preview card" aria-labelledby="preview-title">
          <h2 id="preview-title">What shoppers see</h2>
          <p class="preview__question">"If I return the studs, is return shipping free?"</p>
          <div class="preview__answer"><span class="answer__tag">${ICONS.flag}Answer</span><p>${escapeHtml(previewText)}</p>${state.conflictChoice ? `<p class="answer__source">${ICONS.page}From: Shipping &amp; Returns</p>` : ""}</div>
        </aside>
      </div>
    </div>
  </div>`;
}

/* ---------- Frame ---------- */

function isChatScreen(screen = state.screen) {
  return CHAT_SCREENS.includes(screen);
}

function renderScreenControls() {
  const replayButton = `<button type="button" class="replay-button" data-action="replay-screen">${ICONS.replay}Replay</button>`;
  const handoverSteps = state.screen === "handover"
    ? `<div class="segmented" role="group" aria-label="Handover step">${["ask", "sent", "call"].map((step) => `<button type="button" data-handover-step="${step}" aria-pressed="${state.handoverStep === step}">${{ ask: "1 Ask", sent: "2 Sent", call: "3 Call" }[step]}</button>`).join("")}</div>`
    : "";
  document.getElementById("screen-controls").innerHTML = handoverSteps + replayButton.replace('class="replay-button"', 'class="control-button control-button--phone-only"');
  document.getElementById("stage-actions").innerHTML = handoverSteps + replayButton;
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
  document.getElementById("mobile-bar-label").textContent = stepButton.dataset.shortLabel || stepButton.textContent.replace(/^\d+\s/, "");
  updateFindingNote();
  renderScreenControls();
}

function renderScreen() {
  renderFrame();
  if (isChatScreen()) {
    renderChatScreens();
  } else {
    document.getElementById("dashboard").innerHTML = renderConflictScreen();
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
  state.pickedChips = {};
  state.returnsFollowUp = null;
  state.handoverStep = "ask";
  state.shopperEmail = SHOPPER_EMAIL;
  state.conflictChoice = null;
  state.scopeChoice = null;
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
  "send-chip": (element) => {
    const chip = element.dataset.chip;
    if (isRedirectScreen()) {
      const screen = state.screen;
      replyAfterTyping(() => { state.pickedChips[screen] = true; });
      return;
    }
    if (state.screen === "returns") {
      const topicId = Object.keys(RETURNS_FOLLOW_UPS).find((key) => RETURNS_FOLLOW_UPS[key].question === chip);
      replyAfterTyping(() => { state.returnsFollowUp = topicId; });
      return;
    }
    if (state.screen === "handover") replyAfterTyping(() => { state.handoverStep = "call"; });
  },
  "undo-handover": () => {
    state.handoverStep = "ask";
    renderScreen();
    document.getElementById("handover-email")?.focus();
  },
  "resolve-conflict": (element) => {
    state.conflictChoice = element.dataset.choice;
    renderScreen();
    document.querySelector('[data-action="undo-conflict"]')?.focus();
  },
  "resolve-scope": (element) => {
    state.scopeChoice = element.dataset.choice;
    renderScreen();
    document.querySelector('[data-action="undo-scope"]')?.focus();
  },
  "undo-scope": () => {
    state.scopeChoice = null;
    renderScreen();
    document.querySelector('[data-action="resolve-scope"]')?.focus();
  },
  "undo-conflict": () => {
    state.conflictChoice = null;
    renderScreen();
    document.querySelector('[data-action="resolve-conflict"]')?.focus();
  },
};

function submitHandover(form) {
  const input = form.querySelector("#handover-email");
  const error = form.querySelector("#handover-email-error");
  const email = input.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    error.textContent = "Enter an email like name@example.com, so the team can reply.";
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }
  state.shopperEmail = email;
  replyAfterTyping(() => { state.handoverStep = "sent"; });
}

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
  const stepButton = event.target.closest("button[data-handover-step]");
  if (stepButton) {
    clearTimeout(typingTimer);
    state.isTyping = false;
    state.handoverStep = stepButton.dataset.handoverStep;
    renderScreen();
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
  if (form.dataset.actionSubmit === "send-handover") submitHandover(form);
});

document.addEventListener("input", (event) => {
  if (event.target.id !== "handover-email") return;
  state.shopperEmail = event.target.value;
  event.target.removeAttribute("aria-invalid");
  const error = document.getElementById("handover-email-error");
  if (error) error.textContent = "";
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
if (params.get("chip") === "1") state.pickedChips[state.screen] = true;
document.getElementById("hints-toggle").checked = state.isHintsOn;
showScreen(state.screen);
// Max's rule: the disclaimer shows on every start, on every device. Only screenshot mode skips it.
if (!isShotMode) showDisclaimer();
