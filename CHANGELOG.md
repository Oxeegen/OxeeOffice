# Changelog

What changed in each OxeeOffice release. Installers are on the
[Releases](https://github.com/Oxeegen/OxeeOffice/releases) page.

---

## OxeeOffice 0.15.1296 — 2026-12-31

Windows x64, Linux x64, macOS (Apple silicon)

### Slides that present themselves

- **Narrated video.** The new **Video** tab writes a script for each slide, from its text
  and your speaker notes, and has it voiced sentence by sentence. Each part of the slide
  appears or is pointed at when its sentence comes. Change a sentence, or have the AI
  rewrite a slide, and only what changed is voiced again. The video is exported with
  subtitles and background music if you want them, and the script stays in the `.pptx`.
- **Short film.** The same deck recomposed into 20 to 40 seconds of motion with a voice
  and a soundtrack, vertical or horizontal. Its lines can be edited beside the player.
- **Voices by Oxeegen**, with the key you already set: 16 voices in English, French,
  Spanish, Italian, Portuguese and Hindi. A script in another language can be written, not
  voiced. Recording a voice of your own is not available.
- From a terminal or an agent: `genoffice slides narrate deck.pptx`.

### Pictures by Oxeegen

- **Oxee-image**, Oxeegen's own image model, now makes and edits the pictures, in about three
  seconds each and in the exact shape asked for. It uses the Oxeegen key you already set.
- If your pictures were still on the previous default, OpenAI Flare, they move to Oxee-image.
  OpenAI and the other image providers stay available under **Settings › AI Media & Search**.
- Transparent backgrounds are not available with Oxee-image yet. For a cut-out logo or icon,
  pick an OpenAI image model.

### Voice control

- It has its own page, **Settings › Voice**, and is still off by default.
- **Fixed:** the end of a long spoken reply could come out as scrambled words. Its parts
  are now voiced one after the other.

### In the editors

- **Whiteboard:** boards have pages. Mind maps are typed with Enter and Tab, shown as an
  outline, laid out as a timeline, fishbone, org chart or tree, and coloured by theme;
  topics collapse. XMind, FreeMind and OPML files open, and mind maps export to XMind. A
  table turns into a diagram and back. 21 more shapes, templates, any installed font, lines
  that go round objects, and fuller Visio, draw.io and Mermaid import. What you ask the AI for
  is drawn at once, and **Revert changes** takes it back.
- **Docs:** Format Picture, Text Effects and Styles panes; an inline picture behaves as a
  character of its paragraph; Left, Right and More Columns; right-click on a Quick Style;
  footnotes stay on their page and are laid out as in Word. Editing a header or footer no
  longer duplicates its text boxes, page numbers or pictures, and saving never goes over
  another document opened in the meantime.
- **Sheets:** `.xls` files that have a password open; Center Across Selection; embedded
  objects open with a double-click; pasted pictures are saved; a save keeps formats and the
  active cell; large sheets load and scroll faster. Many functions now agree with Excel,
  among them bond prices, IRR, GROUPBY, PIVOTBY, YEARFRAC, TODAY and NOW.
- **Slides:** redo brings back typing undone in a text box; Up and Down keep the caret's
  column; exported PDFs carry their fonts.
- **Markdown:** soft wrap in the source view; pictures in lists and tables reach the Word
  export.
- **PDF:** silent printing stays inside the printable area.

### App

- **Light and dark** switch from a button in the top bar, beside the window buttons.
- A refused save says what to do and goes on to **Save As**.
- The tab strip narrows to fit many tabs, and dialogs share one style.
- Settings: a **reply style** for the AI, an eye button that shows a stored API key, and
  **Gen Search (local)** for a web search index you host.
- Pictures can be pasted to the AI in Whiteboard, Markdown and PDF. Knowledge-base
  conversations can be exported.
- XMind, FreeMind and OPML files are offered under **Open with** in Windows and stay with
  the application they had.

---

## OxeeOffice 0.15.549 — 2026-12-25

Windows x64, Linux x64, macOS (Apple silicon)

### In every editor

- The toolbars are redrawn in one style with new icons. Save, undo and redo sit at the
  left of the top row, with an AutoSave switch in every editor but PDF. In Markdown, HTML
  and Sheets, **Save As** and **Name with AI** are now in the File menu.
- Dialogs can be dragged by their title.
- The AI panels of Docs, Sheets and Slides suggest first requests that fit the open file:
  one set for an empty file, another for one with content.

### Voice control (experimental, off by default)

- Plain commands such as "next page", "go to page 5", "undo", "fit to width" or "go home"
  run at once, without the model, when OxeeOffice is the window in front.
- Anything that sends, deletes, pays or overwrites a file shows a card with **Go ahead**
  and **Cancel**, answered by a click or by voice. Without an answer within a minute,
  nothing is done.
- A running command also stops when you say so in other words, such as "drop the whole
  thing".
- It can close and reopen tabs, repeat the last step with "again", drag on the screen,
  and tell you how it went when an AI panel finishes a task it was given.
- The log on your computer keeps only the length of text typed into a field, not the text.

### In the editors

- **Docs:** pictures gain Tight and Through wrapping, distances from the text and position
  settings; tables can run right to left; "Set as Default" in the paragraph dialog can
  apply to every new document; deleting the paragraph between two tables joins them;
  editing text leaves the fields, links, comments and bookmarks of the paragraph as they
  were in the file; tall table rows split over pages with their headers repeated; 3-D
  charts and text reflections are drawn; the spelling check also covers the languages
  Windows has a dictionary for; RTF files named .doc open.
- **Docs:** the label of the File button is readable again.
- **Sheets:** a dialog for custom margins, headers and footers; numbers stored as text
  offer to be converted; a picture in a cell can become a floating picture; AI edits can
  be reverted and applied again; print areas, repeated titles and table names follow
  inserted rows and columns; long text prints across empty cells and pages; one sheet of
  a large workbook can be printed; CSV files with other separators are recognized;
  Chinese text sorts by pinyin.
- **Slides:** Presenter View copes with screens being swapped or plugged in; a click
  during an animation moves on; glow and shadow match PowerPoint; the Home tab is laid out
  like PowerPoint's.
- **PDF:** company seals: a saved seal picture placed at its real width, or split across
  the edges of all pages. Stamps already in a file can be moved, resized and deleted.
- **Whiteboard:** boards are saved as `.board` files, and `.whiteboard` files still open;
  a dark board; the AI knows which part of the board you are looking at. The Send button
  no longer slips out of the message box.

### App

- **Safer updates on Windows:** an automatic update is installed beside the running
  version and swapped in at the end, so an interrupted update leaves a working
  application. A declined update stays quiet for seven days.
- OxeeOffice is listed under **Default apps** in Windows. Text, JSON, .doc, .ppt and Visio
  files stay with the application they had, with OxeeOffice offered under **Open with**.
- On Linux, documents handed over as `file://` addresses open.
- A custom AI endpoint can use the OpenAI Responses protocol.
- **Web page to Word** keeps the pictures found in links, headings, lists and tables.

---

## OxeeOffice 0.15.259 — 2026-12-21

Windows x64, Linux x64, macOS (Apple silicon)

### Voice control (experimental, off by default)

- Say or type a command and OxeeOffice carries it out: edit the open document, build a
  new one from it, turn pages, zoom, step through a running slide show, or undo. On
  Windows and macOS it can also open, read and operate other applications. Turn it on
  under **Settings › General › Voice control**; Ctrl+Shift+Space (⌘+Shift+Space on a
  Mac) brings its window forward.
- **Runs on Oxeegen:** speech is recognized by `voxee-stt` and replies are voiced by
  `voxee-tts-mini`, with the key already set under AI Model. Commands run on the model
  in the picker. Each of the three can use another OpenAI-compatible endpoint.
- Replies are voiced in English, French, Spanish, Italian, Portuguese and Hindi; the
  computer's own voice reads the other languages.
- Anything that sends, deletes, pays or overwrites a file waits for a spoken yes; Esc or
  "stop" ends a command. [PRIVACY.md](PRIVACY.md) lists what is sent and what stays on
  the computer.

### AI panels

- LaTeX math in replies is drawn as formulas.
- A question you send moves to the top of the panel and stays there while the answer
  fills the space below it.
- **Docs** lists the AI's changes one row per change: a rewrite shows the old and new
  text together, accepted or rejected as one.
- **PDF:** the AI reads, searches and edits text you changed but have not saved yet.
- **Whiteboard:** the AI can put a generated picture on the board.
- A custom endpoint may stay silent for up to an hour before it is given up on (it was
  10 minutes), for slow local models.

### In the editors

- **Markdown:** add your own document themes as CSS files; the theme menu opens the
  folder, and saving a theme updates the open documents at once.
- **Sheets:** the Home tab is laid out like Excel's, and every tab shrinks in Excel's
  order as the window narrows; undoing an auto-fit restores the row's earlier height;
  drawings that reach past the cells are printed; borders on merged cells print
  complete; setting a row height no longer damages the row in the file; formulas that
  name a sheet with accented or other non-English letters follow inserted rows and
  columns.
- **Docs:** a document mixing portrait and landscape pages prints each page at full
  size; dragging in the left margin scrolls across pages; bold, italic and similar
  settings switched off on purpose stay off after a save.
- **Slides:** saved decks open in PowerPoint 2007 and 2010, and leftover entries that
  could make a deck report damage are removed on save.
- **PDF:** the print window can be dragged and always fits inside the application.

### App

- The update card waits until the first-run guide is finished, and opens centred on the
  OxeeOffice window.
- On Windows, installing no longer waits on an application that has stopped responding.
- **Command line and MCP:** read slide comments and sheet notes; dates before 1900 stay
  text when a CSV becomes a workbook; dry runs of cell edits change nothing; malformed
  MCP messages get a proper error.

---

## OxeeOffice 0.14.1121 — 2026-12-17

Windows x64, Linux x64, macOS (Apple silicon)

### AI panels

- Every editor's AI panel shows a run as one working session: its tool steps on a
  timeline with how long the run took, the steps' output a click away, and a
  **Roll back** button in the reply that puts the document back as it was before the
  run's first edit.
- The model chip shows the maker's logo beside each model name.
- **HTML:** the design brief offers short menus (fonts, shadows, density) and colour
  swatches instead of raw CSS values.
- **Ask AI** on Home cites PDFs by page: a citation opens the PDF at that page.

### In the editors

- **Docs:** undo history and selections survive a save; frames move with the mouse as
  in Word; a picture copied from a document pastes as the same picture, and a pasted
  table keeps its formatting; formatting marks show Word's dot on every space; a long
  double-spaced page breaks where Word breaks it; an imported ODT keeps its defaults,
  running header and footer, and continued lists.
- **Sheets:** dates typed with month and weekday names in the app's language are read
  as dates; the long date and currency formats follow your region; text prints over
  the empty cells beside it, and wrapped rows print at their height; a workbook too
  large for one print request exports in parts; ODS and Excel XML files keep their
  column widths, row heights, merges and formats; XLS files with Unicode sheet names
  open correctly; formulas set to recalculate on open do so; Ctrl+wheel zooms while a
  cell is edited; on a Mac, 100% matches Excel for Mac's size.
- **PDF:** text that outgrows its box is kept and grows over the content below.
- **Whiteboard:** connectors keep their bends and ports, loop back, fan out and place
  their labels; line jumps where lines cross, set once for the board as on a Visio page.
- Right-to-left tables: the column resize handle grabs the right column.

### App

- When several documents share one editor process and it uses too much memory or CPU,
  OxeeOffice now offers to close any of them, not only the one in front.
- On Linux, a document that closes because the system's task limit was reached says so
  and names the limit.
- The command line can recalculate every formula of a workbook (`sheet recalc`).

### Oxeegen AI

- Unchanged: the model in the picker everywhere, Oxee Max starting with No reasoning,
  reasoning off for slide pages, photo picks, the layout check, the writers, grammar
  check and synonyms; Brave search and OpenAI `gpt-image-2.5-flare` images.

---

## OxeeOffice 0.14.953 — 2026-12-15

Windows x64, Linux x64, macOS (Apple silicon)

### New: Whiteboard

- A seventh editor, **AI Whiteboard** (`.whiteboard`). Describe a system, a process or a
  team and the AI draws it as objects you can move and restyle: flowcharts, swimlanes,
  org charts, mind maps, layered architecture and sequence diagrams. Ask again and it
  recolors, moves, connects or annotates what is there; the reply lists the changes, and
  nothing moves until you apply them.
- Visio `.vsdx` and `.vsdm` drawings open as editable boards (the Visio file is never
  changed); Mermaid, draw.io and Excalidraw files import. A board exports to PNG, SVG,
  PDF or Visio, or goes straight onto a Docs page or a Slides slide.
- The command line and the MCP server read and change boards too.

### New in the editors

- **Docs and PDF:** **Selection only** AI requests work on the selected text alone and
  leave the rest of the document untouched; in PDF, **Select region for AI** asks about
  a box you drag on the page.
- **Docs:** formatting marks show an arrow on tabs and a degree sign on non-breaking
  spaces; right-clicking selected table cells keeps the selection; a document of very
  large tables opens in Read Mode; exact line spacing holds with larger text and inline
  pictures; PDF export shows its progress over the document and no longer piles up
  memory; tracked deletions in a table of contents inside a content control are kept.
- **PDF:** large files open by reading only what each page needs, and a save appends
  the changed pages instead of rewriting the file; pictures keep their colours in dark
  mode.
- **Sheets:** the formula being built shows in its target cell, as in Excel; merge and
  unmerge behave as in Excel; printing selected pages builds only those pages;
  Backspace and Delete remove one character in Arabic words; `R` and `C` are refused as
  defined names; the selection's Ask AI button can be dismissed; clearing a cell also
  removes the picture placed in it.
- **Slides:** row and column commands while editing a table cell; a duplicated or
  pasted chart gets its own data; chart date categories spell out month and weekday
  names.

### App

- Home: **Star all files in this folder** puts a whole folder in Ask AI's scope at once.
- The Home tab stays at the start of the tab bar, and **Settings → General → Stay on
  Home when opening a document** keeps you there when opening files.
- A document whose editor crashes (for example out of memory) is reported, with Reopen
  or Close Document, instead of leaving a blank tab.
- A ribbon wider than its window gets arrows at its edges.
- Opening a document no longer freezes the app when a project lists a file on an
  unreachable network share.

### Oxeegen AI

- **Oxee Max now starts with No reasoning**: fast, and strong enough for most work.
  Pick Low, Extra High or Max from the chip beside the model whenever a task needs more
  thought; the pick is kept per model. Oxee Pro and Flash still start at Max, and a
  level you already picked is kept.
- The Whiteboard's AI panel uses the model in the picker and its reasoning level, like
  every other editor.
- Slide pages, photo picks, the layout check, the writers, grammar check and synonyms
  still run with reasoning off; Brave search and OpenAI `gpt-image-2.5-flare` images
  are unchanged.

---

## OxeeOffice 0.14.625 — 2026-12-09

Windows x64, Linux x64, **macOS (Apple silicon)**

### New: OxeeOffice for Mac

- A `.dmg` for Macs with Apple silicon (M1 or later), macOS 12 or newer. Open it and
  drag OxeeOffice to Applications. It is not notarized by Apple yet, so macOS asks you
  to allow it once (System Settings → Privacy & Security → Open Anyway), and when a new
  version is out OxeeOffice opens the download page instead of updating itself.

### New in the editors

- **PDF:** edit text as boxes you can pick, move and resize, keeping their font, weight
  and table cells; a print dialog with booklet, poster, several pages per sheet, preview,
  Page Setup and two-sided printing by hand.
- **Docs:** Word's built-in table styles in the Table Design gallery, and Table Design
  laid out like Word's with its Borders group and Border Painter; Zotero Quick Cite, a
  library pane and Refresh on Open; the phonetic guide fills in the reading itself;
  hyphenation, kerning, page bottoms, table widths and mixed-column pages closer to
  Word; a picture replaced under Track Changes accepts as in Word; Focus keeps the
  finished sentence lit and lets the mouse select; the missing-font notice lists only
  fonts that draw text.
- **Sheets:** closer to Excel: a View tab with a Page Layout view and Split, grey
  headers with the selection in bold, a two-pixel selection outline, scrollbars sized by
  the used range, Ready / Enter / Edit in the status bar and sheet tabs in Excel's order;
  the alignment buttons show the selection's alignment; Queries & Connections refreshes
  a web query; a table's saved filters survive a save; an empty cell reads as blank; the
  print dialog offers two-sided printing; large workbooks stay responsive while they load.
- **Slides:** AI decks draw each page while it is being written, and the photos found
  for a deck are looked at before they are used; View Picture on a picture's right-click
  menu; the ribbon shrinks group by group as in PowerPoint; JPEG pictures stay JPEG in
  PDF export; theme shade picks are saved as theme colours.
- **Markdown:** the reader picks its page size, and the PDF prints on it.
- **HTML:** large documents edit, search and preview much faster.

### App

- Every ribbon is a raised card on grey chrome.
- Keyboard: ⌘ is the command key on the Mac and Ctrl elsewhere; tab shortcuts follow
  each platform, and Ctrl+W closes a tab on Windows.
- A window's tabs close with it; dropped Docs files open after the tab they were
  dropped on.

### Oxeegen AI

AI deck pages are still written one at a time on the model in the picker, with
reasoning off and each page seeing the pages before it. The new photo check runs on the
same model, also with reasoning off, since it has to answer in seconds. Grammar check,
synonyms, the reasoning level, Brave search and OpenAI `gpt-image-2.5-flare` images are
unchanged.

---

## OxeeOffice 0.14.96 — 2026-12-03

Windows x64, Linux x64

### New in the editors

- **Docs:** the writing view gets a writing font of your choice, placeholder boxes and
  author colours; documents without heading styles show an inferred outline; gradient
  fills for text effects; Undo and Redo name the step they undo; Print opens on the page
  the cursor is on; the reading position stays put after a save; MathType equation
  numbers and cross-references are kept and converted equations stay editable; captions
  with chapter numbers explain what they need; Compare Documents is faster.
- **Sheets:** numbers typed as text follow your decimal and thousands separators, as in
  Excel; gridlines and double underlines survive a save; every font stays listed.
- **AI decks (Slides):** each page is checked after it is built and corrected once when
  text overflows or overlaps; deck fonts are matched to installed or downloadable fonts
  before pages are measured; a sharper layout check; pictures generated with your own
  image key show up.
- **PDF:** in PDFs OxeeOffice writes, two characters drawn with the same glyph copy
  back as the right character each.

### App

- The list of documents to reopen survives a launch that crashed.
- OxeeOffice starts even when the Documents folder is unavailable.
- Security hardening: two rounds of parser and engine fixes (archives, spreadsheets,
  presentations, PDFs, pictures), and the spreadsheet engine's libraries updated past
  published advisories.

### Oxeegen AI

AI deck pages are still written one at a time on the model in the picker, with
reasoning off and each page seeing the pages before it; the new correction round runs
the same way. Grammar check, synonyms, the reasoning level, Brave search and OpenAI
`gpt-image-2.5-flare` images are unchanged.

---

## OxeeOffice 0.13.886 — 2026-11-24

Windows x64, Linux x64

### New in the editors

- **Docs:** headers and footers edited the way Word shows them (double-click a page
  margin to open one); rulers fixed above the page, with a vertical ruler; the story
  view becomes a writing view with Focus; **grammar check** and right-click
  **synonyms** using your AI model; MathType equations shown as real equations and
  convertible to Word equations; Paste as Picture and Paste Link with a Links dialog;
  collapsible headings, saved themes and style sets, the style area in Draft and Outline
  views; Word's navigation, selection and outline shortcuts; editing permissions in
  protected documents; word count matches Word; Print in the File menu.
- **Sheets:** much faster AutoFilter on large workbooks; GROUPBY and PIVOTBY; charts
  follow formula results; a save keeps the Comments pane and its threads; double
  underlines survive reopening.
- **Slides:** AutoSave keeps speaker notes while you type them.
- **PDF:** comments on text highlights are shown and kept.

### App

- One measurement unit in **Settings ▸ General** (inches, centimetres, millimetres,
  points or picas), followed by every editor.
- Exclude folders from recent files, search and session restore (**Settings ▸
  General**).
- In the Ask panel, type **@** to mention a knowledge-base file.
- The Linux `.deb` now updates itself from **Restart to install**, like the AppImage.
- Security hardening: every file the editors read or open is permission-checked; the
  network MCP server refuses to listen beyond this computer without a token; CSV
  formula cells are neutralized.

### Oxeegen AI

Grammar check and synonyms run on the model in the picker with reasoning off, so they
answer in seconds. Everything else is unchanged: the reasoning level beside the picker,
fast slides and long writing, Brave search, OpenAI `gpt-image-2.5-flare` images.

---

## OxeeOffice 0.13.615 — 2026-11-19

Windows x64, Linux x64

### Reasoning level for Oxee models

- A new chip next to the model in every AI panel's composer sets how much Oxee Max, Pro
  and Flash reason before answering: **No reasoning**, **Low**, **Extra High** or
  **Max** (the default). The same choice is in **Settings ▸ AI Model ▸ Thinking
  effort**, and it is saved for each model. Lower levels answer much faster; Max takes
  the most care on hard requests.
- Steps that carry out a plan (writing slides, checking slide layout, writing long
  documents) keep reasoning off whatever the level. Oxee Instant has no level: it never
  reasons.

### New in the editors

- **Docs:** Word's dialogs behind the menus and ribbon (Paragraph, Font, Borders and
  Shading, Bullets and Numbering, Footnote and Endnote, Index and Tables and more);
  Compare and Combine Documents; templates, Insert ▸ File and Insert ▸ Icons; group and
  align floating objects; Zotero citations; nested tables break across pages like Word;
  **faster typing in long documents**.
