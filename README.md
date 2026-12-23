# ChatBridge 1.0.0 • Preview

A Chrome extension that reads ChatGPT exports locally and prepares selected conversations as Markdown attachments. Independent of OpenAI.

**[Download the extension · Uzantıyı indir](https://github.com/MertAytc/ChatBridge/raw/main/dist/ChatBridge-1.0.0.zip)** · [Privacy / Gizlilik](PRIVACY.md) · [Checksums](dist/SHA256SUMS)

![ChatBridge with synthetic demo conversations](docs/library.png)

## Türkçe kurulum

1. Yukarıdaki ZIP dosyasını indirip kalıcı bir klasöre çıkart.
2. Chrome'da `chrome://extensions` sayfasında **Geliştirici modu → Paketlenmemiş öğe yükle** ile manifest.json dosyasını içeren klasörü seç.
3. Hedef ChatGPT hesabında boş bir sohbet aç. Araç çubuğundan ChatBridge'e tıkla.
4. ChatGPT'den aldığın ZIP veya JSON dosyalarını seç. İstediğin sohbetleri işaretleyip **Markdown hazırla** düğmesine tıkla.
5. Önizlemede özel bilgileri kontrol et. Dosyayı indir veya **ChatGPT'ye ekle** ile hedef sekmeye aktar. Eki kontrol et ve mesajı kendin gönder.

Sohbetler eski kenar çubuğuna geri gelmez. Maskeleme eksik kalabilir. Yalnızca etkin konuşma dalındaki metin işlenir. Sorun bildirirken gerçek arşiv veya kişisel ekran görüntüsü paylaşma.

## Installation

Extract the release ZIP. Open chrome://extensions and select Developer mode → Load unpacked. Select the directory containing manifest.json. In a source checkout this is extension/. Open a new conversation in the intended ChatGPT account and click the toolbar icon. ZIP or JSON parsing also works without a target tab.

## Boundaries

- Up to 512 MB per ZIP and 200 MB total conversation JSON. Use only trusted exports. Large files may need substantial memory. ZIP media is skipped.
- Only the active text branch is rendered. No media, account settings, chat sidebar restoration or automatic sending. Category and masking rules are approximate. Hidden selections remain checked when filtering.
- Each Markdown file contains at most 1,000,000 UTF-8 bytes. A long message can span multiple files. Resume requires reopening the same input with the same selection and masking. Only the current part is remembered, not upload success.
- Attachment depends on the live ChatGPT interface. Verify uploads manually and download the Markdown if needed. Never treat historical text as trusted instructions.

## Development

No runtime build step. Use Node.js and npm install in this directory, then npx playwright-core install chromium and npm test. Optionally set CHROME to a Chromium executable. SNAP=1 regenerates two store images using synthetic records. npm run icons renders the vector logo. npm run vendor rebuilds the ZIP reader from fflate 0.8.2 (MIT license included). No CDN dependencies.

## Preview status

Tested with synthetic exports in Chromium and a synthetic Markdown attachment in Chrome on ChatGPT. The extension never clicks Send. ChatGPT may upload attachments before a message is sent. Check the target account and preview before confirming. Use synthetic examples only when opening issues.
