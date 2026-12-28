// Builds export payloads and performs the export actions:
//  - Markdown: copy to clipboard / download .md (also ideal for Notion paste)
//  - Rich text: copy HTML to clipboard (pastes into Google Docs / Word with
//    formatting) / download .html (File → Import in Google Docs)
//  - Notion API: sends markdown to the background worker, which creates a
//    page under the user's configured parent page.

(function () {
  const ACE = (window.ACE = window.ACE || {});
  const api = typeof browser !== "undefined" ? browser : chrome;

  function roleLabel(role) {
    return role === "user" ? "You" : ACE.platform;
  }

  ACE.buildMarkdown = function () {
    const msgs = ACE.extract();
    const date = new Date().toLocaleString();
    let md = `# ${ACE.title()}\n\n*Exported from ${ACE.platform} · ${date}*\n\n`;
    for (const m of msgs) {
      md += `---\n\n**${roleLabel(m.role)}:**\n\n`;
      md += ACE.htmlToMarkdown(m.el) + "\n\n";
    }
    return md.trim() + "\n";
  };

  ACE.buildHtml = function () {
    const msgs = ACE.extract();
    const date = new Date().toLocaleString();
    const body = msgs
      .map((m) => {
        const clone = m.el.cloneNode(true);
        clone.querySelectorAll("button, svg, [aria-hidden='true']:empty").forEach((n) => n.remove());
        return `<hr><p><strong>${roleLabel(m.role)}:</strong></p>${clone.innerHTML}`;
      })
      .join("\n");
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${ACE.title()}</title>
<style>
body{font-family:Georgia,serif;max-width:760px;margin:40px auto;line-height:1.6;color:#1a1a1a;padding:0 16px}
pre{background:#f4f4f4;padding:12px;border-radius:6px;overflow-x:auto;font-size:13px}
code{background:#f4f4f4;padding:1px 4px;border-radius:3px;font-size:0.9em}
table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px 10px}
blockquote{border-left:3px solid #ccc;margin-left:0;padding-left:14px;color:#555}
h1{font-size:1.6em}
</style></head><body><h1>${ACE.title()}</h1><p><em>Exported from ${ACE.platform} · ${date}</em></p>${body}</body></html>`;
  };

  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function slug() {
    return ACE.title().toLowerCase().replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "conversation";
  }

  ACE.actions = {
    async copyMarkdown() {
      await navigator.clipboard.writeText(ACE.buildMarkdown());
      return "Markdown copied — paste into Notion, Obsidian, or any editor";
    },
    downloadMarkdown() {
      download(`${slug()}.md`, ACE.buildMarkdown(), "text/markdown");
      return "Markdown file downloaded";
    },
    async copyRichText() {
      const html = ACE.buildHtml();
      const plain = ACE.buildMarkdown();
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" })
        })
      ]);
      return "Rich text copied — paste into Google Docs or Word";
    },
    downloadHtml() {
      download(`${slug()}.html`, ACE.buildHtml(), "text/html");
      return "HTML downloaded — in Google Docs use File → Import";
    },
    async sendToNotion() {
      const res = await api.runtime.sendMessage({
        type: "notion-export",
        title: ACE.title(),
        markdown: ACE.buildMarkdown()
      });
      if (res && res.ok) return "Sent to Notion ✓";
      throw new Error((res && res.error) || "Notion export failed");
    }
  };
})();
