// Mock data comes from the real Android app (Dec 2026). Today in the story is Friday, Dec 4.
const FREE_PLAN_GB = 2;
const RESET_DATE_LABEL = "Jan 1";
const DAYS_UNTIL_RESET = 28;
const LOW_DATA_FRACTION = 0.8;
const PROMO = { title: "Cyber Monday", priceLabel: "$29", period: "year", endsLabel: "Dec 7" };
const PRICES = { monthly: "48,99 RON", yearly: "379,99 RON", yearlyPerMonth: "31,67 RON", yearlySaving: "35%" };
// Fictional hash. The real screenshot shows a generated hash, so the demo never reuses it.
// example.com is reserved for examples (RFC 2606), so the demo address can never reach a real person.
const DEMO_EMAIL = "jordan.lee@example.com";
const DEMO_ACCOUNT_HASH = "0x7c3e91d04a6b2f58e19a0c47b3d6f2a1";

const USED_GB_BY_SCREEN = { home: 1.2, warn: 1.6, cap: 2.0, vpn: 1.2 };
const RING_USAGE_OPTIONS = [1.2, 1.7, 2.0];

const SCREENS = ["home", "warn", "cap", "paywall", "restrictive", "ring", "vpn", "account"];

const BEFORE_BY_SCREEN = {
  home: { src: "assets/before-home.jpg", alt: "Current Windscribe home screen, connected. The only data indicator is a small 2.00 GB circle in the bottom banner." },
  ring: { src: "assets/before-home.jpg", alt: "Current Windscribe home screen, connected. The connect button has a green ring that only means connected." },
  paywall: { src: "assets/before-paywall.jpg", alt: "Current Windscribe Pro screen. Yearly 379,99 RON shows 3166.58/month." },
  restrictive: { src: "assets/before-restrictive.jpg", alt: "Current Restrictive Network Detected screen with Export Log and Contact Support buttons only." },
  vpn: { src: "assets/before-vpn.jpg", alt: "Current VPN permission error: a grey dialog titled Error with technical text and an OK button, over a Disconnect sheet." },
  account: { src: "assets/before-account.jpg", alt: "Current sign-up screen with Standard and Hashed tabs and no explanation of the difference." },
};

const FINDING_BY_SCREEN = {
  home: "<b>The data cap is almost invisible today.</b> The only sign of the free allowance is a small “2.00 GB” circle in the upsell banner. The concept shows usage, the limit and the reset date in one meter. The banner below only makes the offer. Tap the meter.",
  warn: "<b>No warning today before the data runs out.</b> At 80% the app gives one calm heads-up: in the app it’s a banner next to the meter, and only when the app is in the background it’s a notification. Switch “App open / In background” at the top.",
  cap: "<b>Running out should be honest.</b> The VPN is off, so the user is told they are not protected, with three real choices. No guilt copy, no fake timers. Switch “Promo running” to see the regular price.",
  paywall: "<b>The yearly price shows “3166.58/month”, 100× too high,</b> with mixed number formats and no currency. The fixed version shows 31,67 RON/month and the News Feed promo the user tapped through from.",
  restrictive: "<b>Today this screen sends the user to “Emergency Connect on the main screen”</b>, but they are inside sign-up and can’t reach it. The concept puts Emergency Connect here as the main action.",
  ring: "<b>Concept B: the data lives on the button you already look at.</b> A thin ring around the connect button fills with your free data: green, amber below 20%, red when empty. Pro users don’t see it. Tap the button to watch it fill, or try the usage and plan switches at the top.",
  vpn: "<b>Today: a grey “Error” box about “VPN permission” and “Always-on in all profiles”, with only OK.</b> The concept says what is wrong in plain words, opens the right Android setting, and keeps the technical text behind “Details”.",
  account: "<b>Today: “Standard / Hashed” tabs, a raw hash and a checkbox, with no explanation.</b> The concept asks one plain question and explains each option by what it means for recovery. The hash and its warning appear only when the user picks it.",
};

const state = {
  screen: "home",
  view: "after",
  isPromoRunning: true,
  isShotMode: false,
  sheet: null,
  isBannerDismissed: false,
  isAppInBackground: false,
  isConnected: true,
  selectedPlan: "promo",
  screenBeforePaywall: "cap",
  emergencyConnectStatus: "idle",
  toast: null,
  isProUser: false,
  ringUsedGigabytes: 1.2,
  ringConnection: "on",
  ringFractionShown: 0,
  isVpnDetailsOpen: false,
  accountType: "email",
  isHashBackupConfirmed: false,
};

const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  power: '<path d="M12 3v9"/><path d="M6.3 7.2a8 8 0 1 0 11.4 0"/>',
  chevronRight: '<path d="M9 6l6 6-6 6"/>',
  chevronLeft: '<path d="M15 6l-6 6 6 6"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  terminal: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M8 10l3 2-3 2M13 15h3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  dots: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M9 16a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19" r="1"/>',
  data: '<path d="M4 18V12M9 18V8M14 18V5M19 18v-4"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  shieldOff: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M4 4l16 16"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M14 9l2 2"/>',
  layers: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 16l8 4 8-4"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 16V6a2 2 0 0 1 2-2h8"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/><path d="M9.5 12.2l1.8 1.8 3.4-3.6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  navBack: '<path d="M15 5l-7 7 7 7"/>',
  navHome: '<circle cx="12" cy="12" r="7"/>',
  navRecents: '<path d="M7 5v14M12 5v14M17 5v14"/>',
};

