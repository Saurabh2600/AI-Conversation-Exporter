# Privacy

This document describes what version 0.4.0 does with your data, based on a review of the source code in this repository.

## Summary

- The extension has no analytics, no tracking, and no server run by its developers.
- Conversation text is processed inside your browser.
- The extension contacts two outside services, and only when you use the related feature: **Notion** (to create a page) and **Lemon Squeezy** (to check a license key).

## What the extension reads

On `chatgpt.com`, `chat.openai.com`, `gemini.google.com`, and `claude.ai`, the extension reads the conversation shown on the page and the tab title. It reads this only when you click an export option. It also watches the page for layout changes so it can keep its button in place; this does not read or store message content.

## What is stored, and where

Stored in the browser's local extension storage (`storage.local`) on your device:

| Item | When it is stored |
|---|---|
| Notion integration token | When you save it in Options |
| Notion parent page ID | When you save it in Options |
| License key, license instance ID, validity flag, time of last check | When you activate a license |

These values are stored as plain text, which is how browser extension storage works. They are not synced by the extension. Conversations are never stored by the extension.

Removing the extension deletes this data.

## External communication

| Service | When | What is sent |
|---|---|---|
| `api.notion.com` | Only when you click "Send to Notion" | Your Notion token (as the authorization header), the parent page ID, the conversation title, and the full conversation content |
| `api.lemonsqueezy.com` | When you click Activate in Options | Your license key and a randomly generated instance name |
| `api.lemonsqueezy.com` | At most once every 7 days, when you click a Pro option or open Options | Your license key and license instance ID |

No conversation content is ever sent to Lemon Squeezy. The free Markdown options make no network requests.

Data sent to Notion or Lemon Squeezy is then handled under those companies' own privacy policies.

## Clipboard and downloads

The "Copy" options write to your clipboard; the extension never reads it. The "Download" options save a file through your browser's normal download flow.

## Exported content

Exports contain whatever was in the conversation. Image and link addresses from the chat page are kept in the export, so opening an exported file may load images from their original locations.

## Permissions

| Permission | Purpose |
|---|---|
| `storage` | Keep the settings listed above |
| `clipboardWrite` | Copy exports to the clipboard |
| `https://api.notion.com/*` | Create Notion pages on request |
| `https://api.lemonsqueezy.com/*` | Activate and re-validate license keys |
| Content scripts on the four chat sites | Read the conversation and show the export button |

## What could not be verified

- How Notion and Lemon Squeezy store, log, or retain the data they receive.
- What Lemon Squeezy collects on the purchase page, which is outside this extension.
- Whether a packaged build distributed elsewhere matches this source code. Only the code in this repository was reviewed.

## Contact

<!-- TODO (maintainer): add a contact email or link to the repository's issue tracker. -->
Questions about privacy: _contact to be added by the maintainer_.
