# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

Open items identified in the pre-release review (not yet changed in code):

- Firefox: add `background.scripts` beside `background.service_worker` so Firefox can load the extension.
- Licensing: check the store and product IDs returned by Lemon Squeezy, and set a real `PURCHASE_URL`.
- HTML export: escape the conversation title.
- Notion export: stop bold and inline-code parsing inside code blocks.
- Add extension icons.

Planned features:

- Keyboard shortcut (Ctrl+Shift+E)
- Export selected messages only
- PDF export
- Chrome Web Store and Firefox Add-ons listings

## [0.4.0] - YYYY-MM-DD

<!-- TODO (maintainer): set the date on the day you publish the release. -->

First public release. The version number matches `manifest.json`.

### Added

- Export of ChatGPT, Gemini, and Claude conversations.
- Copy as Markdown and Download .md (free).
- Copy rich text, Download .html, and Send to Notion (Pro, unlocked with a license key).
- Dependency-free HTML to Markdown converter covering headings, emphasis, code blocks with language, links, images, nested lists, blockquotes, tables, and horizontal rules.
- Export button in each site's composer, with a floating fallback, kept in place as the page re-renders.
- Options page for the license key and Notion settings.
- License activation and weekly re-validation through the Lemon Squeezy License API, with a 14-day offline grace period.
- Light and dark styling for the menu and button.

[Unreleased]: https://github.com/<your-username>/ai-conversation-exporter/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/<your-username>/ai-conversation-exporter/releases/tag/v0.4.0