- **Sheets:** Excel's regular-expression functions and PERCENTOF; a copied range also
  lands on the Windows clipboard as a picture; older `.xls` files keep their real
  colours; the ribbon fits narrower windows; the cell editor stays on its cell while the
  grid scrolls.
- **PDF:** edit the recognized-text layer in place, with a Recognize Text command;
  right-to-left inserts and line-end hyphens; smoother enlarged page images.
- **OpenDocument:** `.odt` tables, lists, spacing, backgrounds and repeated header rows
  convert more faithfully.

### App

- Hungarian interface; 80% and 90% interface zoom; a redesigned Settings window.
- Network folders and system fonts work better on Linux.
- AI attachments read Word, Excel and PowerPoint files more accurately.
- Security hardening: the AI settings file is readable by your account only, plus
  stricter file channels and imports; Electron 43.8.10.

### Oxeegen AI

Oxee models with the picker in every AI panel, now with a reasoning level beside it;
slide pages, layout checks and long writing with reasoning off; Brave search; OpenAI
`gpt-image-2.5-flare` images.

---

## OxeeOffice 0.13.18 — 2026-11-17

Windows x64, Linux x64

### New in the editors

- **Slides:** export a presentation as an MP4 video (**File ▸ Export as Video (MP4)…**),
  with slide timings, transitions, animations and recorded narration, in 1080p or 720p,
  encoded on your computer; PowerPoint 97-2003 `.ppt` files convert far more faithfully
  (fills, pictures, bullets, masters and layouts); 4- and 9-up handouts.
