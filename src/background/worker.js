// Background service worker: talks to the Notion API (content scripts can't,
// due to CORS). Requires the user's own Notion integration token + parent
// page ID, saved in Options. Nothing is sent anywhere except api.notion.com,
// and only when the user clicks "Send to Notion".

const NOTION_VERSION = "2022-06-28";

// --- Minimal markdown → Notion blocks converter -----------------------------

function richText(text) {
  // Split **bold** and `code` spans; keep chunks under Notion's 2000-char cap.
  const parts = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), ann: {} });
    const tok = m[0];
    if (tok.startsWith("**")) parts.push({ text: tok.slice(2, -2), ann: { bold: true } });
    else parts.push({ text: tok.slice(1, -1), ann: { code: true } });
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), ann: {} });

  const out = [];
  for (const p of parts) {
    for (let i = 0; i < p.text.length; i += 1900) {
      out.push({
        type: "text",
        text: { content: p.text.slice(i, i + 1900) },
        annotations: p.ann
      });
    }
  }
  return out.length ? out : [{ type: "text", text: { content: "" } }];
}

function mdToBlocks(md) {
  const blocks = [];
  const lines = md.split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const lang = line.slice(3).trim() || "plain text";
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++; // closing fence
      blocks.push({
        type: "code",
        code: { rich_text: richText(buf.join("\n")), language: notionLang(lang) }
      });
      continue;
    }

    const h = line.match(/^(#{1,3})\s+(.*)/);
    if (h) {
      const level = h[1].length;
      blocks.push({
        type: `heading_${level}`,
        [`heading_${level}`]: { rich_text: richText(h[2]) }
      });
      i++; continue;
    }

    if (/^---+\s*$/.test(line)) {
      blocks.push({ type: "divider", divider: {} });
      i++; continue;
    }

    const bullet = line.match(/^\s*[-*]\s+(.*)/);
    if (bullet) {
      blocks.push({ type: "bulleted_list_item", bulleted_list_item: { rich_text: richText(bullet[1]) } });
      i++; continue;
    }

    const num = line.match(/^\s*\d+\.\s+(.*)/);
    if (num) {
      blocks.push({ type: "numbered_list_item", numbered_list_item: { rich_text: richText(num[1]) } });
      i++; continue;
    }

    const quote = line.match(/^>\s?(.*)/);
    if (quote) {
      const buf = [quote[1]];
      i++;
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push({ type: "quote", quote: { rich_text: richText(buf.join("\n")) } });
      continue;
    }

    if (line.trim() === "") { i++; continue; }

    // paragraph: gather consecutive plain lines
    const buf = [line];
    i++;
    while (
      i < lines.length && lines[i].trim() !== "" &&
      !/^(#{1,3}\s|```|---+\s*$|\s*[-*]\s|\s*\d+\.\s|>)/.test(lines[i])
    ) buf.push(lines[i++]);
    blocks.push({ type: "paragraph", paragraph: { rich_text: richText(buf.join(" ")) } });
  }
  return blocks;
}

const NOTION_LANGS = new Set(["javascript","typescript","python","java","c","c++","c#","css","html","json","bash","shell","sql","go","rust","ruby","php","kotlin","swift","yaml","markdown","plain text"]);
function notionLang(l) {
  l = (l || "").toLowerCase();
  if (l === "js") l = "javascript";
  if (l === "ts") l = "typescript";
  if (l === "sh" || l === "zsh") l = "bash";
  return NOTION_LANGS.has(l) ? l : "plain text";
}

// --- API calls ---------------------------------------------------------------

async function notionFetch(token, path, method, body) {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `Notion API ${res.status}`);
  return data;
}

async function exportToNotion({ title, markdown }) {
  const { notion_token, notion_parent } = await chrome.storage.local.get([
    "notion_token",
    "notion_parent"
  ]);
  if (!notion_token || !notion_parent) {
    throw new Error("Set your Notion token and parent page ID in the extension Options first.");
  }
  const parentId = notion_parent.replace(/[^a-f0-9]/gi, "");

  const blocks = mdToBlocks(markdown);
  const first = blocks.slice(0, 100);
  const rest = blocks.slice(100);

  const page = await notionFetch(notion_token, "pages", "POST", {
    parent: { page_id: parentId },
    properties: { title: { title: [{ type: "text", text: { content: title.slice(0, 200) } }] } },
    children: first
  });

  for (let i = 0; i < rest.length; i += 100) {
    await notionFetch(notion_token, `blocks/${page.id}/children`, "PATCH", {
      children: rest.slice(i, i + 100)
    });
  }
  return page.url;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === "notion-export") {
    exportToNotion(msg)
      .then((url) => sendResponse({ ok: true, url }))
      .catch((e) => sendResponse({ ok: false, error: e.message }));
    return true; // async response
  }
});

// ---------------------------------------------------------------------------
// Licensing (Lemon Squeezy). The validate/activate endpoints are public and
// require no API secret, so nothing sensitive ships in the extension.
// Configure PURCHASE_URL to your Lemon Squeezy product page.

const PURCHASE_URL = "https://YOURSTORE.lemonsqueezy.com/buy/YOUR-PRODUCT-ID";
const REVALIDATE_MS = 7 * 24 * 3600 * 1000;   // re-check weekly
const OFFLINE_GRACE_MS = 14 * 24 * 3600 * 1000; // keep Pro 14 days if offline

async function lsPost(path, params) {
  const res = await fetch(`https://api.lemonsqueezy.com/v1/licenses/${path}`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(params)
  });
  return res.json();
}

async function activateLicense(key) {
  const data = await lsPost("activate", {
    license_key: key.trim(),
    instance_name: "ai-chat-exporter-" + Math.random().toString(36).slice(2, 8)
  });
  if (!data.activated) throw new Error(data.error || "Invalid license key");
  await chrome.storage.local.set({
    license: {
      key: key.trim(),
      instanceId: data.instance && data.instance.id,
      valid: true,
      checkedAt: Date.now()
    }
  });
  return true;
}

async function licenseStatus() {
  const { license } = await chrome.storage.local.get("license");
  if (!license || !license.key) return { pro: false, purchaseUrl: PURCHASE_URL };

  const age = Date.now() - (license.checkedAt || 0);
  if (age < REVALIDATE_MS) return { pro: !!license.valid, purchaseUrl: PURCHASE_URL };

  try {
    const data = await lsPost("validate", {
      license_key: license.key,
      instance_id: license.instanceId
    });
    license.valid = !!data.valid;
    license.checkedAt = Date.now();
    await chrome.storage.local.set({ license });
    return { pro: license.valid, purchaseUrl: PURCHASE_URL };
  } catch (_) {
    // Offline: honor grace period rather than punishing the user.
    const graceOk = age < REVALIDATE_MS + OFFLINE_GRACE_MS;
    return { pro: !!license.valid && graceOk, purchaseUrl: PURCHASE_URL };
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === "license-activate") {
    activateLicense(msg.key)
      .then(() => sendResponse({ ok: true }))
      .catch((e) => sendResponse({ ok: false, error: e.message }));
    return true;
  }
  if (msg && msg.type === "license-status") {
    licenseStatus().then(sendResponse);
    return true;
  }
  if (msg && msg.type === "open-options") {
    chrome.runtime.openOptionsPage();
  }
});
