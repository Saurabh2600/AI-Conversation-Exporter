# Installation

The extension is not on the Chrome Web Store yet, so you load it yourself in Developer Mode. This takes about two minutes.

## Chrome, Edge, and Brave

### 1. Get the files

**Option A, download a ZIP:** on the GitHub repository page, click **Code**, then **Download ZIP**. Unzip it somewhere you will keep it, such as your Documents folder.

**Option B, clone with Git:**

```bash
git clone https://github.com/<your-username>/ai-conversation-exporter.git
```

### 2. Open the extensions page

Type the address for your browser into the address bar and press Enter:

- Chrome: `chrome://extensions`
- Edge: `edge://extensions`
- Brave: `brave://extensions`

### 3. Turn on Developer mode

Use the **Developer mode** switch. In Chrome and Brave it is at the top right; in Edge it is in the left sidebar.

### 4. Load the extension

1. Click **Load unpacked**.
2. Select the folder that contains `manifest.json`. If you downloaded the ZIP, this may be one level inside the unzipped folder.
3. "AI Conversation Exporter" appears in your list of extensions.

### 5. Check that it works

1. Open or reload a conversation on ChatGPT, Gemini, or Claude. Tabs that were already open need a reload.
2. Look for the blue export button in the message box, to the left of the microphone button.
3. Click it and choose **Copy as Markdown**, then paste into any text editor.

### Opening the Options page

On the extensions page, click **Details** under AI Conversation Exporter, then **Extension options**. This is where you enter a license key and your Notion settings.

### Updating

Replace the folder contents with the new version (or run `git pull`), then click the reload icon on the extension's card on the extensions page.

### Things to know

- Keep the folder in place. If you move or delete it, the extension stops working.
- The extensions page may show a warning about `browser_specific_settings` in the manifest. That key is for Firefox and Chrome ignores it.
- Chrome may show a reminder about Developer mode extensions when it starts. This is normal for unpacked extensions.

## Firefox

**Firefox support is unverified in this release.** The manifest declares the background script only as a `service_worker`, and Firefox does not currently run extension service workers, so Firefox is expected to reject the extension when loading it. A manifest change is needed before Firefox will work; see the open item in [CHANGELOG.md](../CHANGELOG.md).

Once that is resolved, the steps for a temporary install are:

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and select `manifest.json`.

Temporary add-ons are removed when Firefox closes.

## Troubleshooting

| Problem | What to try |
|---|---|
| No export button | Reload the chat tab. If the site was recently redesigned, look for a floating button at the bottom right. |
| "No messages found on this page yet." | Open a conversation that has at least one message. If it still fails, the site's layout may have changed; please open an issue. |
| "Copy rich text" fails | Click once inside the page and try again. The browser only allows this while the page is focused. |
| "Set your Notion token and parent page ID…" | Complete the Notion setup in the Options page. |
| Notion returns an error | Confirm the integration has been added to the destination page under **Connections**. |