- **Docs:** a **Story** view that hides the formatting while you write; Save As offers PDF,
  HTML and Markdown next to Word; update the table of contents from its context menu;
  dragging across table cells selects text across them; tracked changes reach inline
  objects; print jobs state the document's paper size.
- **Sheets:** slicers and timelines are kept when you save; break or change the source of
  external links; large CSV imports stream, show their progress and can be stopped;
  workbooks open faster; sorting right after opening keeps formulas intact; CSV and PDF
  export and printing wait for formula results; pictures pasted from Office apps survive
  the save.
- **PDF:** a default zoom setting for newly opened files; the AI can find sensitive
  information to redact; the print dialog offers the printer's own driver options;
  undo and redo for replacing pages, page size, crop and inserting a PDF.

### App

- The documents open when you quit come back at the next launch by default.
- Checking recent files no longer blocks the app at startup; a failed save leaves one
  rescue copy instead of one per attempt.
- Malformed OpenDocument, Hangul and PowerPoint files are handled safely.
- Settings can hide the floating AI chip that appears on a selection.
- [PRIVACY.md](PRIVACY.md) now describes optional search reranking.

### Oxeegen AI

Unchanged: Oxee models with the picker in every AI panel, slide pages generated one at a
time with reasoning off, layout checks and long writing with reasoning off, Brave search,
and OpenAI `gpt-image-2.5-flare` images.

