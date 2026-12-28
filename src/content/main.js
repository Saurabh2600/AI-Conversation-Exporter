// Boot: keep the composer button alive across SPA navigation and re-renders.
// Chat sites rebuild their composer constantly, so re-check on a debounce.

(function () {
  const ACE = window.ACE;
  let t = null;
  function ensure() { try { ACE.ui.mount(); } catch (_) {} }
  new MutationObserver(() => {
    clearTimeout(t);
    t = setTimeout(ensure, 500);
  }).observe(document.body, { childList: true, subtree: true });
  ensure();
})();
