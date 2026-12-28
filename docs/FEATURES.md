# Features

Everything below describes what the code in version 0.4.0 does.

## Supported sites

| Site | Address | How messages are found |
|---|---|---|
| ChatGPT | `chatgpt.com`, `chat.openai.com` | Elements with a `data-message-author-role` attribute |
| Gemini | `gemini.google.com` | `user-query` and `model-response` elements |
| Claude | `claude.ai` | `data-testid="user-message"` for your messages; `.font-claude-message`, `[data-is-streaming]`, or `data-testid="assistant-message"` for replies |

Messages are sorted into page order. The export title is taken from the browser tab title with the site name removed.

## The export button

- A round blue button with an upload-style icon is added to the chat composer.
- Placement order: to the left of the microphone button; on Claude, after the model selector if no microphone button is found; before the send button; and finally a floating button at the bottom right of the page.
- The page is watched for changes, and the button is put back (after a half-second pause) whenever the site rebuilds its composer.

## Export options

### Copy as Markdown (Free)
Builds a Markdown document and copies it to the clipboard. The document starts with the title and an "Exported from [site] · [date and time]" line. Each message follows a divider and a bold "You:" or site-name label.

### Download .md (Free)
Saves the same Markdown as a file. The file name is made from the conversation title (lower case, hyphens, up to 60 characters), or `conversation.md` if there is no title.

### Copy rich text (Pro)
Copies two versions to the clipboard at once: formatted HTML and the Markdown as plain text. Apps such as Google Docs and Word take the formatted version.

### Download .html (Pro)
Saves a standalone HTML file with simple built-in styling for text, code, tables, and quotes. The message content is copied from the page with buttons and icons removed.

### Send to Notion (Pro)
Sends the Markdown to the extension's background worker, which creates a new page under the Notion page you chose in Options. The first 100 blocks go in with the page; the rest are added 100 at a time. The page title is cut to 200 characters.

What the Notion converter handles:

| Markdown | Notion result |
|---|---|
| `#`, `##`, `###` headings | Heading 1, 2, 3 |
| Fenced code blocks | Code block, with language when Notion supports it (otherwise "plain text") |
| `---` | Divider |
| `-` or `*` list lines | Bulleted list item (nesting is flattened) |
| `1.` list lines | Numbered list item (nesting is flattened) |
| `>` lines | Quote |
| `**bold**` and `` `code` `` | Bold and inline code |
| Everything else | Paragraph text |

Tables, links, italics, images, and level 4 to 6 headings arrive in Notion as plain Markdown text.

## Markdown conversion

The converter in `src/content/html2md.js` handles headings (levels 1 to 6), paragraphs, line breaks, bold, italic, strikethrough, inline code, fenced code blocks with a detected language, links, images, ordered and unordered lists with nesting, blockquotes, tables, and horizontal rules. Buttons, icons, tooltips, and short "copy" controls inside messages are skipped.

## Options page

- **License:** enter a license key and click Activate. A "Buy a license" link opens the purchase page set in `PURCHASE_URL` in `src/background/worker.js`.
- **Notion:** save an integration token and a parent page ID.

## Licensing (Pro)

- Clicking a Pro option asks the background worker for the license status. Without an active license, a message appears and the Options page opens.
- **Activation** sends the key and a randomly generated instance name to the Lemon Squeezy License API, then stores the key, the returned instance ID, and the time of the check in local extension storage.
- **Re-validation** happens at most once every 7 days, and only when the license status is requested (a Pro option is clicked or the Options page is opened). There is no background timer.
- **Offline grace:** if the re-validation request cannot reach the server, Pro stays active for up to 14 more days.

## Not implemented

Keyboard shortcuts, exporting selected messages only, and PDF export are roadmap items, not current features.