---

## OxeeOffice 0.12.852 — 2026-11-04

Windows x64, Linux x64

### Open older and other formats

- **Word 97-2003 `.doc`/`.dot`**, **Hangul `.hwp`/`.hwpx`** and **PowerPoint 97-2003
  `.ppt`** (text stays editable) open as converted copies; the original file is never
  changed. Older Excel `.xls` workbooks keep their pictures, merges and cell formatting.
  **Settings ▸ General ▸ Ask before converting legacy files** can skip the explanation.
- Password-protected PDFs open.

### New in the editors

- **Docs:** Track Changes follows Word end to end — a Reviewing Pane, Show Markup filters
  and balloons, a colour per author, moves recorded as moves, and reviewable table,
  numbering, section, footnote, header and text-box changes; AI edits are credited to
  your user name; Page Border, Insert Watermark and a pen gallery on the Draw tab; a
  Styles pane; mail merge prints labels and envelopes; double-click selects a word.
- **Sheets:** spell check; What-If data tables; PivotCharts; an external links panel
  that updates linked values; the remaining Show Values As modes; Ctrl+Y repeats the
  last action.
- **Slides:** export slides as JPG; the print dialog chooses the printer, copies and
  two-sided printing.
- **PDF:** edit bookmarks; Bates numbering; an attachments panel; a calibrated measuring
  tool; compare two documents page by page; reduce file size; recognized (OCR) text is
  saved into scanned pages so they stay searchable; annotations carry your user name.
- **Markdown:** block references, a tags sidebar, and mind maps that switch between
  top-down and left-right layouts.

### AI and app

- **More AI providers and models** for people who use their own keys (including Claude
  Sonnet 5.5, Gemini 4 and GPT-6), new image providers (Stability AI, FLUX, Microsoft
  MAI) and SearchApi search; a per-model thinking-effort setting for the providers that
  support one.
- AI file naming for new documents in every app.
- **Updates:** Settings ▸ About ▸ **Install updates silently** downloads a new version
  in the background and installs it when you quit; off by default, so the update prompt
  still asks first.
- **Linux:** `.deb` and `.rpm` installs add OxeeOffice Document, Spreadsheet and
  Presentation to KDE Dolphin's "Create New" menu.

### Oxeegen AI

Unchanged: Oxee models with the picker in every AI panel, slide pages generated one at a
time with reasoning off, layout checks and long writing with reasoning off, Brave search,
and OpenAI `gpt-image-2.5-flare` images.

---

## OxeeOffice 0.12.115 — 2026-10-26

Windows x64, Linux x64

### New in the editors

- **Docs:** a **Mailings** tab merges a local data source into letters, envelopes and
  labels; compare two documents into a tracked-changes redline; bullets, numbering and
  indents inside text boxes and shapes; accepting or rejecting a formatting change no
  longer leaves residue; inline equations no longer pick up the first-line indent.
- **Sheets:** password-protected workbooks open, save and can change their password;
  pictures in notes; standard deviation and variance in PivotTable Summarize By; hide
  cells from the AI; superscript and subscript display properly; many more Excel
  shortcuts (Shift+Home, Ctrl+Shift+*, Ctrl+2/3/4, Ctrl+Shift+Enter, Alt+↓ and others).
- **Slides:** A4/A3 paper sizes, portrait and custom slide sizes; an editing ribbon for
  the slide master; a save interrupted midway leaves the previous file intact.
- **PDF:** add and edit links (Edit ▸ Link); a comments panel listing every note;
  match-case and whole-word search; text and images drawn through reusable page
  elements can now be selected and edited.
- **Markdown:** footnotes, `==highlight==`, word and character counts in the status bar,
  and clicking a link to a missing note creates it.
- **HTML:** the AI can search for and generate images; justify alignment.

### App

- **Settings ▸ General ▸ Reopen documents from last time** brings back the documents that
  were open when you quit.
- **Settings ▸ About ▸ Check for updates automatically** can be turned off; **Help ▸
  Check for Updates** still works.
- Turkish interface; the Home sidebar can be resized by dragging its edge; no white
  flash while a window loads.
