# Security Policy

## Supported versions

| Version | Supported |
|---|---|
| 0.4.x | Yes |
| Older | No |

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Report it privately in one of these ways:

1. On GitHub, open the repository's **Security** tab and click **Report a vulnerability**. (Maintainer: turn this on under Settings → Code security → Private vulnerability reporting.)
2. Email: _address to be added by the maintainer_ <!-- TODO (maintainer): add a contact email. -->

Please include:

- What the problem is and what an attacker could do with it
- Steps to reproduce, with the site and browser version
- The extension version (see `manifest.json`)

Do not include real Notion tokens, license keys, or private conversations in a report.

## What to expect

<!-- TODO (maintainer): confirm these response times are ones you can keep. -->
- Acknowledgement within 7 days.
- An assessment and, if confirmed, a fix plan within 30 days.
- Credit in the release notes if you would like it.

## Scope

In scope: the code in this repository, including how it handles the Notion token, the license key, and page content from the supported chat sites.

Out of scope: vulnerabilities in ChatGPT, Gemini, Claude, Notion, or Lemon Squeezy themselves. Please report those to the service concerned.

## Notes for users

- Your Notion token and license key are stored as plain text in the browser's local extension storage. Anyone with access to your browser profile can read them.
- Give your Notion integration access only to the page where exports should go.
- If you think your Notion token has been exposed, revoke it at [notion.so/my-integrations](https://www.notion.so/my-integrations).
