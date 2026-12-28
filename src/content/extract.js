// Extracts the conversation as [{ role: "user"|"assistant", el }] in document
// order, plus platform name and title. Selectors are grouped per platform with
// fallbacks, since these sites redesign frequently.

(function () {
  const ACE = (window.ACE = window.ACE || {});

  const host = location.host;
  ACE.platform = /chatgpt\.com|chat\.openai\.com/.test(host)
    ? "ChatGPT"
    : /gemini\.google\.com/.test(host)
    ? "Gemini"
    : /claude\.ai/.test(host)
    ? "Claude"
    : "AI Chat";

  function docOrder(a, b) {
    return a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  }

  function pickContent(el, innerSelectors) {
    for (const s of innerSelectors) {
      const inner = el.querySelector(s);
      if (inner) return inner;
    }
    return el;
  }

  ACE.extract = function extract() {
    const msgs = [];

    if (ACE.platform === "ChatGPT") {
      document.querySelectorAll("[data-message-author-role]").forEach((el) => {
        const role = el.getAttribute("data-message-author-role") === "user" ? "user" : "assistant";
        msgs.push({ role, el: pickContent(el, [".markdown", ".whitespace-pre-wrap"]) });
      });
    } else if (ACE.platform === "Gemini") {
      document.querySelectorAll("user-query").forEach((el) =>
        msgs.push({ role: "user", el: pickContent(el, [".query-text", "message-content"]) })
      );
      document.querySelectorAll("model-response").forEach((el) =>
        msgs.push({ role: "assistant", el: pickContent(el, ["message-content", ".markdown"]) })
      );
    } else if (ACE.platform === "Claude") {
      document.querySelectorAll('[data-testid="user-message"]').forEach((el) =>
        msgs.push({ role: "user", el })
      );
      document
        .querySelectorAll(".font-claude-message, [data-is-streaming], [data-testid='assistant-message']")
        .forEach((el) => {
          if (!msgs.some((m) => m.el === el || m.el.contains(el) || el.contains(m.el)))
            msgs.push({ role: "assistant", el });
        });
    }

    msgs.sort(docOrder);
    return msgs;
  };

  ACE.title = function title() {
    const t = document.title
      .replace(/\s*[-|·]\s*(ChatGPT|Gemini|Claude).*$/i, "")
      .trim();
    return t || `${ACE.platform} conversation`;
  };
})();