- **Linux:** `.deb` and `.rpm` installs now set up the sandbox helper and the AppArmor
  profile that Ubuntu 24.04 and later need to start the app.

### Oxeegen AI

Unchanged: Oxee models with the picker in every AI panel, slide pages generated one at a
time with reasoning off, layout checks and long writing with reasoning off, Brave search,
and OpenAI `gpt-image-2.5-flare` images, now also in the HTML editor.

---

## OxeeOffice 0.12.29 — 2026-10-22

Windows x64, Linux x64

### Ask AI on Home

- **Builds and edits real files:** ask for a document, spreadsheet or deck and Ask AI
  creates it through the bundled command line, with a task card and labelled tool steps;
  attach files to a question.
- **Conversations are kept** across restarts and listed at the top of the panel: start a
  new one, go back to an earlier one, or delete it.
- The model picker chip sits in the Ask AI composer, as in every editor.

### Skills

- **Settings ▸ Skills:** import a document skill from a folder, a zip or a single
  `SKILL.md`, or pick from 40 recommended ones (business plan, meeting minutes, NDA,
  lesson plan, budget planner and more). The composer menu attaches a skill to a request.
  Importing a skill never runs anything.

### New in the editors

- **Docs:** page breaks land where Word puts them on many more documents; Ctrl+click adds
  another selection range; drag a table row's border to set its height and the corner
  handle to resize the table; edit header and footer table cells in place and insert
  pictures there; the AI and the command line can read and set the document's properties
  (title, author, company, custom fields), for example to clear them before sharing.
- **Sheets:** embed a picture in a cell; VLOOKUP over a table or name no longer goes blank
  after a save; CSV export writes the real values; the status bar shows Sum and Average
  again; password-protected workbooks are reported as such; large workbooks open with
  much less memory.
- **Slides:** **Slide Show ▸ Record** narrates the show slide by slide; real 3D models,
  stored as PowerPoint stores them; charts carry their workbook, so PowerPoint's Edit Data
  works; chart labels, data tables and legends match PowerPoint.
- **Markdown:** `[[` note completion, `![[embeds]]`, a backlinks panel and a graph view
  of your notes; a file reloads when another program changes it.
- **PDF:** signing with Windows certificate-store keys works in place, and visible
  signatures verify in Acrobat.
- **App:** the window remembers its position and size; **Settings ▸ General ▸ Sleep
  inactive tabs** frees the memory of tabs you have not looked at for a while (never
  pinned or unsaved ones); one **Settings** entry (Ctrl+,) in every app's menu; on Linux,
  `.deb` and `.rpm` installs keep each file type's own icon.
- **Search:** Keenable is available as a web-search backend.

### Oxeegen AI

Unchanged: Oxee models with the picker in every AI panel, slide pages generated one at a
time with reasoning off, layout checks and long writing with reasoning off, Brave search,
and OpenAI `gpt-image-2.5-flare` images. Ask AI uses the same Oxeegen settings.

---

## OxeeOffice 0.11.829 — 2026-10-15

Windows x64, Linux x64

### Open OpenDocument files

- **`.odt`, `.ods` and `.odp`** (and the `.ott`/`.ots`/`.otp` templates) open in Docs,
  Sheets and Slides as editable Word, Excel and PowerPoint copies. The original file is
  never changed. Text, headings, lists, tables and images carry over in documents;
  values, formulas and dates in spreadsheets. Footnotes, comments, text boxes, cell
  styles, column widths and charts are not fully kept.

### AI

- **Docs:** the AI can draw an interactive mind map of the document, like Markdown's;
  hide a selection from the AI, as in Markdown and HTML.
- **Turn the AI panel off:** Settings ▸ General ▸ **Show the AI sidebar**. When off, the
  editors hide the AI panel and its side button; an AI action in the ribbon or a menu
  still opens the panel, and new documents never open it.

### New in the editors

- **Tabs:** right-click a tab to save, print, rename, duplicate the saved file, split
  side by side, copy the path or file name, show it in its folder, open it with the
  default app, move it, close other tabs or tabs to the right, or reopen a closed tab;
  hover a tab to see the file's path.
- **Docs:** the status bar shows selected/total words while text is selected, like
  Word; saving keeps the font you were typing with; mail-merge templates keep their
  fields when opened.
- **Markdown:** `[[wiki links]]` resolve to your notes and open on click, including
  `[[note|alias]]`, `[[note#heading]]` and block links.
- **Sheets, Slides and PDF:** the compact icon-only ribbon (Ctrl+Alt+K), as in Docs.
- **Windows:** restoring the window from the taskbar keeps the documents' views.

### Oxeegen AI

Unchanged: Oxee models with the picker in every AI panel, reasoning off for slides,
layout checks and long writing, Brave search, and OpenAI `gpt-image-2.5-flare` images.

---

## OxeeOffice 0.11.727 — 2026-10-13

Windows x64, Linux x64

### AI

- **Token usage:** every AI panel, and Ask AI on Home, shows the tokens each reply used
  and a running total for the session.
- **Ask AI:** save an answer as a Markdown or Word document; a start screen explains how
  to build the knowledge base when no file is starred yet.
- **Markdown:** the AI can draw an interactive mind map of the document, with branches
  you can collapse, citations back to the text and PNG export.
- **Custom endpoints:** each one can set its protocol, compatibility switches (omit
  temperature, echo reasoning, `max_completion_tokens`, vision), extra headers, an idle
  timeout, a key read from an environment variable, and declared models.

### New in the editors

- **Docs:** export as Markdown, images included; the print dialog chooses the printer,
  copies, collation and two-sided printing; table-of-contents and bookmark links work in
  PDF exports; damaged column settings no longer squeeze pages into slivers; the compact
  ribbon no longer cuts off its buttons.
- **Markdown:** paper themes — Notion (light and dark), Drake, Blubook, Nord and
  Newsprint; `.txt` and `.json` files fill the window again.
- **Sheets:** a View-tab switch for a right-to-left grid; fonts load for the workbook you
  open instead of all at start.
- **App:** **View ▸ Interface Zoom In / Out** (Ctrl+Alt+= / Ctrl+Alt+-) enlarges the tab
  bar and the Sheets toolbar up to 150%, separately from the document zoom; the other
  editors follow later. Files the AI fetches from the web connect only to the address
  that was checked as safe.

### Oxeegen AI

Unchanged: Oxee models with the picker in every AI panel, reasoning off for slides,
layout checks and long writing, Brave search, and OpenAI `gpt-image-2.5-flare` images.
Streamed replies now ask the server for their token count, which is what the new usage
display shows; no sampling setting is sent.

---

## OxeeOffice 0.11.564 — 2026-10-11

Windows x64, Linux x64

### Ask your starred files

- **Ask AI on Home:** ask a question about your starred files without opening them. The
  AI searches and reads them with your AI settings, and the answer cites the file and
  folder it came from; click a citation to open that file. The conversation is not kept
  after you quit.

### New in the editors

- **PDF:** sign with a certificate from a `.p12`/`.pfx` file or from the system store (the
  Windows certificate store; the NSS store on Linux), and check the signatures in a file.
  Date fields work like Acrobat's: a date typed in another layout is rewritten in the
  field's format, and a calendar button opens a date picker.
