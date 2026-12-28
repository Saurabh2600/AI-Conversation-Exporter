// Compact HTML → Markdown converter (turndown-lite, ~zero deps).
// Preserves: headings, bold/italic/strikethrough, inline code, fenced code
// blocks with language, links, images, ordered/unordered/nested lists,
// blockquotes, tables, and horizontal rules.

const ACE = (window.ACE = window.ACE || {});

ACE.htmlToMarkdown = function htmlToMarkdown(rootEl) {
  function esc(text) {
    return text.replace(/\u00a0/g, " ");
  }

  function childrenMd(el, ctx) {
    let out = "";
    el.childNodes.forEach((n) => (out += nodeMd(n, ctx)));
    return out;
  }

  function codeLang(pre) {
    const cls = (pre.querySelector("code") || pre).className || "";
    const m = cls.match(/language-([\w+-]+)/);
    if (m) return m[1];
    // ChatGPT/Claude often show the language in a small header div inside/near pre
    const hdr = pre.querySelector("div span, .text-xs");
    return hdr && /^[a-z0-9+#-]{1,15}$/i.test(hdr.textContent.trim())
      ? hdr.textContent.trim().toLowerCase()
      : "";
  }

  function tableMd(table) {
    const rows = [...table.querySelectorAll("tr")].map((tr) =>
      [...tr.children].map((td) => childrenMd(td, {}).trim().replace(/\|/g, "\\|").replace(/\n+/g, " "))
    );
    if (!rows.length) return "";
    const header = rows[0];
    const sep = header.map(() => "---");
    const body = rows.slice(1);
    return (
      "\n| " + header.join(" | ") + " |\n| " + sep.join(" | ") + " |\n" +
      body.map((r) => "| " + r.join(" | ") + " |").join("\n") + "\n\n"
    );
  }

  function nodeMd(node, ctx) {
    if (node.nodeType === Node.TEXT_NODE) return esc(node.textContent);
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const el = node;
    const tag = el.tagName.toLowerCase();

    // Skip UI chrome commonly embedded in message bubbles.
    if (el.matches("button, svg, [role='tooltip'], .sr-only, [aria-hidden='true']:empty")) return "";
    if (el.matches("[class*='copy'], [data-testid*='copy']") && el.textContent.trim().length < 20) return "";

    switch (tag) {
      case "h1": return `\n# ${childrenMd(el, ctx).trim()}\n\n`;
      case "h2": return `\n## ${childrenMd(el, ctx).trim()}\n\n`;
      case "h3": return `\n### ${childrenMd(el, ctx).trim()}\n\n`;
      case "h4": return `\n#### ${childrenMd(el, ctx).trim()}\n\n`;
      case "h5": return `\n##### ${childrenMd(el, ctx).trim()}\n\n`;
      case "h6": return `\n###### ${childrenMd(el, ctx).trim()}\n\n`;
      case "p": return `${childrenMd(el, ctx).trim()}\n\n`;
      case "br": return "\n";
      case "hr": return "\n---\n\n";
      case "strong":
      case "b": {
        const inner = childrenMd(el, ctx).trim();
        return inner ? `**${inner}**` : "";
      }
      case "em":
      case "i": {
        const inner = childrenMd(el, ctx).trim();
        return inner ? `*${inner}*` : "";
      }
      case "s":
      case "del": return `~~${childrenMd(el, ctx).trim()}~~`;
      case "code":
        if (el.closest("pre")) return el.textContent;
        return "`" + el.textContent.trim() + "`";
      case "pre": {
        const lang = codeLang(el);
        const code = (el.querySelector("code") || el).textContent.replace(/\n$/, "");
        return "\n```" + lang + "\n" + code + "\n```\n\n";
      }
      case "a": {
        const href = el.getAttribute("href") || "";
        const text = childrenMd(el, ctx).trim() || href;
        return href && !href.startsWith("javascript:") ? `[${text}](${href})` : text;
      }
      case "img": {
        const alt = el.getAttribute("alt") || "image";
        const src = el.getAttribute("src") || "";
        return src ? `![${alt}](${src})` : "";
      }
      case "ul":
      case "ol": {
        const depth = (ctx.depth || 0);
        let out = "\n";
        let i = 1;
        [...el.children].forEach((li) => {
          if (li.tagName.toLowerCase() !== "li") return;
          const marker = tag === "ol" ? `${i++}.` : "-";
          const inner = childrenMd(li, { depth: depth + 1 })
            .trim()
            .replace(/\n{2,}/g, "\n")
            .replace(/\n/g, "\n" + "  ".repeat(depth + 1));
          out += `${"  ".repeat(depth)}${marker} ${inner}\n`;
        });
        return out + (depth === 0 ? "\n" : "");
      }
      case "blockquote": {
        const inner = childrenMd(el, ctx).trim().split("\n").map((l) => "> " + l).join("\n");
        return `\n${inner}\n\n`;
      }
      case "table": return tableMd(el);
      case "style":
      case "script": return "";
      default:
        return childrenMd(el, ctx);
    }
  }

  return childrenMd(rootEl, {})
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};