function renderIcon(name, extraClass = "") {
  return `<svg class="icon ${extraClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

function formatGigabytes(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function getUsedGigabytes() {
  if (state.screen === "ring") return state.ringUsedGigabytes;
  return USED_GB_BY_SCREEN[state.screen] ?? USED_GB_BY_SCREEN.home;
}

function getMeterLevel(usedGigabytes) {
  if (usedGigabytes >= FREE_PLAN_GB) return "empty";
  if (usedGigabytes >= FREE_PLAN_GB * LOW_DATA_FRACTION) return "low";
  return "ok";
}

/* ---------- Shared phone chrome ---------- */

function renderStatusBar() {
  return `
    <div class="status-bar" aria-hidden="true">
      <span>23:00</span>
      <span class="status-bar__icons">
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="4.3" y="5.5" width="3" height="6.5" rx="1"/><rect x="8.6" y="3" width="3" height="9" rx="1"/><rect x="12.9" y="0" width="3" height="12" rx="1"/></svg>
        <span class="status-bar__battery">55</span>
      </span>
    </div>`;
}

function renderAndroidNav() {
  return `
    <div class="android-nav" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICONS.navRecents}</svg>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICONS.navHome}</svg>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICONS.navBack}</svg>
    </div>`;
}

function renderMeter(usedGigabytes, { isInteractive = true } = {}) {
  const level = getMeterLevel(usedGigabytes);
  const percent = Math.min(100, (usedGigabytes / FREE_PLAN_GB) * 100);
  const tag = isInteractive ? "button" : "div";
  const attributes = isInteractive ? 'type="button" data-action="open-plan-sheet"' : "";
  return `
    <${tag} class="meter meter--${level}" ${attributes}>
      <div class="meter__row">
        <span class="meter__label">Free plan</span>
        <span class="meter__value"><b>${formatGigabytes(usedGigabytes)}</b> of ${FREE_PLAN_GB} GB used · resets ${RESET_DATE_LABEL}${isInteractive ? '<span class="meter__chevron" aria-hidden="true">›</span>' : ""}</span>
      </div>
      <div class="meter__bar" role="progressbar" aria-label="Free data used" aria-valuemin="0" aria-valuemax="${FREE_PLAN_GB}" aria-valuenow="${usedGigabytes}" aria-valuetext="${formatGigabytes(usedGigabytes)} of ${FREE_PLAN_GB} GB"><i style="width:${percent}%"></i></div>
    </${tag}>`;
}

function renderLocationRows() {
  const rows = [
    ["ro", "Best Location", "chevronRight"],
    ["us", "US Central", "plus"],
    ["us", "US East", "plus"],
    ["us", "US West", "plus"],
    ["ca", "Canada East", "plus"],
    ["ca", "Canada West", "plus"],
    ["at", "Austria", "plus"],
  ];
  return rows.map(([flag, name, action]) => `
    <div class="row"><span class="flag flag--${flag}" aria-hidden="true"></span>${name}<span class="row__action">${renderIcon(action)}</span></div>`).join("");
}

function renderUpsell() {
  return `
    <button type="button" class="upsell" data-action="open-email-sheet">
      <span class="upsell__icon">${renderIcon("mail")}</span>
      <span class="upsell__line">Get 10 GB free every month<span class="upsell__sub">Confirm your email</span></span>
      ${renderIcon("chevronRight")}
    </button>`;
}

function renderLocationsPanel({ top = "", isUpsellVisible = true } = {}) {
  return `
    <section class="panel" aria-label="Locations">
      ${top}
      <div class="tabs" aria-hidden="true">${renderIcon("compass")}${renderIcon("heart")}${renderIcon("pin")}${renderIcon("terminal")}${renderIcon("search")}</div>
      <div class="list__title">All locations (200)</div>
      <div class="list">${renderLocationRows()}</div>
      ${isUpsellVisible ? renderUpsell() : ""}
    </section>`;
}

function renderServerRows(isOn) {
  // Reserved documentation IPs (RFC 5737), so the demo shows no real address.
  const ipAddress = isOn ? "198.51.100.73" : "203.0.113.24";
  return `
    <div class="protocol"><span class="pill">${isOn ? "ON" : "OFF"}</span><span class="protocol__name">WireGuard 443</span><span class="protocol__chevron" aria-hidden="true">›</span></div>
    <div class="location"><b>Bucharest</b> No Vampires</div>
    <div class="network">
      <span class="network__name">${renderIcon("wifi")} MAGTICOM ›</span>
      <span class="network__ip">${ipAddress} ${renderIcon("dots")}</span>
    </div>`;
}

/* ---------- Screens 1–3 and VPN error: home ---------- */

function renderHome({ usedGigabytes, isConnected, panelTop = "", isUpsellVisible = true, overlay = "" }) {
  const isOn = isConnected;
  return `
    <div class="app">
      <header class="header ${isOn ? "header--on" : ""}">
        ${renderStatusBar()}
        <div class="header__top">
          <button class="icon-button" type="button" data-action="noop" aria-label="Menu">${renderIcon("menu")}</button>
          <span class="wordmark">windscribe</span>
        </div>
        <button class="connect ${usedGigabytes >= FREE_PLAN_GB ? "is-disabled" : ""}" type="button" data-action="toggle-connect" aria-label="${isOn ? "Disconnect" : "Connect"}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${ICONS.power}</svg>
        </button>
        ${renderServerRows(isOn)}
        ${renderMeter(usedGigabytes)}
      </header>
      ${renderLocationsPanel({ top: panelTop, isUpsellVisible })}
      ${renderAndroidNav()}
      ${overlay}
    </div>`;
}

function renderHeadsUpBanner() {
  return `
    <div class="heads-up" role="status">
      <p class="heads-up__text"><b>400 MB left this month.</b> Confirm your email to get 10 GB, or go Pro for unlimited.</p>
      <div class="heads-up__actions">
        <button class="button button--primary button--small" type="button" data-action="open-email-sheet">Get 10 GB free</button>
        <button class="button button--ghost-small" type="button" data-action="open-paywall">Go Pro</button>
      </div>
      <button class="icon-button heads-up__close" type="button" data-action="dismiss-banner" aria-label="Dismiss">${renderIcon("close")}</button>
    </div>`;
}

function renderLauncherWithNotification() {
  return `
    <div class="launcher">
      ${renderStatusBar()}
      <button type="button" class="notification" data-action="open-app-from-notification" aria-label="Windscribe notification: 400 MB of free data left. Open the app.">
        <span class="notification__icon" aria-hidden="true">w</span>
        <span class="notification__app">Windscribe · now</span>
        <span class="notification__title">400 MB of free data left</span>
        <span class="notification__body">Confirm your email to get 10 GB, or go Pro for unlimited.</span>
      </button>
      <div class="launcher__clock" aria-hidden="true">23:00<span>Friday, December 4</span></div>
      <div class="launcher__dock" aria-hidden="true"><i></i><i></i><i class="launcher__app">w</i><i></i></div>
      ${renderAndroidNav()}
    </div>`;
}

function renderPlanSheet() {
  return `
    <div class="scrim" data-action="close-sheet"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="plan-sheet-title">
      <div class="sheet__grip"></div>
      <h2 class="sheet__title" id="plan-sheet-title">Your free plan</h2>
      ${renderMeter(getUsedGigabytes(), { isInteractive: false })}
      <ul class="facts">
        <li>${renderIcon("data")}<span>You get ${FREE_PLAN_GB} GB of protected data each month.</span></li>
        <li>${renderIcon("calendar")}<span>It resets on ${RESET_DATE_LABEL}, then on the 1st of every month.</span></li>
        <li>${renderIcon("shieldOff")}<span>When it runs out, the VPN turns off. We tell you before that happens.</span></li>
      </ul>
      <div class="sheet__actions">
        <button class="button button--primary" type="button" data-action="open-email-sheet">${renderIcon("mail")} Confirm email, get 10 GB free</button>
        <button class="button button--secondary" type="button" data-action="open-paywall">Go Pro for unlimited data</button>
      </div>
    </div>`;
}

function renderEmailSheet() {
  return `
    <div class="scrim" data-action="close-sheet"></div>
    <form class="sheet" role="dialog" aria-modal="true" aria-labelledby="email-sheet-title" data-form="email">
      <div class="sheet__grip"></div>
      <h2 class="sheet__title" id="email-sheet-title">Get 10 GB free every month</h2>
      <p class="sheet__lead">Add your email and open the link we send. Your free data goes from ${FREE_PLAN_GB} GB to 10 GB a month. We only use it for your account.</p>
      <label for="email-field" class="field-label">Email</label>
      <input class="field" id="email-field" type="email" value="${DEMO_EMAIL}" placeholder="you@example.com" autocomplete="off">
      <div class="sheet__actions">
        <button class="button button--primary" type="submit">Send confirmation link</button>
        <button class="button button--text" type="button" data-action="close-sheet">Not now</button>
      </div>
    </form>`;
}

function renderCapSheet() {
  const proSubtitle = state.isPromoRunning
    ? `<span class="choice__promo">${PROMO.title}: ${PROMO.priceLabel}/${PROMO.period} until ${PROMO.endsLabel}</span>`
    : `Unlimited data from ${PRICES.yearlyPerMonth}/month`;
  return `
    <div class="scrim"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="cap-title">
      <div class="sheet__grip"></div>
      <div class="cap-badge">${renderIcon("shieldOff")}</div>
      <h2 class="sheet__title" id="cap-title">You’ve used your 2 GB for December</h2>
      <p class="sheet__lead">Windscribe is off. You’re no longer protected, and your traffic goes through MAGTICOM directly.</p>
      ${renderMeter(FREE_PLAN_GB, { isInteractive: false })}
      <div class="sheet__actions">
        <button class="choice choice--primary" type="button" data-action="open-email-sheet">
          <span class="choice__title">Get 10 GB free</span><span class="choice__sub">Confirm your email. It takes about a minute.</span>${renderIcon("chevronRight")}
        </button>
        <button class="choice" type="button" data-action="open-paywall">
          <span class="choice__title">Go Pro</span><span class="choice__sub">${proSubtitle}</span>${renderIcon("chevronRight")}
        </button>
        <button class="choice" type="button" data-action="wait-for-reset">
          <span class="choice__title">Wait until ${RESET_DATE_LABEL}</span><span class="choice__sub">Free data comes back in ${DAYS_UNTIL_RESET} days.</span>${renderIcon("chevronRight")}
        </button>
      </div>
    </div>`;
}

function renderVpnPermissionSheet() {
  const isOpen = state.isVpnDetailsOpen;
  return `
    <div class="scrim" data-action="close-sheet"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="vpn-title" aria-describedby="vpn-lead">
      <div class="sheet__grip"></div>
      <div class="cap-badge cap-badge--neutral">${renderIcon("layers")}</div>
      <h2 class="sheet__title" id="vpn-title">Another VPN app is in the way</h2>
      <p class="sheet__lead" id="vpn-lead">Android runs one VPN at a time, and another app is set to stay on. Turn that setting off, then connect again.</p>
      <button class="details-toggle" type="button" data-action="toggle-vpn-details" aria-expanded="${isOpen}" aria-controls="vpn-details">
        Details ${renderIcon("chevronDown", isOpen ? "is-flipped" : "")}
      </button>
      <div class="details" id="vpn-details" ${isOpen ? "" : "hidden"}>
        <p>Android did not give Windscribe VPN permission. This usually happens when another VPN app has <b>Always-on VPN</b> turned on.</p>
        <ol>
          <li>Open <b>Settings › Network › VPN</b>.</li>
          <li>Tap the settings icon next to the other VPN app.</li>
          <li>Turn off <b>Always-on VPN</b>. Do the same in your work profile, if you have one.</li>
        </ol>
      </div>
      <div class="sheet__actions">
        <button class="button button--primary" type="button" data-action="toast" data-message="Opens Android Settings › Network › VPN.">Open Android VPN settings</button>
        <button class="button button--text" type="button" data-action="close-sheet">Not now</button>
      </div>
    </div>`;
}

/* ---------- Concept B: data ring home ---------- */

const RING_RADIUS = 84;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getRingFraction() {
  if (state.ringConnection === "connecting") return 0;
  return Math.min(1, state.ringUsedGigabytes / FREE_PLAN_GB);
}

function renderDataRing() {
  const level = getMeterLevel(state.ringUsedGigabytes);
  const fraction = getRingFraction();
  const startOffset = RING_CIRCUMFERENCE * (1 - state.ringFractionShown);
  const targetOffset = RING_CIRCUMFERENCE * (1 - fraction);
  return `
    <svg class="ring ring--${level}" viewBox="0 0 184 184" aria-hidden="true">
      <circle class="ring__track" cx="92" cy="92" r="${RING_RADIUS}"/>
      <circle class="ring__value" cx="92" cy="92" r="${RING_RADIUS}"
        stroke-dasharray="${RING_CIRCUMFERENCE}" stroke-dashoffset="${startOffset}" data-target-offset="${targetOffset}"/>
    </svg>`;
}

function renderRingHome() {
  const isPro = state.isProUser;
  const connection = state.ringConnection;
  const isOn = connection === "on";
  const isEmpty = !isPro && state.ringUsedGigabytes >= FREE_PLAN_GB;
  const level = getMeterLevel(state.ringUsedGigabytes);
  const isPulsing = !isPro && isOn && level === "low";
  const label = isPro
    ? '<span class="ring-label__pro">Pro</span> Unlimited data'
    : `<b>${formatGigabytes(state.ringUsedGigabytes)}</b> of ${FREE_PLAN_GB} GB · resets ${RESET_DATE_LABEL}`;
  const labelTag = isPro ? "p" : "button";
  const labelAttributes = isPro ? "" : 'type="button" data-action="open-plan-sheet"';
  const buttonLabel = connection === "connecting" ? "Connecting" : isOn ? "Disconnect" : "Connect";
  return `
    <div class="app">
      <header class="header header--ring ${isOn || connection === "connecting" ? "header--on" : ""}">
        ${renderStatusBar()}
        <div class="header__top">
          <button class="icon-button" type="button" data-action="noop" aria-label="Menu">${renderIcon("menu")}</button>
          <span class="wordmark">windscribe</span>
        </div>
        <div class="ring-hero">
          <div class="ring-wrap ${isPulsing ? "is-pulsing" : ""} ${connection === "connecting" ? "is-connecting" : ""} ${isOn ? "" : "is-off"}">
            ${isPro ? "" : renderDataRing()}
            <span class="ring-spinner" aria-hidden="true"></span>
            <button class="connect connect--ring ${isEmpty ? "is-disabled" : ""}" type="button" data-action="ring-toggle-connect" aria-label="${buttonLabel}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${ICONS.power}</svg>
            </button>
          </div>
          <${labelTag} class="ring-label ring-label--${isPro ? "pro" : level}" ${labelAttributes}>${label}</${labelTag}>
        </div>
        ${renderServerRows(isOn)}
      </header>
      ${renderLocationsPanel({ isUpsellVisible: !isPro })}
      ${renderAndroidNav()}
      ${renderSheet()}
      ${renderToast()}
    </div>`;
}

function animateRingToTarget() {
  const ringValue = document.querySelector("#phone .ring__value");
  if (!ringValue) return;
  // Reading the layout commits the start offset, so the CSS transition runs to the target.
  ringValue.getBoundingClientRect();
  ringValue.style.strokeDashoffset = ringValue.dataset.targetOffset;
  state.ringFractionShown = getRingFraction();
}

/* ---------- Paywall ---------- */

function renderPlanCard({ id, name, price, note, badge = "" }) {
  const isSelected = state.selectedPlan === id;
  return `
    <button type="button" class="plan" role="radio" aria-checked="${isSelected}" data-action="select-plan" data-plan="${id}">
      <span class="plan__radio" aria-hidden="true"></span>
      <span class="plan__name">${name} ${badge}</span>
      <span class="plan__price">${price}</span>
      <span class="plan__note">${note}</span>
    </button>`;
}

function getSubscribeLabel() {
  if (state.selectedPlan === "promo") return `Subscribe for ${PROMO.priceLabel}/${PROMO.period}`;
  if (state.selectedPlan === "yearly") return `Subscribe for ${PRICES.yearly}/year`;
  return `Subscribe for ${PRICES.monthly}/month`;
}

function renderPaywall() {
  const promoCard = state.isPromoRunning ? `
    <button type="button" class="plan plan--promo" role="radio" aria-checked="${state.selectedPlan === "promo"}" data-action="select-plan" data-plan="promo">
      <span class="plan__radio" aria-hidden="true"></span>
      <span class="promo-label">${PROMO.title} · ends ${PROMO.endsLabel}</span>
      <span class="plan__price">${PROMO.priceLabel} USD <small>/ year</small></span>
      <span class="plan__note">The same Pro offer as in your News Feed.</span>
    </button>` : "";
  return `
    <div class="paywall">
      <div class="stars"></div>
      ${renderStatusBar()}
      <button class="icon-button paywall__close" type="button" data-action="close-paywall" aria-label="Close">${renderIcon("close")}</button>
      <div class="paywall__body">
        <div class="paywall__brand"><span class="wordmark">windscribe</span><span class="pro-tag">PRO</span></div>
        <svg class="paywall__hero" viewBox="0 0 350 120" aria-hidden="true">
          <defs><linearGradient id="trail" x1="0" x2="1"><stop offset="0" stop-color="#55ff8a" stop-opacity="0"/><stop offset="1" stop-color="#9fd4ff"/></linearGradient></defs>
          <g stroke="rgba(160,190,255,.18)" fill="none"><path d="M0 112 L350 112"/><path d="M175 112 L40 150 M175 112 L310 150 M175 112 L110 150 M175 112 L240 150"/></g>
          <ellipse cx="175" cy="62" rx="120" ry="30" fill="none" stroke="rgba(255,255,255,.14)"/>
          <path d="M70 88 Q160 40 262 34" stroke="url(#trail)" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="262" cy="34" r="7" fill="#fff"/>
          <g fill="#55ff8a"><path d="M110 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
          <g fill="#ffc24b"><path d="M240 80l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z"/></g>
          <g fill="#c79bff"><path d="M78 56l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z"/></g>
        </svg>
        <div class="features">
          <div class="feature"><b>Unlimited everything</b><span>Use on all devices, with no data limits</span>${renderIcon("star")}</div>
          <div class="feature"><b>All VPN locations</b><span>Servers in 130 cities</span>${renderIcon("star")}</div>
          <div class="feature"><b>Increased speed and security</b><span>Blocks 99.9% of malicious websites and trackers</span>${renderIcon("star")}</div>
        </div>
        <div class="plans" role="radiogroup" aria-label="Plan">
          ${promoCard}
          ${renderPlanCard({ id: "monthly", name: "Monthly", price: PRICES.monthly, note: "Billed monthly.<br>Cancel any time." })}
          ${renderPlanCard({ id: "yearly", name: "Yearly", badge: `<span class="save-tag">−${PRICES.yearlySaving}</span>`, price: PRICES.yearly, note: `<b>= ${PRICES.yearlyPerMonth}/month</b><br>Billed annually<br>Save ${PRICES.yearlySaving}` })}
        </div>
      </div>
      <div class="paywall__footer">
        <button class="subscribe" type="button" data-action="subscribe">${getSubscribeLabel()}</button>
        <p class="legal">Manage or cancel in Play Store account settings. All prices include applicable taxes.</p>
      </div>
      ${renderAndroidNav()}
    </div>`;
}

/* ---------- Restrictive network ---------- */

function renderBlockedLogo(isConnected) {
  const badge = isConnected
    ? '<circle cx="80" cy="22" r="17" fill="#55ff8a"/><path d="M72 22l6 6 10-11" stroke="#0b0e14" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<path d="M80 4l19 32H61z" fill="#fff"/><path d="M80 15v10" stroke="#0b0e14" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="30" r="2.3" fill="#0b0e14"/>';
  return `
    <svg class="blocked__logo" viewBox="0 0 104 104" aria-hidden="true">
      <path d="M52 10l30 12 12 30-12 30-30 12-30-12-12-30 12-30z" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>
      <path d="M33 38l8 30 11-22 11 22 8-30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      ${badge}
    </svg>`;
}

function renderRestrictive() {
  const status = state.emergencyConnectStatus;
  if (status === "connected") {
    return `
      <div class="blocked">
        ${renderStatusBar()}
        <div class="blocked__body">
          ${renderBlockedLogo(true)}
          <h2 class="blocked__title">Emergency Connect is on</h2>
          <p class="blocked__text">You can create your account now. This connection is only for sign-up and login. It turns off when you finish.</p>
        </div>
        <div class="blocked__actions">
          <button class="button button--primary" type="button" data-action="restart-restrictive">Continue sign-up</button>
        </div>
        ${renderAndroidNav()}
      </div>`;
  }
  const isConnecting = status === "connecting";
  return `
    <div class="blocked">
      ${renderStatusBar()}
      <button class="icon-button blocked__close" type="button" data-action="noop" aria-label="Close">${renderIcon("close")}</button>
      <div class="blocked__body">
        ${renderBlockedLogo(false)}
        <h2 class="blocked__title">Restrictive network detected</h2>
        <p class="blocked__text">This network blocks Windscribe, so we can’t create your account yet. Emergency Connect opens a short, limited connection so you can sign up.</p>
        <p class="blocked__hint">If it doesn’t work, export the log and send it to support.</p>
      </div>
      <div class="blocked__actions">
        <button class="button button--primary" type="button" data-action="emergency-connect" ${isConnecting ? "disabled" : ""}>
          ${isConnecting ? '<span class="spinner"></span> Connecting…' : "Try Emergency Connect"}
        </button>
        <button class="button button--secondary" type="button" data-action="toast" data-message="Log exported to Downloads.">Export log</button>
        <button class="button button--text" type="button" data-action="toast" data-message="Opens a support ticket with the log attached.">Contact support</button>
      </div>
      ${renderAndroidNav()}
    </div>`;
}

/* ---------- Account type ---------- */

const ACCOUNT_TYPES = [
  { id: "email", icon: "mail", title: "Email or Google", tag: "10 GB free a month", text: "Easiest. If you forget your password, reset it by email.", cta: "Continue with email or Google" },
  { id: "username", icon: "user", title: "Username only", text: "No email needed. Only your password can get you back in.", cta: "Continue with a username" },
  { id: "hashed", icon: "key", title: "Hashed account", text: "Most private: no username, no email. Lose the hash and the account is gone.", cta: "Create hashed account" },
];

function renderHashPanel() {
  const isConfirmed = state.isHashBackupConfirmed;
  return `
    <div class="hash-panel">
      <p class="hash-panel__label" id="hash-label">Your account hash</p>
      <p class="hash-panel__value" aria-labelledby="hash-label">${DEMO_ACCOUNT_HASH}</p>
      <div class="hash-panel__actions">
        <button class="button button--ghost-small" type="button" data-action="toast" data-message="Hash copied.">${renderIcon("copy")} Copy</button>
        <button class="button button--ghost-small" type="button" data-action="toast" data-message="Saved as windscribe-hash.txt.">${renderIcon("download")} Save to file</button>
      </div>
      <label class="confirm-check">
        <input type="checkbox" data-change="confirm-hash" ${isConfirmed ? "checked" : ""}>
        <span>I saved my hash somewhere safe, like a password manager. Windscribe can’t recover my account without it.</span>
      </label>
    </div>`;
}

function renderAccountType() {
  const selected = ACCOUNT_TYPES.find((type) => type.id === state.accountType);
  const isHashed = selected.id === "hashed";
  const isContinueDisabled = isHashed && !state.isHashBackupConfirmed;
  const cards = ACCOUNT_TYPES.map((type) => `
    <button type="button" class="account-card" role="radio" aria-checked="${type.id === state.accountType}" data-action="select-account-type" data-account-type="${type.id}">
      <span class="account-card__icon">${renderIcon(type.icon)}</span>
      <span class="account-card__body">
        <span class="account-card__title">${type.title}${type.tag ? ` <span class="account-card__tag">${type.tag}</span>` : ""}</span>
        <span class="account-card__text">${type.text}</span>
      </span>
      <span class="plan__radio" aria-hidden="true"></span>
    </button>`).join("");
  return `
    <div class="signup">
      ${renderStatusBar()}
      <div class="signup__top">
        <button class="icon-button" type="button" data-action="noop" aria-label="Back">${renderIcon("chevronLeft")}</button>
        <span>Sign up</span>
      </div>
      <div class="signup__body">
        <h2 class="signup__title">How private do you want your account?</h2>
        <p class="signup__lead">They differ in how you log in and get back in.</p>
        <div class="account-cards" role="radiogroup" aria-label="Account type">${cards}</div>
        ${isHashed ? renderHashPanel() : ""}
      </div>
      <div class="signup__footer">
        <button class="button button--primary" type="button" data-action="toast" data-message="Next: the sign-up form for this account type." ${isContinueDisabled ? "disabled" : ""}>${selected.cta}</button>
        <button class="button button--text" type="button" data-action="noop">Already have an account? Log in ›</button>
      </div>
      ${renderAndroidNav()}
    </div>`;
}

/* ---------- Render ---------- */

function renderSheet() {
  if (state.sheet === "plan") return renderPlanSheet();
  if (state.sheet === "email") return renderEmailSheet();
  if (state.sheet === "cap") return renderCapSheet();
  if (state.sheet === "vpn") return renderVpnPermissionSheet();
  return "";
}

function renderToast() {
  return state.toast ? `<div class="toast" role="status">${state.toast}</div>` : "";
}

function renderScreen() {
  const usedGigabytes = getUsedGigabytes();
  if (state.screen === "paywall") return renderPaywall() + renderToast();
  if (state.screen === "restrictive") return renderRestrictive() + renderToast();
  if (state.screen === "account") return renderAccountType() + renderToast();
  if (state.screen === "ring") return renderRingHome();
  const overlay = renderSheet() + renderToast();
  if (state.screen === "warn") {
    if (state.isAppInBackground) return renderLauncherWithNotification();
    const isBannerVisible = !state.isBannerDismissed;
    return renderHome({
      usedGigabytes,
      isConnected: true,
      panelTop: isBannerVisible ? renderHeadsUpBanner() : "",
      isUpsellVisible: !isBannerVisible,
      overlay,
    });
  }
  if (state.screen === "cap") return renderHome({ usedGigabytes, isConnected: false, isUpsellVisible: !state.sheet, overlay });
  if (state.screen === "vpn") return renderHome({ usedGigabytes, isConnected: false, isUpsellVisible: !state.sheet, overlay });
  return renderHome({ usedGigabytes, isConnected: state.isConnected, isUpsellVisible: !state.sheet, overlay });
}

function renderScreenControls() {
  const container = document.getElementById("screen-controls");
  if (state.screen === "warn") {
    container.innerHTML = `
      <div class="segmented" role="group" aria-label="App state">
        <button type="button" data-control="foreground" aria-pressed="${!state.isAppInBackground}">App open</button>
        <button type="button" data-control="background" aria-pressed="${state.isAppInBackground}">In background</button>
      </div>`;
  } else if (state.screen === "ring") {
    const usageButtons = RING_USAGE_OPTIONS.map((value) => `
      <button type="button" data-control="ring-usage" data-value="${value}" aria-pressed="${state.ringUsedGigabytes === value}" ${state.isProUser ? "disabled" : ""}>${formatGigabytes(value)} GB</button>`).join("");
    container.innerHTML = `
      <div class="segmented" role="group" aria-label="Plan">
        <button type="button" data-control="free-user" aria-pressed="${!state.isProUser}">Free user</button>
        <button type="button" data-control="pro-user" aria-pressed="${state.isProUser}">Pro user</button>
      </div>
      <div class="segmented" role="group" aria-label="Data used">${usageButtons}</div>`;
  } else {
    container.innerHTML = "";
  }
}

const smallScreenQuery = window.matchMedia("(max-width: 599px)");

function isSmallScreen() {
  return smallScreenQuery.matches && !state.isShotMode;
}

function hasBefore(screen) {
  return Boolean(BEFORE_BY_SCREEN[screen]);
}

let lastFocusedSheet = null;
function focusOpenSheet() {
  if (!state.sheet || lastFocusedSheet === state.sheet) {
    if (!state.sheet) lastFocusedSheet = null;
    return;
  }
  lastFocusedSheet = state.sheet;
  const firstControl = document.querySelector("#phone .sheet input, #phone .sheet button");
  firstControl?.focus({ preventScroll: true });
}

function render() {
  document.getElementById("phone").innerHTML = renderScreen();
  if (state.screen === "ring") animateRingToTarget();

  const isBeforeAvailable = hasBefore(state.screen);
  const requestedView = isSmallScreen() && state.view === "compare" ? "after" : state.view;
  const view = isBeforeAvailable ? requestedView : "after";
  document.getElementById("device-before").hidden = view === "after";
  document.getElementById("device-after").hidden = view === "before";
  if (isBeforeAvailable) {
    const before = BEFORE_BY_SCREEN[state.screen];
    const image = document.getElementById("before-image");
    image.src = before.src;
    image.alt = before.alt;
  }

  document.querySelectorAll("[data-screen]").forEach((button) => {
    button.setAttribute("aria-current", String(button.dataset.screen === state.screen));
  });
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.view === view));
    button.disabled = !isBeforeAvailable && button.dataset.view !== "after";
    button.title = button.disabled ? "No “Before” screenshot for this screen" : "";
  });
  renderScreenControls();
  document.getElementById("finding").innerHTML = FINDING_BY_SCREEN[state.screen];
  document.getElementById("finding-mobile").innerHTML = FINDING_BY_SCREEN[state.screen];
  renderMobileBarTitle();
  if (!state.isShotMode) focusOpenSheet();
}

/* ---------- Actions ---------- */

let toastTimer;
function showToast(message) {
  state.toast = message;
  render();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { state.toast = null; render(); }, 2600);
}

function getDefaultSheet(screen) {
  if (screen === "cap") return "cap";
  if (screen === "vpn") return "vpn";
  return null;
}

function goToScreen(screen) {
  state.screen = screen;
  state.sheet = getDefaultSheet(screen);
  state.isBannerDismissed = false;
  state.isAppInBackground = false;
  state.isConnected = true;
  state.emergencyConnectStatus = "idle";
  state.selectedPlan = state.isPromoRunning ? "promo" : "monthly";
  state.ringConnection = "on";
  state.ringFractionShown = 0;
  state.isVpnDetailsOpen = false;
  state.isHashBackupConfirmed = false;
  if (window.location.hash !== `#${screen}`) history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${screen}`);
  render();
}

