"use strict";

// The dashboard needs about 1200 px. On narrower screens, the dashboard screens show a gate with screenshots instead.
// The shopper screens stay interactive on phones.
(function setUpMobileGate() {
  const GATE_MAX_WIDTH_PX = 899;
  const OPEN_ANYWAY_KEY = "permut-concept-open-anyway";
  const narrowScreenQuery = window.matchMedia(`(max-width: ${GATE_MAX_WIDTH_PX}px)`);
  const gateElement = document.getElementById("mobile-gate");
  const galleryElement = document.getElementById("gallery");
  const dotElements = [...document.querySelectorAll(".gallery__dot")];
  const slideElements = [...galleryElement.querySelectorAll(".gallery__slide")];
  const copyStatusElement = document.getElementById("copy-link-status");
  let isDashboardScreen = document.body.dataset.part === "dashboard";

  function hasChosenOpenAnyway() {
    try {
      return sessionStorage.getItem(OPEN_ANYWAY_KEY) === "true";
    } catch {
      return false;
    }
  }

  // A 1280 px layout viewport makes the phone zoom out, so the whole dashboard fits on the screen.
  function fitDesktopLayoutToScreen() {
    document.querySelector('meta[name="viewport"]').setAttribute("content", "width=1280");
  }

  function updateGateVisibility() {
    if (hasChosenOpenAnyway()) fitDesktopLayoutToScreen();
    const isGated = narrowScreenQuery.matches && isDashboardScreen && !hasChosenOpenAnyway() && !document.body.classList.contains("is-shot");
    gateElement.hidden = !isGated;
    document.body.classList.toggle("is-gated", isGated);
  }

  function copyTextWithFallback(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    // Older phones and non-https pages have no Clipboard API, so use a hidden text field.
    return new Promise((resolve, reject) => {
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(field);
      field.select();
      const isCopied = document.execCommand("copy");
      field.remove();
      isCopied ? resolve() : reject(new Error("Copy failed"));
    });
  }

  function showCopyStatus(message, isSuccess) {
    copyStatusElement.textContent = message;
    copyStatusElement.classList.toggle("is-success", isSuccess);
  }

  function getSlideScrollPosition(index) {
    return slideElements[index].offsetLeft - slideElements[0].offsetLeft;
  }

  function updateDots() {
    const slideStep = getSlideScrollPosition(1) || 1;
    const currentIndex = Math.round(galleryElement.scrollLeft / slideStep);
    dotElements.forEach((dot, index) => {
      if (index === currentIndex) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  document.getElementById("copy-link").addEventListener("click", () => {
    const pageUrl = `${window.location.href.split("#")[0]}#overview`;
    copyTextWithFallback(pageUrl)
      .then(() => showCopyStatus("Link copied. Paste it in a message or email to yourself.", true))
      .catch(() => showCopyStatus(`Copy this link: ${pageUrl}`, false));
  });

  document.getElementById("open-anyway").addEventListener("click", () => {
    try {
      sessionStorage.setItem(OPEN_ANYWAY_KEY, "true");
    } catch {
      // Private mode can block storage. The gate still closes for this page view.
    }
    fitDesktopLayoutToScreen();
    updateGateVisibility();
    gateElement.hidden = true;
    document.body.classList.remove("is-gated");
    window.scrollTo(0, 0);
  });

  dotElements.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      galleryElement.scrollTo({ left: getSlideScrollPosition(index), behavior: "smooth" });
    });
  });

  let scrollFrame = 0;
  galleryElement.addEventListener("scroll", () => {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(updateDots);
  }, { passive: true });

  window.addEventListener("screenchange", (event) => {
    isDashboardScreen = !event.detail.isShopper;
    updateGateVisibility();
  });
  narrowScreenQuery.addEventListener("change", updateGateVisibility);
  updateGateVisibility();
})();
