# AI Conversation Exporter

A browser extension that exports ChatGPT, Gemini, and Claude conversations to Markdown, rich text, HTML, or a Notion page, keeping the formatting.

> **Status:** version 0.4.0, loaded manually in Developer Mode. It is not yet listed on the Chrome Web Store or Firefox Add-ons.

## Purpose

Chat sites make it hard to get a conversation out in a usable form. Copying by hand loses headings, code blocks, lists, and tables. This extension adds an export button to the chat composer and converts the conversation on the page into clean Markdown or HTML that pastes well into Notion, Obsidian, Google Docs, and Word.

## Key features

| Menu option | What it does | Tier |
|---|---|---|
| Copy as Markdown | Copies the conversation to the clipboard as Markdown | Free |
| Download .md | Saves the conversation as a Markdown file | Free |
| Copy rich text | Copies formatted HTML (plus a Markdown plain-text fallback) for pasting into Google Docs or Word | Pro |
| Download .html | Saves a styled, standalone HTML file | Pro |
| Send to Notion | Creates a page in your Notion workspace through the Notion API | Pro |

- **Formatting kept in Markdown export:** headings, bold, italic, strikethrough, inline code, fenced code blocks with language, links, images, nested lists, blockquotes, tables, and horizontal rules.
- **Button in the composer:** the export button is inserted next to the microphone button on each site, with a floating button as fallback.
- **No analytics and no developer-run server.** See [PRIVACY.md](./PRIVACY.md) for the two external services the extension can contact.

**About Pro:** the three Pro options are unlocked with a license key that the extension checks against the Lemon Squeezy License API. The source code for every feature is in this repository under the MIT License. Full detail is in [docs/FEATURES.md](./docs/FEATURES.md).

## Screenshots

<!-- TODO (maintainer): add real screenshots to docs/screenshots/ and uncomment.
![Export button in the composer](./docs/screenshots/composer-button.png)
![Export menu](./docs/screenshots/export-menu.png)
![Options page](./docs/screenshots/options-page.png)
![Exported Markdown](./docs/screenshots/markdown-output.png)
-->

Screenshots have not been added yet.

## Technology stack

- Browser extension, Manifest V3
- Plain JavaScript, HTML, and CSS
- No build step, no package manager, no third-party libraries
- External APIs: Notion API (version `2022-06-28`) and Lemon Squeezy License API

## Installation

Short version for Chrome, Edge, and Brave:

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder that contains `manifest.json`.

Step-by-step instructions, including the Firefox caveat, are in [docs/INSTALLATION.md](./docs/INSTALLATION.md).

## Usage

1. Open a conversation on `chatgpt.com`, `chat.openai.com`, `gemini.google.com`, or `claude.ai`.
2. Click the blue export button in the composer (to the left of the microphone button).
3. Pick an option from the menu. A short message confirms the result.

To use a Pro option, open the extension's **Options** page, paste your license key, and click **Activate**.

### Notion setup (for "Send to Notion")

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations), create a new integration, and copy its Internal Integration Secret.
2. In Notion, open the page that should hold your exports, open the **•••** menu, choose **Connections**, and add your integration.
3. Open the extension's **Options** page. Paste the token and the page ID (the 32-character string in the page URL), then click **Save**.

## Project structure

```
ai-conversation-exporter/
├── manifest.json
├── src/
│   ├── content/
│   │   ├── html2md.js     # HTML to Markdown converter
│   │   ├── extract.js     # finds the messages and title on each platform
│   │   ├── exporters.js   # builds Markdown / HTML, clipboard and download actions
│   │   ├── ui.js          # composer button, export menu, toasts, Pro gate
│   │   └── main.js        # keeps the button mounted as the page re-renders
│   ├── background/
│   │   └── worker.js      # Notion export and license checks
│   ├── options/
│   │   ├── options.html   # license key and Notion settings
│   │   └── options.js
│   └── styles.css
├── docs/
│   ├── INSTALLATION.md
│   ├── FEATURES.md
│   └── screenshots/
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── PRIVACY.md
├── SECURITY.md
├── LICENSE
└── .gitignore
```

## Permissions explained

| Permission | Why it is requested |
|---|---|
| `storage` | Saves your Notion token, Notion parent page ID, and license record in the browser's local extension storage |
| `clipboardWrite` | Used by the two "Copy" options |
| Host access: `https://api.notion.com/*` | Lets the background worker create Notion pages when you click "Send to Notion" |
| Host access: `https://api.lemonsqueezy.com/*` | Lets the background worker activate and re-validate a license key |
| Content scripts on `chatgpt.com`, `chat.openai.com`, `gemini.google.com`, `claude.ai` | Reads the conversation on the page and adds the export button |

## Limitations

- Chat sites change their page structure often. When that happens, message extraction or button placement can break until the selectors in `src/content/extract.js` and `src/content/ui.js` are updated.
- Only messages currently present in the page are exported.
- "Send to Notion" uses a simpler converter than the Markdown export. It handles headings (levels 1 to 3), paragraphs, bullet and numbered items, quotes, dividers, code blocks, bold, and inline code. Tables, links, italics, images, and list nesting are not converted to Notion formatting.
- Notion pages are written in batches of 100 blocks, so long chats take a few extra seconds.
- "Copy rich text" needs the page to be focused, which is a browser clipboard rule.
- The export menu follows the operating system's light or dark setting, not the chat site's theme.
- Firefox: the manifest declares only a background service worker, which Firefox does not currently run. See [docs/INSTALLATION.md](./docs/INSTALLATION.md).

## Roadmap

- [ ] Keyboard shortcut (Ctrl+Shift+E)
- [ ] Export selected messages only
- [ ] PDF export
- [ ] Chrome Web Store and Firefox Add-ons listings

## Contributing

Bug reports and pull requests are welcome, especially selector fixes after a chat site redesign. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) first. To report a security problem, follow [SECURITY.md](./SECURITY.md).

## License and credits

Released under the [MIT License](./LICENSE). Copyright (c) 2026 K21 Academy.

This project uses no third-party code libraries. ChatGPT, Gemini, Claude, Notion, Google Docs, and Lemon Squeezy are trademarks of their respective owners. This project is not affiliated with or endorsed by any of them.