let ringConnectTimer;
const ACTIONS = {
  noop: () => showToast("Not part of this demo."),
  "open-plan-sheet": () => { state.sheet = "plan"; render(); },
  "open-email-sheet": () => { state.sheet = "email"; render(); },
  "close-sheet": () => { state.sheet = state.screen === "cap" && state.sheet === "email" ? "cap" : null; render(); },
  "dismiss-banner": () => { state.isBannerDismissed = true; render(); },
  "open-app-from-notification": () => { state.isAppInBackground = false; render(); },
  "toggle-connect": () => {
    if (getUsedGigabytes() >= FREE_PLAN_GB) { state.sheet = "cap"; render(); return; }
    if (state.screen === "vpn") { state.sheet = "vpn"; render(); return; }
    state.isConnected = !state.isConnected;
    render();
  },
  "ring-toggle-connect": () => {
    if (!state.isProUser && state.ringUsedGigabytes >= FREE_PLAN_GB) { state.sheet = "cap"; render(); return; }
    clearTimeout(ringConnectTimer);
    if (state.ringConnection === "off") {
      state.ringConnection = "connecting";
      state.ringFractionShown = 0;
      render();
      ringConnectTimer = setTimeout(() => { state.ringConnection = "on"; render(); }, 1100);
    } else {
      state.ringConnection = "off";
      render();
    }
  },
  "open-paywall": () => {
    state.screenBeforePaywall = state.screen;
    state.screen = "paywall";
    state.sheet = null;
    state.selectedPlan = state.isPromoRunning ? "promo" : "monthly";
    history.replaceState(null, "", "#paywall");
    render();
  },
  "close-paywall": () => {
    const previous = state.screenBeforePaywall === "paywall" ? "home" : state.screenBeforePaywall;
    state.screen = previous;
    state.sheet = previous === "cap" ? "cap" : null;
    history.replaceState(null, "", `#${previous}`);
    render();
  },
  "select-plan": (button) => { state.selectedPlan = button.dataset.plan; render(); },
  subscribe: () => showToast("Opens Google Play checkout with this exact price."),
  "wait-for-reset": () => { state.sheet = null; showToast(`OK. We’ll remind you on ${RESET_DATE_LABEL} when your data is back.`); },
  "emergency-connect": () => {
    state.emergencyConnectStatus = "connecting";
    render();
    setTimeout(() => { state.emergencyConnectStatus = "connected"; render(); }, 1600);
  },
  "restart-restrictive": () => showToast("Back to sign-up, now over Emergency Connect."),
  "toggle-vpn-details": () => { state.isVpnDetailsOpen = !state.isVpnDetailsOpen; render(); document.querySelector("#phone .details-toggle")?.focus(); },
  "select-account-type": (button) => {
    state.accountType = button.dataset.accountType;
    state.isHashBackupConfirmed = false;
    render();
    document.querySelector(`#phone [data-account-type="${state.accountType}"]`)?.focus();
  },
  toast: (button) => showToast(button.dataset.message),
  "accept-disclaimer": () => setDisclaimerOpen(false),
  "show-disclaimer": () => {
    setScreensMenuOpen(false, { isFocusReturned: false });
    setDisclaimerOpen(true);
  },
  "open-screens-menu": () => setScreensMenuOpen(true),
  "previous-screen": () => goToScreen(getNeighbourScreen(-1)),
  "next-screen": () => goToScreen(getNeighbourScreen(1)),
  "close-screens-menu": () => setScreensMenuOpen(false),
};

