<p align="center">
  <img src="res/flowy/editor.png" alt="A page in Flowy Writer with a list of notes on the left" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/github/license/LucaPranay/flowy-writer?style=for-the-badge" alt="License">
  <img src="https://img.shields.io/github/v/release/LucaPranay/flowy-writer?style=for-the-badge" alt="Latest release">
</p>

<p align="center"><strong>
  <a href="https://github.com/LucaPranay/flowy-writer/releases/latest">Download for Windows</a> ·
  <a href="docs/FEATURES.md">All features</a> ·
  <a href="https://github.com/LucaPranay/flowy-writer/issues">Report a bug</a> ·
  <a href="DONATE.md">Support the project</a>
</strong></p>

# Flowy Writer

A calm notes app for Windows that works offline and keeps your notes on your PC.

Flowy Writer started from the code of [Darkwrite](https://github.com/astudentinearth/darkwrite), a notes app by astudentinearth. Since then it has gained focus mode, saved looks, a zoom for the note text and a read-only view for .md files, among other things.

- No account, no subscription, no ads, no tracking.
- Your notes are stored on your own computer.
- Opens Markdown files and pastes Markdown as formatted text.

## 🖊️ Just write

Headings, to-do lists, numbered lists, toggle lists, tables, pictures, code blocks and subpages. Notion-style shortcuts work as you type. Click the six dots next to a block to turn it into something else, color it, duplicate it or move it.

<p align="center">
  <img src="res/flowy/blocks.png" alt="The block menu opened next to a paragraph">
</p>

## 🖌️ Make it yours

Set the font, colors, margins, line and paragraph spacing, text size, interface text size and window transparency. Save up to three looks and switch between them with one click.

<p align="center">
  <img src="res/flowy/styles.png" alt="The appearance menu with the three style buttons">
</p>

## 🌊 Focus mode

One button blurs and darkens everything on the screen except your notes. Choose a still picture, where you set how strong the blur is, or the live blur of Windows, where what is behind keeps moving.

<p align="center">
  <img src="res/flowy/focus-still.webp" alt="Focus mode with a still picture: the desktop blurred and darkened behind Flowy Writer">
</p>

<p align="center">
  <img src="res/flowy/focus-live.webp" alt="Focus mode with live blur: a web page darkened behind Flowy Writer, with its settings open">
</p>

## 📄 Read your .md files

Open a Markdown, text or HTML file and it shows read only, so nothing changes by accident. One click makes a copy you can edit, and you can export it back as a .md file.

<p align="center">
  <img src="res/flowy/markdown.png" alt="A Markdown file opened read only">
</p>

## 💾 Back up to Google Drive

Settings > Workspace has buttons to back up all your notes to your own Google Drive and to restore them. The first time, your browser opens so you can choose your Google account and allow access. [More about the backup](docs/FEATURES.md#google-drive-backup) and the [privacy policy](https://lucapranay.github.io/flowy-writer/privacy.html).

## Install

Download the installer from the [latest release](https://github.com/LucaPranay/flowy-writer/releases/latest) and run it. The installer is not signed, so Windows warns about an unknown publisher.

To move your notes from Darkwrite, close it and copy the folder `%APPDATA%\Darkwrite` to `%APPDATA%\Flowy Writer` before the first start. Keep a backup copy too.

## Privacy

Flowy Writer has no account and no tracking. Your notes, pictures and settings stay in `%APPDATA%\Flowy Writer` on your PC. The code has no analytics or crash reporting (checked in the source). It contacts the internet in these cases:

- The update check, once at start, asks `api.github.com` for the latest release of this repository. Turn it off in Settings > Workspace with "Check for updates on startup".
- A spell check language downloads its dictionary the first time you use it.
- Google Drive backup, only when you press one of its buttons. Flowy Writer signs in with your own Google account and sees only the files it created there. The sign-in is kept encrypted on your PC.

Links you click and web addresses you put into notes open in your browser or load from their own sites, as in any notes app.

## Support the project

Flowy Writer is free. If it is useful to you, you can [make a donation](DONATE.md).

## Credits and license

Flowy Writer was first created in 2026 from the code of Darkwrite by astudentinearth. It has been changed and extended a lot since.

GNU Affero General Public License, version 3 or later, the same as Darkwrite. The source of this build is this repository.

Docs from the original project: [Building](docs/BUILDING.md) · [Development](docs/DEVELOPMENT.md) · [Contributing](CONTRIBUTING.md)