- **Sheets:** filters work on workbooks too large to load in full; the AutoFilter button
  looks like Excel's; Ctrl+←/→ moves word by word in the cell editor and formula bar;
  large workbooks finish loading before printing or PDF export.
- **Slides:** Ctrl+drag duplicates shapes; moving, resizing or rotating several shapes is
  one undo step; Escape cancels a resize; a selection drag released outside the slide
  ends cleanly.
- **Docs:** with track changes on, splitting a paragraph with Enter no longer shows a
  deleted copy of it (rejecting that copy could damage the document); a page break
  inside a table cell turns the page; a style template can set separate East Asian and
  Latin fonts.
- **AI:** messages sent while the AI is still replying are queued and run in turn, in
  every editor; hide a Markdown selection from the AI.
- **App:** the user manual opens from **Help ▸ User Guide** or **F1** (no longer from the
  sidebar); OxeeOffice is offered for `.txt` and `.json` files; a torn-off tab dragged to
  the edge of the screen no longer fails to move.

### Oxeegen AI

Unchanged: Oxee models with the picker in every AI panel, reasoning off for slides,
layout checks and long writing, Brave search, and OpenAI `gpt-image-2.5-flare` images.
Ask AI uses the same Oxeegen settings.

---

## OxeeOffice 0.11.505 — 2026-10-09

Windows x64, Linux x64

### User manual

- **An illustrated user manual is built in:** open **User Guide** on Home or press **F1**.
  It covers every editor, the AI panel, the command line and agents, with search and
  pictures of the app. The pages about OxeeOffice's own setup — installing, Oxeegen AI
  models, the Home screen and Settings — are written for OxeeOffice, in English and
  French; other languages read the English version of those four.

### New in the editors

- **PDF:** a Form Design tab to create fillable text, checkbox, radio, drop-down, date
  and signature fields, edit saved fields, and detect fields from blanks, boxes and label
  gaps; inserting a blank page can be undone; right-click between thumbnails to insert
  pages.
- **Docs:** a Multiple Pages view under View › Zoom; first-line indents measured in
  characters that follow the font size; floating tables anchored to the page lay out
  like Word.
- **Sheets:** large workbooks with formatted empty cells can be filtered again.
- **AI:** keep several custom endpoints and switch between them; hide a selection in
  HTML or a span in Slides from the AI.
- **App:** middle-click closes a tab; starred files can be grouped under names, and
  removing several stars at once works; the keyboard shortcuts listed in the menus all
  work.

### Oxeegen AI

Unchanged: Oxee models with the picker in every AI panel, reasoning off for slides,
layout checks and long writing, Brave search, and OpenAI `gpt-image-2.5-flare` images.

---

## OxeeOffice 0.11.411 — 2026-10-08

Windows x64, Linux x64

### Model picker and windows

- **The model picker moved to the message box** at the bottom of every AI panel. It
  shows the Oxee model in use, switches between Oxee Max, Pro, Flash and Instant, and
  ends with **Manage models…**, which opens Settings → AI Model. A change applies in
  every open editor at once. The panel header shows the Oxee mark and "Oxeegen".
- **Detached windows dock back:** drag a tab off the strip to give it its own window,
  then drag that window back onto the strip to make it a tab again, at the place you
  drop it. Every editor detaches, by dragging or from the tab's right-click menu.

### New in the editors

- **Sheets:** a PivotTable Fields pane with report filters and every summary and
  show-as mode; an Excel-style Function Arguments dialog; Paste Special; Print with
  preview; a Table Design tab with Ctrl+T; worksheet protection with Excel-style
  permissions and passwords; threaded comments; Excel-style context menus for cells,
  headers and sheet tabs, with Pick From Drop-down List. Large workbooks load up to a
  million cells, and edits made during a save carry into the reopened file.
- **Docs:** line heights and baselines match Word, including East Asian text; floating
  tables, cell borders, display equations and Symbol/Wingdings bullets render like Word;
  tracked deletions leave the text flow in every markup view; the Arrange group on the
  Shape Format tab; a dark page you choose is remembered.
- **Markdown:** a source view, and your own image host for pasted pictures.
- **Slides:** speaker notes you are drafting survive an AI edit of the deck.
- **App:** a runaway file can no longer exhaust memory while Home indexes your folders;
  switching the update channel discards a stale download; muted text meets accessibility
  contrast guidelines; Russian strings.

### Oxeegen AI

Slides, layout checks and long writing still run with reasoning off, Brave search and
OpenAI `gpt-image-2.5-flare` images are unchanged. Exa and Firecrawl join the search
options for anyone using their own key.

---

## OxeeOffice 0.11.0 — 2026-10-05

Windows x64, Linux x64

### New in the editors

- **Docs:** large documents with many sections open without maxing out the processor,
  and a watchdog offers to close a document that runs away.
- **Sheets:** statistics in the status bar, Excel-style; a new spreadsheet gets its file
  when you first save it instead of in the default folder.
- **Slides:** shapes can be flipped horizontally and vertically; a cancelled deck no
  longer reports its pages as done.
- **Markdown and HTML:** escaped currency signs are no longer read as maths.
- **App:** Vietnamese interface (some new strings still appear in English); the Linux
  `.rpm` installs alongside other apps without file conflicts.
- **AI:** Serply joins the web and image search options for anyone using their own key.
- **Under the hood:** a large batch of engine fixes across the editors.

### Oxeegen AI

Unchanged: Oxee models with the picker in every editor, reasoning off for slides, layout
checks and long writing, Brave search, and OpenAI `gpt-image-2.5-flare` images. Dragging
a tab out of the strip still opens it in its own window, for every editor.

---

## OxeeOffice 0.10.1467 — 2026-09-27

Windows x64, Linux x64

### New in the editors

- **Docs, a big step towards Word:** spelling suggestions and AutoCorrect; Find & Replace
  with wildcards and regular expressions; a Navigation pane; rich header and footer
  editing; ruler handles for indents and margins; the advanced tabs of the Font and
  Paragraph dialogs; list numbering tools; table Design and Layout groups on the ribbon;
  the Simple Markup review view; zoom from 10 to 500%; many layout fixes for Asian text,
  tables, floating pictures and page breaks.
- **Sheets:** Ctrl + drag on the fill handle fills a series from a single number;
  lowercase formula references shift correctly.
- **Slides:** the layout check also flags elements that sit off the slide or are
  stretched; long presentations use less memory.
- **Markdown and HTML:** Word export embeds SVG, WebP, BMP, AVIF and online pictures;
  single-file HTML export keeps stylesheets and fonts.
- **App:** a setting to make OxeeOffice the default app for Office documents; the ribbon
  collapses like Word's; settings are written safely even if the computer stops
  mid-save; accessibility fixes for find panels, comments and colour grids.
- **AI:** an AI edit whose instructions arrive incomplete is retried instead of failing;
  secrets are removed from more places before anything is logged.
- **Command line and agents:** one command registers OxeeOffice's tools with coding
  agents; fill `{{placeholders}}` in Word, PowerPoint and Excel templates; read PDF text
  without opening the app.

### Reliability

- A damaged or hand-edited settings file no longer stops OxeeOffice from starting; it
  falls back to the defaults.

### Oxeegen AI

Unchanged: Oxee models with the picker in every editor, reasoning off for slides, layout
checks and long writing, Brave search, and OpenAI `gpt-image-2.5-flare` images.

