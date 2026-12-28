// UI v2: an icon button injected INTO the chat composer toolbar (next to
// attach/mic/send), styled to inherit the site's own toolbar look. The export
// menu opens anchored above the button. Falls back to a floating chip only if
// no composer anchor can be found (e.g. after a site redesign).

(function () {
  const ACE = (window.ACE = window.ACE || {});

  const ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>`;

  const ITEMS = [
    { id: "copyMarkdown", label: "Copy as Markdown", sub: "paste into Notion / Obsidian" },
    { id: "downloadMarkdown", label: "Download .md" },
    { id: "copyRichText", label: "Copy rich text", sub: "paste into Google Docs / Word", pro: true },
    { id: "downloadHtml", label: "Download .html", sub: "Google Docs → File → Import", pro: true },
    { id: "sendToNotion", label: "Send to Notion", sub: "needs token in Options", pro: true }
  ];
  const apiRT = typeof browser !== "undefined" ? browser : chrome;

  // Generic composer placement: find the mic/dictation button on ANY
  // platform (by aria-label, title, or icon name) and insert our button to
  // its LEFT. Falls back to the send button, then to a floating button.

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function findMicButton() {
    const btns = [...document.querySelectorAll("button, [role='button']")];
    return btns.find((b) => {
      if (b.classList.contains("ace-btn")) return false;
      if (!isVisible(b)) return false;
      const label = ((b.getAttribute("aria-label") || "") + " " + (b.title || "")).toLowerCase();
      if (/\b(mic|microphone|dictate|dictation|voice input|speech)\b/.test(label)) return true;
      const tid = ((b.getAttribute("data-testid") || "") + " " + (b.getAttribute("data-test-id") || "")).toLowerCase();
      if (/mic|dictat|speech/.test(tid)) return true;
      if (b.querySelector('mat-icon[data-mat-icon-name*="mic" i], mat-icon[fonticon*="mic" i], [data-icon*="mic" i]')) return true;
      return false;
    });
  }

  function findSendButton() {
    return (
      document.querySelector('[data-testid="send-button"]') ||
      [...document.querySelectorAll("button")].find((b) => {
        const label = ((b.getAttribute("aria-label") || "") + " " + (b.title || "")).toLowerCase();
        return isVisible(b) && /\bsend\b/.test(label);
      })
    );
  }

  let btn, menu, toastEl;

  ACE.ui = {
    mount() {
      ensureMenu();
      const inToolbar = btn && document.contains(btn) && btn.classList.contains("ace-btn-toolbar");
      if (inToolbar) return;
      // Try (or retry) composer placement; upgrade from floating if it works.
      const floating = btn && document.contains(btn) && btn.classList.contains("ace-btn-floating") ? btn : null;
      if (placeInComposer()) {
        if (floating) floating.remove();
        return;
      }
      if (!floating) placeFloating();
      else btn = floating;
    }
  };

  function makeButton(extraClass) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ace-btn " + (extraClass || "");
    b.setAttribute("aria-label", "Export conversation");
    b.title = "Export conversation";
    b.innerHTML = ICON;
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleMenu(b);
    });
    return b;
  }

  // Climb out of single-child wrappers (e.g. Gemini wraps its mic <button>
  // inside a custom element) so we insert as an inline SIBLING in the toolbar
  // row instead of stacking inside the wrapper.
  function toolbarNode(el) {
    let node = el;
    while (
      node.parentElement &&
      node.parentElement.children.length === 1 &&
      !/^(body|form|fieldset|main)$/i.test(node.parentElement.tagName)
    ) {
      node = node.parentElement;
    }
    return node;
  }

  function findClaudeModelSelector() {
    return (
      document.querySelector('[data-testid="model-selector-dropdown"]') ||
      [...document.querySelectorAll('button[aria-haspopup="menu"], button[aria-haspopup="listbox"]')].find(
        (b) => isVisible(b) && /\b(opus|sonnet|haiku|fable|mythos|claude)\b/i.test(b.textContent || "")
      )
    );
  }

  function placeInComposer() {
    const mic = findMicButton();
    if (mic) {
      const node = toolbarNode(mic);
      if (node.parentElement) {
        btn = makeButton("ace-btn-toolbar");
        node.parentElement.insertBefore(btn, node);
        return true;
      }
    }
    if (ACE.platform === "Claude") {
      const model = findClaudeModelSelector();
      if (model) {
        const node = toolbarNode(model);
        if (node.parentElement) {
          btn = makeButton("ace-btn-toolbar");
          node.parentElement.insertBefore(btn, node.nextSibling);
          return true;
        }
      }
    }
    const send = findSendButton();
    if (send && send.parentElement) {
      btn = makeButton("ace-btn-toolbar");
      send.parentElement.insertBefore(btn, toolbarNode(send));
      return true;
    }
    return false;
  }

  function placeFloating() {
    btn = makeButton("ace-btn-floating");
    document.body.appendChild(btn);
  }

  function ensureMenu() {
    if (menu && document.body.contains(menu)) return;
    menu = document.createElement("div");
    menu.className = "ace-menu";
    menu.hidden = true;
    menu.innerHTML = ITEMS.map(
      (it) => `<button class="ace-item" data-action="${it.id}" data-pro="${it.pro ? "1" : ""}">
        <span class="ace-lbl">${it.label}${it.sub ? `<span class="ace-sub">${it.sub}</span>` : ""}</span>
        ${it.pro ? '<span class="ace-pro">PRO</span>' : ""}
      </button>`
    ).join("");
    document.body.appendChild(menu);

    menu.addEventListener("click", async (e) => {
      const item = e.target.closest(".ace-item");
      if (!item) return;
      menu.hidden = true;
      try {
        if (item.dataset.pro) {
          const status = await apiRT.runtime.sendMessage({ type: "license-status" });
          if (!status || !status.pro) {
            toast("Pro feature — add your license key in Options to unlock.", true);
            apiRT.runtime.sendMessage({ type: "open-options" });
            return;
          }
        }
        if (!ACE.extract().length) throw new Error("No messages found on this page yet.");
        const msg = await ACE.actions[item.dataset.action]();
        toast(msg, false);
      } catch (err) {
        toast(err.message || "Export failed", true);
      }
    });

    document.addEventListener("click", (e) => {
      if (menu.hidden) return;
      if (!menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) menu.hidden = true;
    });
    window.addEventListener("resize", () => (menu.hidden = true));
  }

  function toggleMenu(anchor) {
    if (!menu.hidden) { menu.hidden = true; return; }
    menu.hidden = false;
    const r = anchor.getBoundingClientRect();
    const mw = 250;
    let left = Math.min(r.right - mw, window.innerWidth - mw - 8);
    left = Math.max(left, 8);
    menu.style.left = `${left}px`;
    menu.style.top = "auto";
    menu.style.bottom = `${window.innerHeight - r.top + 8}px`;
  }

  function toast(text, isError) {
    if (!toastEl || !document.body.contains(toastEl)) {
      toastEl = document.createElement("div");
      toastEl.className = "ace-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.toggle("ace-err", !!isError);
    toastEl.hidden = false;
    clearTimeout(toastEl._h);
    toastEl._h = setTimeout(() => (toastEl.hidden = true), 3500);
  }
})();