function getNeighbourScreen(direction) {
  const index = SCREENS.indexOf(state.screen);
  return SCREENS[(index + direction + SCREENS.length) % SCREENS.length];
}

function renderMobileBarTitle() {
  const stepButton = document.querySelector(`.steps [data-screen="${state.screen}"]`);
  document.getElementById("mobile-bar-count").textContent = `${SCREENS.indexOf(state.screen) + 1}/${SCREENS.length}`;
  document.getElementById("mobile-bar-label").textContent = stepButton.dataset.shortLabel ?? stepButton.textContent.replace(/^\d+\s*/, "");
}

function isScreensMenuOpen() {
  return document.body.classList.contains("is-menu-open");
}

function setScreensMenuOpen(isOpen, { isFocusReturned = true } = {}) {
  const wasOpen = isScreensMenuOpen();
  document.body.classList.toggle("is-menu-open", isOpen);
  document.querySelector(".screens-scrim").hidden = !isOpen;
  document.getElementById("screens-menu-button").setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    document.querySelector('.steps [aria-current="true"]')?.focus({ preventScroll: true });
  } else if (wasOpen && isFocusReturned) {
    document.getElementById("screens-menu-button").focus();
  }
}



const SCREEN_CONTROLS = {
  foreground: () => { state.isAppInBackground = false; },
  background: () => { state.isAppInBackground = true; },
  "free-user": () => { state.isProUser = false; state.ringFractionShown = 0; },
  "pro-user": () => { state.isProUser = true; },
  "ring-usage": (button) => {
    state.ringUsedGigabytes = Number(button.dataset.value);
    if (state.ringUsedGigabytes >= FREE_PLAN_GB) state.ringConnection = "off";
    else if (state.ringConnection === "off") state.ringConnection = "on";
  },
};