---

## OxeeOffice 0.10.1038 — 2026-09-22

Windows x64, Linux x64

### Windows of your own

- **Drag a tab down out of the strip** to give that document its own window. Pull it
  back up and it stays where it was. The tab's right-click menu still offers
  **Open in New Window**.
- **Every editor can be detached** — documents, spreadsheets, presentations, PDFs,
  Markdown and HTML — not just documents and spreadsheets. Running a slideshow from a
  detached window fills the screen from that window and leaves the main one alone.

### New in the editors

- **Search from Home:** names, folders and the full text of your Word, Excel,
  PowerPoint, PDF, Markdown and HTML files, from a local index, Chinese, Japanese and
  Korean included.
- **Slides:** charts much closer to PowerPoint — pie of pie, logarithmic and date axes,
  per-point labels, axis titles, legend order, chart fonts; 3D bevel lighting; Korean
  line breaking; tight text boxes stay draggable; curved arrows fit their box.
- **Docs:** large documents open and type faster; EMF pictures render correctly; the
  cursor lands in the document when it opens; saving a new document into a Home folder
  works on the second save.
- **Sheets:** cross-sheet references imported without quotes are repaired; print titles
  are clamped to a sane range.
- **App:** add any folder to the Home tree as an extra root; custom OpenAI-compatible
  endpoints list their own models; Test connection and Save stay in view in AI settings;
  large remote media downloads stop at the size cap while streaming.
- **Under the hood:** another round of input-validation and bounds fixes across file
  parsing, the internal message channels and AI paths.

### Oxeegen AI

Unchanged: Oxee models with the picker in every editor, reasoning off for slides, layout
checks and long writing, Brave search, and OpenAI `gpt-image-2.5-flare` images. Web
search gains a Parallel option for anyone using their own key instead of Oxeegen's.

---

## OxeeOffice 0.10.915 — 2026-09-22

Windows x64, Linux x64

### New in the editors

- **Slides:** keyboard shortcuts, mouse modifiers, context menus and insert sizes match
  PowerPoint; Edit Points, Section and Summary Zoom, Save as Picture, and media
  animations during the show; PDF export writes sharp vector pages with searchable text.
- **Docs:** long documents open in stages and stay editable while the rest loads, with
  typing and page switching several times faster; separate East Asian and Latin fonts;
  the AI can see the pictures in the document and edit footnotes in place; the outline
  picks up headings numbered by style.
- **Sheets:** statistics in the status bar for streamed workbooks; the Format Cells
  dialog fits long labels.
- **Markdown:** tables, code fences and lists are written back exactly as they were;
  PNG export can span several pages.
- **PDF:** editing text no longer covers the page; areas can be redacted permanently.
- **App:** a tab can be detached into its own window; Ctrl + mouse wheel zooms in steps;
  the Windows Explorer New menu offers Office documents; update prompts appear again in
  the background.
- **Under the hood:** dozens of input-validation and bounds fixes across file parsing,
  the internal message channels and AI streams.

### Oxeegen AI

Unchanged from 0.10.639: Oxee models with the picker in every editor, reasoning off for
slides, layout checks and long writing, Brave search, and OpenAI `gpt-image-2.5-flare`
images.

---

## OxeeOffice 0.10.639 — 2026-09-17

Windows x64, Linux x64

### Updating

- **Installed 0.10.488 apps offer this version** on their own, and **Help → Check for
  Updates** now checks on demand. Settings, keys and history are kept.

### New in the editors

- **MCP over HTTP.** The command line's MCP server can also run as an HTTP server, so
  agents on another machine (a container, a sandbox, a shared box) use the same tools.
  Files travel with the calls: upload one, pass any file as a URL, and written files
  come back as download links. A token protects it. Agents can also read PDF text,
  edit the open document and drive the visible Sheets grid.
- **Docs:** documents full of pictures open lazily, so gigabyte files open in seconds;
  files over 512 MB are refused with a message instead of a crash; long documents open
  and type much faster; many Word-fidelity fixes for tables, anchored pictures and text
  boxes, header and footer spacing, chart labels, Japanese font substitution, italic and
  right-to-left text.
- **Markdown:** saving keeps unchanged blocks byte for byte and writes edited blocks in
  the document's own style; `wavedrom` code blocks render as timing diagrams.
- **Sheets:** smooth scrolling, and faster duplicate and large-range copy in big
  workbooks; context-menu submenus reopen reliably.
- **AI panel:** docks on either side of the editor.
- **App:** the Files pane inside the editors is gone; the Folders panel on Home remains.
- **Bring your own key:** DeepSeek V4.1 Flash, gpt-6-astra and Opper join the provider
  list.
- **PowerPoint files:** chart dates using the 1904 system, slide text in presentation
  order, and more files that parse cleanly.

### Oxeegen AI

Unchanged from 0.10.488: Oxeegen models with the picker in every editor, reasoning off
for slides, layout checks and long writing, Brave search, and OpenAI
`gpt-image-2.5-flare` images.

---

## OxeeOffice 0.10.488 — 2026-09-16

Windows x64, Linux x64

### Automatic updates and Linux

- **Automatic updates.** Installed apps check this repository's releases and offer
  new versions: the Windows installer and the Linux AppImage update in place.
  Previous builds had updates switched off, so 0.10.488 is installed once by hand.
  On Windows it upgrades an existing OxeeOffice install in place, keeping its settings.
- **Linux.** AppImage, deb and rpm, alongside Windows.
- **OxeeOffice throughout.** Window and taskbar titles, dialogs, every UI language,
  the installer and the settings folder (`%APPDATA%\OxeeOffice`,
  `~/.config/OxeeOffice`) all say OxeeOffice.
- **Icons:** the app icon is OxeeOffice's purple one; file-type icons use the
  familiar colors (blue W, green X, red P, the PDF mark, M↓, <>), so documents are
  easy to tell apart.
- Built and published by GitHub Actions from a tag, with each package verified before
  release.

### New in the editors

- **Command line and agent skill.** A bundled command line runs the office engines
  headless, so coding agents (Claude Code, Codex, Cursor, …) can create, convert, read,
  render and edit Office files locally. Settings → Integrations installs the skill.
- **MCP.** Agents can drive the suite over the Model Context Protocol — through the
  command line, or through a server inside the app that edits the open document live.
- **Docs:** Zotero citations, paste options, clickable checkboxes, streamed AI writing,
  export as images, picture watermarks, much faster long CJK documents.
- **Sheets:** print and PDF export draw charts and pictures; AutoSum, Sort & Filter and
  AutoFit on Home; theme colors, pattern and gradient fills; typed CSV import.
- **Slides:** numbering and picture bullets, Insert Table dialog, AI-edited decks open
  in PowerPoint without repair, clickable hyperlinks in exported PDFs.
- **HTML:** Insert menu, resize and drag-to-reorder, export as single-file HTML.
- **PDF:** print range dialog, editable PDF → PPTX, heading-derived outline, 800% zoom.
- **Markdown:** large files open in linear time, spellcheck toggle, resizable outline.
- **App:** faster file opening, a Folders panel on Home, version in Help → About.

### Oxeegen AI

- **Oxeegen is the provider** in Settings → AI Model and AI Media & Search, with
  **US / EU** buttons that fill in the endpoint. Only the API key needs pasting.
  Upgrading from 0.9.431 keeps your key, endpoint and model.
