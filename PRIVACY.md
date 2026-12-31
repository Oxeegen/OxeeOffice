# OxeeOffice Privacy

Last updated: December 31, 2026. Applies to OxeeOffice 0.10.488 and later, the
first releases built from this repository.

OxeeOffice opens, edits, saves and converts documents on your computer. Document
editing does not upload files anywhere.

## No usage analytics

OxeeOffice sends no usage analytics. The code base contains an analytics reporter
that only runs when a build is given analytics credentials; OxeeOffice builds never
are, and the release workflow refuses to publish a package that carries them
(`brand/scripts/verify-package.mjs`).

## What leaves your computer

The application makes these requests, for the reasons given:

| Destination | When | What is sent |
| --- | --- | --- |
| The AI provider you configured (Oxeegen by default) | When you use an AI feature | Your prompt and the document content the AI needs to answer it |
| Brave Search (`api.search.brave.com`), for the Oxeegen search entry — or the other search provider you configured, or DuckDuckGo if no search key is set | When the AI searches the web | The search query |
| The media provider you configured | When the AI generates or analyzes an image or video | The image or video and the instructions |
| The website hosting an image | When the AI inserts an image it found | A download request for that image |
| `github.com` / `api.github.com` | On launch and periodically, to check for updates; when the About page is open, for the repository's star count | Standard HTTPS request metadata; no document or account data |

Documents and HTML pages you open can also reference remote content, such as
linked images or web fonts, which is loaded when they are displayed.

There is no OxeeOffice account. Sign-in, cloud tools and cloud projects are
disabled, and logins or keys that other applications keep on the computer are
ignored.

As with any HTTPS request, each recipient sees your public IP address and
connection metadata.

Your API keys are stored locally in the application's settings folder
(`%APPDATA%\OxeeOffice` on Windows, `~/.config/OxeeOffice` on Linux) and are sent
only to the provider they belong to.

## Search reranking (off by default)

File search runs on this computer: the index is built from your local files, is
queried locally and is never uploaded. If you turn on **Jev search reranking** in
Settings → AI Media & Search, a search with two or more hits whose judgement is
not already cached also sends one request to the decision-model endpoint you
selected. That request contains the query text and up to 20 excerpts (at most
1,200 characters each), each with its file name and the name of its parent
folder.

Excerpts are document content, so they leave the computer whenever reranking is
on. The request is capped at 24 KB and the reply at 1 MB; judgements are cached in
memory for 30 minutes. If the endpoint fails or times out, the local ranking is
used unchanged. A local endpoint (Kev, Rizzo Flow, or a custom URL on this
machine) keeps the request on the computer; a custom URL pointing at a server you
host sends the excerpts to that server. Turning reranking off stops these
requests.

## Voice control (off by default)

Voice control is off until you turn it on under **Settings → Voice**. While its
window is listening, it sends data to the services it runs on: Oxeegen, with the key
and region set under **AI Model**, or the speech and model endpoints you fill in under
**Voice control models**.

- **Microphone audio** goes to the speech recognition service, one command at a time,
  once you stop speaking. Telling speech from other sound is done on this computer, and
  OxeeOffice keeps no recording.
- **Each command** goes to the model as text, with what the command needs to be carried
  out: the open document's content, any file or screenshot you put with the command,
  and, when the command involves another application or the screen, the text and
  controls of that application's window and pictures of the screen. The clipboard's
  text is sent only when a command reads it.
- **Each spoken reply** is sent as text to the speech service that voices it. Replies in
  a language Oxeegen has no voice for are read by the computer's own voice.

Voice control acts on this computer with the permissions you grant it (Accessibility
and Screen Recording on macOS). What it reads off a web page, a document or another
application's window is content it works from, and such content can try to steer it.
Actions that send, delete, pay or overwrite a file wait for your yes, spoken or clicked
on the card that asks; with no answer within a minute, nothing is done. Esc, the top-left
screen corner, the Stop button or saying stop ends a command. A command acts on the window
in front, so check which one that is, and watch what it does in applications that hold
anything you would not want sent or changed.

A log of commands stays on this computer, in `voice-log.jsonl` in the application's
settings folder: what was heard, what was replied and the steps taken, with the titles of
the windows they reached. Clipboard contents are left out, and of text typed into a field
only its length is kept. The log is kept to about 2 MB, is never uploaded, and can be
deleted at any time.

## Narrated video and short film (Slides)

Nothing is sent until you open the dialog for either video.

- **The deck's text** (what the slides, tables and charts say and, for a narrated
  video, the speaker notes) goes to the model set in the AI panel: once when the dialog
  opens, so the model can ask its questions, and again, with your answers and anything
  you typed there, when the script is written. The pictures of the deck are not sent to it.
- **Each sentence of the script** goes to Oxeegen's speech service to be spoken, with the
  key and region set under **AI Model**.
- **A short film** also sends the descriptions of the pictures it asks for, and a picture
  from the deck as a reference, to the image provider you set under **AI Media & Search**.

The video itself is put together on this computer. Background music is made on this
computer and nothing is downloaded for it. The script and the narration are saved in the
`.pptx`, so whoever receives the file receives them too.

## What is never sent

- documents, file names or file paths, except the content you ask the AI to work on
  and what is described above for search reranking, voice control and videos
- usage statistics or telemetry
- account identity or email addresses

## The command line and MCP server

The bundled command line and MCP server run locally. Only the `search`, `image`
and `media` tools make network requests, to the provider configured in
OxeeOffice. `GENOFFICE_ALLOWED_ROOTS` restricts every tool to the folders you
list.

## Questions

Open an issue at <https://github.com/Oxeegen/OxeeOffice/issues>.
