"use strict";

// Feature-detect native Popover API and load polyfill only when missing.
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {
    // Graceful no-op if offline; menu remains usable via fallback styles.
  });
}

(function initPortalHomepage() {
  const header = document.getElementById("site-header");
  const inner = header ? header.querySelector(".header-inner") : null;
  const menu = document.getElementById("site-menu");

  // ------------------------------------------------------------------------
  // 1. Adaptive Navigation Bar (Inline when it fits, Popover when narrow)
  // ------------------------------------------------------------------------
  if (header && inner && menu) {
    let lastWidth = inner.clientWidth;

    const updateNavLayout = () => {
      const wasWide = header.classList.contains("is-wide");
      const wasOpen = !wasWide && menu.matches(":popover-open");

      header.classList.add("is-measuring");
      header.classList.add("is-wide");
      menu.removeAttribute("popover");

      const fitsInline = inner.scrollWidth <= inner.clientWidth;

      if (fitsInline) {
        header.classList.add("is-wide");
        menu.removeAttribute("popover");
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasOpen && typeof menu.showPopover === "function") {
          menu.showPopover();
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const currentWidth = inner.clientWidth;
      const isWide = header.classList.contains("is-wide");

      // While inline, remeasure on every change; while collapsed, only when header grows
      // or when the menu itself changes size (e.g., font loading).
      const menuResized = entries.some((entry) => entry.target === menu);
      if (isWide || currentWidth > lastWidth || menuResized) {
        updateNavLayout();
      }
      lastWidth = currentWidth;
    });

    resizeObserver.observe(inner);
    resizeObserver.observe(menu);
    updateNavLayout();

    // Close mobile popover menu when clicking an in-page link
    menu.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      if (!header.classList.contains("is-wide") && menu.matches(":popover-open")) {
        menu.hidePopover();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 2. Placeholder Module Preview Dialog
  // ------------------------------------------------------------------------
  const dialog = document.getElementById("module-dialog");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogDescription = document.getElementById("dialog-description");

  if (dialog && dialogTitle && dialogDescription) {
    const triggers = document.querySelectorAll("[data-placeholder-module]");

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        const moduleName = trigger.getAttribute("data-placeholder-module") || "Module";
        const moduleDesc =
          trigger.getAttribute("data-module-desc") ||
          "This module is planned for an upcoming development phase.";

        dialogTitle.textContent = `${moduleName} — Planned Module`;
        dialogDescription.textContent = moduleDesc;

        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        }
      });
    });
  }

  // ------------------------------------------------------------------------
  // 3. Footer Year
  // ------------------------------------------------------------------------
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