- **Model picker in every editor.** The top of each AI panel (Docs, Sheets, Slides,
  PDF, Markdown, HTML) switches between Oxee Max, Pro, Flash and Instant; the choice
  applies in every open tab.
- **Oxeegen models use their server settings.** OxeeOffice sends no temperature or
  output-token cap, and hides the Max output tokens field for Oxeegen.
- **Faster, consistent decks and documents.** Every AI step uses the model in the picker.
  It plans with reasoning on (the chat, Slides style and outline), then writes each slide,
  checks the layout and writes long Docs, Markdown and HTML content with reasoning off.
  Slides are written one after another, each matching the slides before it. Long chats
  are summarized with Oxee Instant. Every Oxee model can read images.
- **Web and image search on Brave**, behind the Oxeegen search entry.
- **Image generation on OpenAI** `gpt-image-2.5-flare` at medium quality, faster than
  `gpt-image-2` (which it replaces, also in saved settings); image and video analysis on
  any Oxee model (Pro by default).
- **Slide decks are built by Oxeegen** from a prompt, entirely on your machine.
- **No sign-in, account page, credits or cloud tools.** Logins that other applications
  keep on the computer are ignored.
- **No usage analytics**; the first-run slides and Settings no longer mention them.
- **Wider Markdown page**, so tables no longer squeeze into tall, narrow cells.

Not in this release: renaming the `genoffice` command line, MCP server and agent
skill to `oxeeoffice` (planned for 0.10.489), and the tab-bar theme toggle from
earlier builds.

---

## OxeeOffice 0.9.431

Windows x64

### New: the HTML app

A sixth editor joins Documents, Spreadsheets, Slides, PDF and Markdown.

- **AI Design** builds visual pages — landing pages, dashboards, slide-style layouts — from a brief plus style directions.
- **AI Document** writes long-form documents as HTML.
- Both share a live preview where clicking any element restyles it or sends just that part to the AI, plus a layer tree, a present mode, and export to Word.

### Application

- **Global AutoSave.**
- AI panel text size and spellcheck settings; Ask AI now quotes and highlights the selected text.
- Czech added to the interface languages.

### Documents

- **Export as HTML.**
- Edit comments in place; spellcheck fixes.

### Spreadsheets

- Find no longer freezes on large grids.
- External-workbook formulas keep their cached values; Excel-style paste repeat; a range of fidelity fixes.

### Slides

- PDF export works for large decks.
- Better font resolution for EMF/WMF pictures and East Asian themes.

### PDF and Markdown

- **Find and replace**, and **Mermaid diagrams**.
- Highlight geometry now aligns correctly.

### Oxeegen AI

- **Oxeegen is now a first-class provider in the native Settings panes** — AI Model (chat), AI Search and AI Media — instead of separate Oxeegen rows on the Account page. Each capability is configured where the application expects it.
- **Video analysis is new.** Image and video analysis both run on Oxeegen Pro / Flash / Instant; previously only still images were supported.
- **Image generation on OpenAI** `gpt-image-2`, while Oxeegen has no image model.
- **Search on Brave.**
- The new HTML app uses Oxeegen like the other five.

Windows x64 only; there is no Windows on Arm build.

---

## OxeeOffice 0.9.10

Windows x64

### Documents

- Long documents open **much faster**, and large exports no longer stall or produce blank pages.
- **AI edits preserve formatting** — rewritten paragraphs and tables keep their fonts, widths, borders and shading.
- Comment balloons and page borders now appear in print preview and PDF export.
- Word-style **dark page** in dark theme; print, PDF export and clipboard keep the original colors.
- Spellcheck toggle, editing of existing hyperlinks, per-side table borders, and URLs that auto-linkify as you type.
- Embedded DOCX fonts load; floating-table layout overhauled.
- Extensive Word-fidelity work: cross-page tables, row heights across page breaks, per-section margins, headers/footers, anchored pictures, lists, footnotes, drop caps, hidden text, shading, WordArt and VML pictures, doughnut charts, justified spacing, and CJK typed-grid and punctuation compression.

### Spreadsheets

- **Merge workbooks** — append sheets from other files, or attach spreadsheets in the AI chat.
- **CSV support** — export the active sheet as CSV and open CSV files directly.
- Million-cell copies are about **twice as fast** with live formulas; large workbooks scroll and load more smoothly.
- More reliable AI edits: sort, copy and fill operate on raw cell values, and edits that would break formulas or produce oversized files are rejected up front.
- Formula values stay intact across recalculation and save; recalculation waits for streaming to finish.
- Excel-standard navigation keys and shortcuts, with cell shortcuts kept out of the AI chat and dialog fields.
- Zoom persists through save; workbooks with leading-slash ZIP entries open; `$` in headers/footers no longer corrupts page setup; "No fill" saves correctly.
- Fidelity fixes for charts, combo charts, fills, pivot styles, pictures, validation dropdowns, conditional formatting and RTL.

### Slides

- Saves are **serialized**, so concurrent writes can no longer corrupt the file; agent runs survive lifecycle boundaries.
- **Right-to-left support** — paragraph and table direction toggles, mirrored bullets, complex-script shaping.
- Chart fidelity: manual plot layouts, RTL-aware legends, theme-override colors.
- WordArt text warp, PowerPoint-matched font substitution, rotated table cell editing.
- Compressed embedded fonts (MTX) decode; EMF+ pictures and pattern brushes render.
- Scrollable notes pane at a readable height; text fidelity fixes for embedded fonts, gradients, baselines, Symbol bullets, theme colors, CJK/Latin font selection and slide-number fields.

### PDF

- New AI tools for **watermarks, headers/footers, page move/reverse/rotate, metadata, markup removal, sticky notes, form check boxes and text block alignment**.

### AI and limits

- The **output token cap is now a setting** (default 32768, adjustable to 131072) instead of a hard 8192 limit, and truncated replies are flagged and recover rather than coming back empty.
- The system prompt knows the current date.

### Application

- **Collapsible ribbon**, like Office, in every editor.
- AI chat renders tables and code blocks; "New chat" fully clears history and attachments; AI panels are RTL-aware.
- Open documents by **dropping them onto the app window**.
- Per-document-type file icons.

### Oxeegen AI

- The output token cap is now the setting above rather than a fixed 65536 tokens.
  Raise it in Settings if you need more than the 32768-token default.
- Everything else — Oxeegen endpoint and model list, no sign-in, image generation,
  vision, Brave search, native deck building and in-app updates switched off — carries
  forward unchanged. All AI runs through Oxeegen.

Windows x64 only; there is no Windows on Arm build.

---

## OxeeOffice 0.8.21

Windows x64

First widely distributed OxeeOffice build:

- Chat on Oxeegen `/v1/chat/completions`, with a per-user region endpoint (EU/US).
- Model dropdown populated live from Oxeegen `/v1/models`, filtered to chat-capable models.
- No sign-in or accounts — one shared organization key.
- Responses of up to 65536 tokens, so long answers are not truncated.
- Image generation and vision on the Oxeegen configuration; web search on Brave Search.
- Native slide-deck building, with agent runs of up to 120 turns.
- Application and per-file-type icons; links to oxeegen.com.
- Updates are installed from the Releases page rather than from inside the app.
