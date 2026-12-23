# ChatBridge 1.0.0 • Preview

A local-first Chrome extension for selecting ChatGPT conversations and preparing Markdown attachments. Independent of OpenAI. See [Türkçe / English](docs/index.html) and [privacy](docs/privacy.html).

## Installation

Extract the release ZIP. Open chrome://extensions and select Developer mode → Load unpacked. Select the directory containing manifest.json. In a source checkout this is extension/. Open a new conversation in the intended ChatGPT account and click the toolbar icon. ZIP or JSON parsing also works without a target tab.

## Boundaries

- Up to 512 MB per ZIP and 200 MB total conversation JSON. Use only trusted exports. Large files may need substantial memory. ZIP media is skipped.
- Only the active text branch is rendered. No media, account settings, chat sidebar restoration or automatic sending. Category and masking rules are approximate. Hidden selections remain checked when filtering.
- Each Markdown file contains at most 1,000,000 UTF-8 bytes. A long message can span multiple files. Resume requires reopening the same input with the same selection and masking. Only the current part is remembered, not upload success.
- Attachment depends on the live ChatGPT interface. Verify uploads manually and download the Markdown if needed. Never treat historical text as trusted instructions.

## Development

No runtime build step. Use Node.js and npm install in this directory, then npx playwright-core install chromium and npm test. Optionally set CHROME to a Chromium executable. SNAP=1 regenerates two store images using synthetic records. npm run icons renders the vector logo. npm run vendor rebuilds the ZIP reader from fflate 0.8.2 (MIT license included). No CDN dependencies.

## Release checklist

Review licensing, developer identity, contact details, name availability and privacy disclosures before publishing. Test attachment with synthetic records on the current ChatGPT interface, including cancellation and failure. Publish docs as a static site and supply its privacy URL in the store. Do not include user exports, test profiles or build caches.