function setDisclaimerOpen(isOpen) {
  document.getElementById("disclaimer").hidden = !isOpen;
  if (isOpen) document.querySelector(".disclaimer__accept").focus();
}

document.addEventListener("click", (event) => {
  const screenButton = event.target.closest("[data-screen]");
  if (screenButton) {
    goToScreen(screenButton.dataset.screen);
    if (isScreensMenuOpen()) setScreensMenuOpen(false);
    return;
  }

  const viewButton = event.target.closest("[data-view]");
  if (viewButton && !viewButton.disabled) { state.view = viewButton.dataset.view; render(); return; }

  const controlButton = event.target.closest("[data-control]");
  if (controlButton && !controlButton.disabled) {
    SCREEN_CONTROLS[controlButton.dataset.control](controlButton);
    render();
    document.querySelector(`[data-control="${controlButton.dataset.control}"]${controlButton.dataset.value ? `[data-value="${controlButton.dataset.value}"]` : ""}`)?.focus();
    return;
  }

  const actionElement = event.target.closest("[data-action]");
  if (actionElement) {
    event.preventDefault();
    ACTIONS[actionElement.dataset.action]?.(actionElement);
  }
});

document.addEventListener("change", (event) => {
  if (event.target.dataset.change !== "confirm-hash") return;
  state.isHashBackupConfirmed = event.target.checked;
  render();
  document.querySelector('#phone [data-change="confirm-hash"]')?.focus();
});

