# Contributing

Thanks for helping. The most useful contributions are selector fixes after a chat site changes its layout, and bug reports with clear steps.

## Development setup

There is nothing to install or build.

1. Fork the repository and clone your fork.
2. Load the folder as an unpacked extension (see [docs/INSTALLATION.md](./docs/INSTALLATION.md)).
3. Edit the files in `src/`.
4. Reload to see your change:
   - Content scripts and CSS: click reload on the extension's card, then reload the chat tab.
   - Background worker or manifest: click reload on the extension's card.
   - Options page: reload the options tab.

To debug the background worker, click **Service worker** on the extension's card to open its console.

## Where things live

| Area | File |
|---|---|
| Finding messages on each site | `src/content/extract.js` |
| Button placement | `src/content/ui.js` |
| HTML to Markdown | `src/content/html2md.js` |
| Export actions | `src/content/exporters.js` |
| Notion export and licensing | `src/background/worker.js` |

## Branching

- `main` is always releasable.
- Create a branch from `main` for each change: `fix/claude-selectors`, `feat/pdf-export`, `docs/readme-typo`.
- Keep one topic per branch.

## Pull requests

1. Open an issue first for anything larger than a small fix.
2. Keep the pull request focused, and describe what changed and why.
3. Say which sites and browsers you tested on. Please test every affected export option on ChatGPT, Gemini, and Claude where you can.
4. Add a line to the "Unreleased" section of `CHANGELOG.md`.
5. Add before and after screenshots for visual changes. Do not include private conversations in screenshots.

## Code standards

- Plain JavaScript, HTML, and CSS. Please do not add libraries, frameworks, or a build step without discussing it in an issue.
- Follow the existing style: two-space indentation, double quotes, semicolons.
- Content scripts share the `window.ACE` namespace and are wrapped in an IIFE. Keep new content code inside that pattern.
- Prefix all CSS classes with `ace-` so they do not clash with the host site.
- Add a fallback when you add a site selector; these sites change often.
- Do not request new permissions or contact new hosts without discussing it first. Any such change must also be reflected in `PRIVACY.md` and the README.
- Never commit tokens, license keys, or exported conversations.

## Reporting bugs

Include the site, the browser and version, the export option used, what you expected, and what happened. For security problems, follow [SECURITY.md](./SECURITY.md) and do not open a public issue.

## License

By contributing, you agree that your contribution is licensed under the project's [MIT License](./LICENSE).
