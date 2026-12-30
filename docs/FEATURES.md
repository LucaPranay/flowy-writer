# Flowy Writer: all features

Called Customix Writer up to version 1.16.1. At its first start Flowy Writer copies the notes and settings from the old program; the old folder is left as it is.

Flowy Writer is a notes app for Windows, based on [Darkwrite](https://github.com/astudentinearth/darkwrite) by astudentinearth. It adds settings for margins, spacing, spell check languages and zoom, and it pastes Markdown as formatted text. It is not the official Darkwrite, and the author of Darkwrite has not reviewed these changes.

## Features

Everything here is added to, or changed from, the official Darkwrite.

New in 1.19.0:

- A + button next to "All notes" in the sidebar creates a new page.
- Each page, and each .md file shown read only, opens where you left it.
- Three style buttons at the top of the brush menu. Hold one to save the current look (font, colors, Fill width, spacing, text size, transparency). Click it to apply the look to the open page. The last applied look is also used by pages with no font or colors of their own.
- The list of subpages under a title is closed until you open it.
- "Support Flowy Writer" in About opens the donations page.
- The six-dots handle sits left of list numbers and bullets.
- The description of a top bar button closes when the mouse leaves the button.
- The brush menu also works on a .md file shown read only. The look is kept in the program and the file is not changed.
- A small window at every start asks for a donation. The OK button appears after 5 seconds.
- A new icon: an F above a slider.

Four sliders in the "Customize page appearance" menu (the brush button above a note). They apply to all notes, and the reset button puts the four back to their default values:

- Margin: distance between the text and the edge of the note, in pixels (default: 72; the official Darkwrite has 80). When Fill width is on, this slider is greyed out and the separate margin from Settings is used.
- Paragraph spacing: space above and below each paragraph, in pixels (original: 4).
- Line spacing: distance between the lines inside a paragraph, as a percent of the letter size (original: 178).
- Character spacing: extra space between the letters, from -0.05 em to 0.30 em (default: 0, as in the official Darkwrite). Code keeps its normal spacing.

In Settings, under Workspace:

- Page margin with Fill width: the margin used when a note has Fill width turned on (default: 12).
- Spell check languages: the languages used for the red underline, English first and the others in alphabetical order. On Windows a language works only if Windows has its spell checking installed. A word is underlined only if it is wrong in every chosen language.

Other changes:

- Text zoom: Ctrl +, Ctrl -, Ctrl 0 (reset) and Ctrl with the mouse wheel zoom the note text only, from 50% to 300% in steps of 10%. The sidebar, the top bar, menus and buttons keep their size, which the official Darkwrite does not do (it zooms the whole window). The note title, headings, tables, the six-dots handle and the toggle arrow follow the text. The number pad keys work too. The same zoom is a slider, "Text size (zoom)", with a reset button, in the brush menu above a note. The level is kept after a restart.
- Add to dictionary: right-click a word with a red underline and choose "Add to dictionary". The word is remembered after a restart and is no longer underlined.
- Focus mode: a button in the top bar (a square with a wave), Ctrl+Shift+F, or Settings > Appearance blurs and darkens everything on the screen except the Flowy Writer window. Settings has two kinds. "Still picture": the blur (0 to 60 px) is a slider; it is a picture of the screen taken when the mode starts, so what moves behind the window stands still, and the window flickers for a moment while the picture is taken. "Live blur": what moves behind the window keeps moving; Windows sets how strong the blur is, a "Transparency" slider (0 to 50%, in steps of 1%) lets the sharp screen show through, and it needs the Transparency effects of Windows to be on. Both have a "Darkness" slider (0 to 100%), and changes apply while the mode is on. The button is also on the screen of an opened .md file. The mode ends with a click on the blur, when you leave the window (Alt+Tab, the Windows key), or when the window is minimised or closed. It works on every screen.
- Keyboard shortcuts: F1, Help > Keyboard shortcuts, or the three-line menu opens a window that lists every shortcut (pages and window, text, blocks, the Markdown you can type at the start of a line, and the block menu). The block menu (click the six dots) also shows the shortcut next to each block type, as in Notion.
- My dictionary: Settings > Workspace lists the words you added with "Add to dictionary", each with an x that takes it out again.
- Fix for the error "Darkwrite failed to start ... EPERM ... rename '.version'", which could appear right after installing when a virus scanner held the file for a moment. File writes are now retried, and the version marker is not rewritten when it has not changed.
- Pasting plain text that looks like Markdown turns it into real formatting at the cursor: headings, quotes, bullet, numbered and task lists, tables, code blocks and links. Text that already has formatting, for example copied from a web page, is pasted as before, and Ctrl+Shift+V keeps the Markdown signs visible.
- Toggle lists (accordions): a title that opens and closes the content under it, also nested. Type `> ` and a space at the start of a line, choose "Toggle list" in the `/` menu, or press Ctrl+Shift+7. The open or closed state is saved in the note. In Markdown a toggle is written as `<details><summary>Title</summary> ... </details>`, which GitHub and Obsidian understand, and it is read back from the same form, including when pasted. A note with toggles does not open correctly in the official Darkwrite, which does not know them. The quote that `> ` used to make now starts with a double quote and a space, as in Notion, and stays in the formatting menu, the `/` menu and Markdown paste.
- Block menu: click the six dots at the left of a line (they now sit at the middle of the first line, also with large line spacing) to turn the block into another type, change its text colour or background, clear its style, duplicate it or delete it. While the menu is open, Delete removes the block and Ctrl+D duplicates it. Dragging the dots still moves the block.
- Bullets and numbers of a list take the colour of the first line's text.
- Pictures can be placed left, centre or right: buttons appear on the picture when the mouse is over it.
- The scroll strip at the right edge uses the same background colour as the note, and the formatting bar stays hidden while the block menu is open.
- The block menu opens below the line (the formatting bar stays visible) and has one-click Text, H1, H2 and H3 buttons. The to-do box sits at the middle of its line.
- A pin button in the top bar (and an entry in the three-line menu in a narrow window) keeps the window above all other windows. It starts off after every launch.
- The pin (always on top) and the window transparency slider (20 to 100 percent, at the top of the brush menu) are saved and applied at every start.
- Cover picture: a "Reposition" button on the cover lets you drag the picture up or down; the position is saved per note as a percentage, so it keeps its place when the window width changes.
- Text alignment: the block menu (click the six dots) has left, centre, right and justify buttons for text lines and headings. The alignment is saved in the note, but plain Markdown has no alignment, so an exported .md file or a copy of the text loses it.
- Open file on the Home page: opens a Markdown, HTML or Darkwrite JSON file as a new note.
- All notes on Home: the list on the Home page shows every note, newest first, with the date of the last change and a box that narrows it by title (the official program shows only the 5 newest). The empty search window shows all notes too, and "All notes" in the left bar is open at every start.
- Rename: "Rename" in the right-click menu of a note (Home list and left bar) changes only the title. The "last changed" time on Home updates at each edit, so an edited note moves to the top at once.
- Notes and .md files, kept apart in plain words: a note is saved by the program on its own; a .md file is a file on disk. Opening a file ("Open with" or "Open file" on Home) shows it read only, with the file name as title and a line that says so. The book button makes an editable copy in Flowy Writer; the copy has a line under its title ("Copy of X.md, the original file is not changed", "Show file", and a notice when the original was changed or is gone, with "Open it") and a small .md mark in the lists. "Export" has one menu with a line on what each kind keeps (Markdown, Flowy Writer .json, HTML, PDF); before a .md export the program says how many places lose colour, alignment or picture size, and only when something is lost.
- Markdown files from Windows: Flowy Writer appears under "Open with" for `.md` and `.markdown` files (the default program is not changed). The file is shown read only; nothing is saved and the file is not touched. The book button in the top bar makes a copy as a note, named after the file; opening the same unchanged file again leads to that copy. "Save As (.md file)" writes Markdown outside the program and suggests a new name, so the original is not overwritten by accident. The block between `---` lines at the top of a file is kept as written. Saving back may re-align tables, add or remove blank lines, indent lists inside lists by 4 spaces, move a continued line of a numbered item to the start of the line, write `_italic_` as `*italic*` and write codes such as `&gt;` as the sign itself. Long lines with unusual combinations of underscores or double backticks can come out changed, so keep the original. Colours and alignment cannot be written in Markdown. Pictures added in the program are saved inside the file; pictures that a file only names by address are not displayed yet.
- Toggle lists: the arrow sits right next to the six dots and the title is closer to it; spacing above, below and between title and content is tighter. The formatting bar wraps into two rows in a narrow window.
- Notion-style shortcuts, see the next section. Ctrl+Enter checks a to-do, opens or closes a toggle, and does nothing on other blocks.
- Narrow windows: the window cannot be made narrower than its top bar needs, and the limit is smaller when the left sidebar is closed. In a narrow top bar the Reader mode and favourite buttons move into the three-line menu, so nothing runs under the Windows window buttons.
- The update check, the bug report link, and the About and Help links point to this repository instead of the official one. About keeps the credit "Based on Darkwrite by astudentinearth".
- The six-dots handle sits 3 px away from the text: to the left of left-to-right text and to the right of right-to-left text.
- The Settings window shrinks with a narrow program window instead of running past its edge.
- Lists in the settings are replaced as a whole instead of being merged by position, so a language that is switched off is really removed.

Every changed line of code is marked with a `custom:` comment. The changes sit on top of the official Darkwrite.

## Notion-style shortcuts

Shortcuts that work like in Notion (https://www.notion.com/help/keyboard-shortcuts), where the editor has the matching feature. Ctrl is the key on Windows.

Typing at the start of a line:

- `> ` and a space: toggle list. `" ` and a space: quote.
- `[] ` and a space: to-do. `a. ` or `i. ` and a space: numbered list. `# `, `## `, `### `, `- `, `* `, `+ `, `1. ` and `---` as before.
- `~text~`: strikethrough, next to the usual `~~text~~`.

Keys:

- Ctrl+Shift+0: text. Ctrl+Shift+1, 2, 3: headings. Ctrl+Shift+4: to-do list. Ctrl+Shift+5: bulleted list. Ctrl+Shift+6: numbered list. Ctrl+Shift+7: toggle list. Ctrl+Shift+8: code block.
- Ctrl+Enter: check or uncheck a to-do, or open or close a toggle.
- Ctrl+D: duplicate the block. Ctrl+Shift+Up and Ctrl+Shift+Down: move the block up or down (a list item moves inside its list).
- Ctrl+K: with text selected, add a link; without a selection, search (as before).
- Ctrl+Shift+H: apply the last highlight color. Ctrl+Shift+L: switch between dark and light mode. Ctrl+Shift+U: go up one level in the page tree.
- Ctrl+[ and Ctrl+]: back and forward through the pages. Ctrl+N: new page. Ctrl plus, minus, 0 and mouse wheel: zoom the text.

Not included: comments, tabs, mentions, databases, selecting blocks with Esc, and Ctrl+Alt+T for opening all toggles. The last one is left out on purpose: on keyboards with an AltGr key, such as the Romanian one, Ctrl+Alt is how letters like "ț" are typed.

## Google Drive backup

"Back up to Drive" puts a zip of all your notes in a folder named "Flowy backup" in your Google Drive. "Restore from Drive" lists the newest six copies and replaces your notes with the one you pick. The notes you had before are kept in a folder next to the data folder.

The first time, Flowy Writer asks for a registration file from Google. You make it once, for free:

1. Open https://console.cloud.google.com/auth/overview/personal with the Google account where you want the copies.
2. Follow the steps for a personal app, choose "Desktop app" and give it a name.
3. Download the JSON file.
4. Turn on the "Google Drive API" for the same project.
5. In Flowy Writer press "Back up to Drive", choose the JSON file and allow access in the browser.

This kind of registration works only for the account that made it. Keep the JSON file to yourself.

## Install on Windows

Download `Flowy Writer.Writer-Installer.exe` (GitHub shows the spaces in the name as dots) from the Releases page and run it. The installer is not signed, so Windows shows an unknown publisher warning.

Flowy Writer keeps its notes in `%APPDATA%\Flowy Writer`, a separate folder from the official Darkwrite (`%APPDATA%\Darkwrite`), and the two programs can be installed side by side. To move your notes from Darkwrite, close it and copy the whole folder `%APPDATA%\Darkwrite` to `%APPDATA%\Flowy Writer` before the first start. Keep a separate backup copy as well.

## Versions

Flowy Writer has its own version numbers. 1.3.3 is the first release with a plain number and is the same program as the earlier test releases, which are named 1.3.2-beta.1.luca.1 to 1.3.2-beta.1.luca.9 after the Darkwrite version they started from.

Release history of the features above:

- 1.3.3: first plain version number.
- 1.4.0: toggle lists.
- 1.5.0: block menu on the six dots.
- 1.6.0: picture alignment, scroll strip colour.
- 1.7.0: always-on-top pin button.
- 1.9.0: saved pin, window transparency slider, cover reposition.
- 1.10.0: text alignment.
- 1.11.x: Open file on the Home page, tighter toggle spacing, formatting bar wraps in narrow windows.
- 1.12.x: zoom that changes only the note text (with a slider), the six-dots handle and toggle arrow that follow the text size, a narrow Settings window, links to this repository instead of the official site, Privacy section.
- 1.12.2: the formatting bar stays above the six-dots handle, and is hidden while it would overlap the open block menu in a narrow window.
- 1.12.3: "Add to dictionary" in the right-click menu of a misspelled word.
- 1.13.0: focus mode (blurred and darkened screen behind the window), and a list of the words in your dictionary with a button to take them out.
- 1.13.1 and 1.13.2: the focus mode icon, a square with one even sine wave on the diagonal.
- 1.13.4: after a click on the six-dots handle the formatting bar fades in once instead of twice, and low on the screen the block menu opens above the formatting bar instead of hiding it.
- 1.13.5: the real cause of the formatting bar being drawn twice after a click on the six-dots handle: the handle code registered itself again on every click and rebuilt the bar. The bar now appears once and smoothly, and the block menu knows from the start whether it opens above or below the line.
- 1.14.0: the Keyboard shortcuts window (F1) and the shortcut hints in the block menu.
- 1.15.0: opening Markdown files from Windows ("Open with"), read only until you edit a copy, and Save As. Better Markdown reading and writing: tables, checkboxes, pictures, backslashes and lists inside numbered lists are kept.
- 1.15.1: Home shows all notes with a search box and dates; "All notes" in the left bar opens at every start.
- 1.16.0: notes and .md files kept apart in plain words (title from the file name, a line under the title, "Export as .md file", one Export menu with what each kind keeps, a warning only when something is lost, a .md mark in lists, a notice when the original file changed).
- 1.16.1: "Rename" in the right-click menu, and the Home list refreshes the date of an edited note. The Home list also shows a star on starred notes and has a "Starred" button that shows only those. 
- 1.17.0: new name, Flowy Writer, and an icon without letters. A page with subpages lists them under its title (1.17.1).
- 1.19.1: live blur as a second kind of focus mode; an arrow and a subnote count for notes with subnotes in the left bar; style buttons written in their saved font.
- 1.19.2: focus mode darkness up to 100%, and clearer texts in its settings.
- 1.20.1: .txt and .html files open read only, export as plain text, Google Drive backup and restore, a size setting for the interface text, and a fix for Restore on Windows. It includes the work done since 1.19.2.

Each release on the Releases page has the installer attached.