document.addEventListener("submit", (event) => {
  if (event.target.dataset.form !== "email") return;
  event.preventDefault();
  state.sheet = state.screen === "cap" ? "cap" : null;
  showToast("Link sent. Open it to unlock 10 GB a month.");
});

document.addEventListener("keydown", (event) => {
  const isDisclaimerOpen = !document.getElementById("disclaimer").hidden;
  if (isDisclaimerOpen) {
    if (event.key === "Escape") ACTIONS["accept-disclaimer"]();
    return;
  }
  if (isScreensMenuOpen()) {
    if (event.key === "Escape") setScreensMenuOpen(false);
    return;
  }
  if (event.key === "Escape" && state.sheet && state.sheet !== "cap") ACTIONS["close-sheet"]();
});

document.getElementById("hints-toggle").addEventListener("change", (event) => {
  document.body.classList.toggle("show-hints", event.target.checked);
});

document.getElementById("promo-toggle").addEventListener("change", (event) => {
  state.isPromoRunning = event.target.checked;
  if (!state.isPromoRunning && state.selectedPlan === "promo") state.selectedPlan = "monthly";
  if (state.isPromoRunning && state.screen === "paywall") state.selectedPlan = "promo";
  render();
});

function readInitialState() {
  const params = new URLSearchParams(window.location.search);
  state.isShotMode = params.get("shot") === "1";
  if (params.get("view")) state.view = params.get("view");
  if (params.get("promo") === "0") state.isPromoRunning = false;
  const isHintsOn = params.get("hints") !== "0";
  document.getElementById("hints-toggle").checked = isHintsOn;
  document.body.classList.toggle("show-hints", isHintsOn);
  document.getElementById("promo-toggle").checked = state.isPromoRunning;
  document.body.classList.toggle("is-shot", state.isShotMode);
  const screenFromHash = window.location.hash.slice(1);
  goToScreen(SCREENS.includes(screenFromHash) ? screenFromHash : "home");
  if (params.get("sheet")) state.sheet = params.get("sheet");
  if (params.get("background") === "1") state.isAppInBackground = true;
  if (params.get("pro") === "1") state.isProUser = true;
  if (params.get("account")) state.accountType = params.get("account");
  if (params.get("details") === "1") state.isVpnDetailsOpen = true;
  render();
  const isDisclaimerSkipped = state.isShotMode || params.get("disclaimer") === "0";
  if (!isDisclaimerSkipped) setDisclaimerOpen(true);
}

readInitialState();

smallScreenQuery.addEventListener("change", () => {
  if (!smallScreenQuery.matches) setScreensMenuOpen(false, { isFocusReturned: false });
  render();
});
