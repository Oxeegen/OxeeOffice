# AI models and settings

## Providers and models

Models and keys are configured in Settings (the **Settings** button at the bottom left of Home):

![The Settings window](img/settings-general.png)

- **Oxeegen** is the default provider. In **Settings ▸ AI Model**, pick your region with **US** or **EU** (each region has its own keys), paste your Oxeegen API key, and the endpoint is filled in for you. The models are **Oxee Max** (default), **Pro**, **Flash** and **Instant**.
- **Switch model at any time** from the model chip at the bottom of any AI panel; the choice applies in every open editor. **Manage models…** at the end of its list opens this page of Settings.
- Oxee models run with their own server settings: OxeeOffice sends no temperature or output limit. Steps that carry out a plan — writing slides, checking slide layout, writing long documents — ask the model to answer without its reasoning pass, so they take seconds.
- **Reasoning level**: Oxee Max, Pro and Flash offer **No reasoning**, **Low**, **Extra High** and **Max**. Oxee Max starts at **No reasoning** (fast, and strong enough for most work), Pro and Flash at **Max**. Pick it from the chip next to the model in any AI panel's composer, or under Settings ▸ AI Model; the choice is saved for each model. Lower levels answer faster; Max takes the most care on hard requests. The steps that carry out a plan keep reasoning off whatever the level, and Oxee Instant has no level because it never reasons.
- **Custom endpoints (BYOK)**: Settings ▸ AI takes a base URL and API key per protocol — OpenAI-compatible, Anthropic, Gemini, DeepSeek, DashScope (qwen) and more. Keys are stored in the app's settings file on this machine and sent only in request headers. Atlas Cloud is among the built-in protocols. A custom endpoint can also set its protocol, compatibility switches (omit temperature, echo reasoning, `max_completion_tokens`, vision), extra headers, an idle timeout, a key read from an environment variable, and a list of model declarations.
- A different provider can be picked per capability under **Settings ▸ AI Media & Search**: web and image search run on **Brave** (paste a Brave API key into the Oxeegen search entry), image generation and editing on **Oxee-image**, and image and video analysis on Oxee models. Leave the Oxeegen key blank there to use the one from **AI Model**. Oxee-image does not make transparent backgrounds; for a cut-out logo or icon, pick an OpenAI image model. **Gen Search (local)** points web search at a Gen Search index you host; while it is selected, no query goes to an internet search service.
- The eye button next to an API key shows what is stored.
- **Connection test**: verify endpoint reachability and model visibility before saving.
- Base URLs may carry a path and query string (gateway-style); endpoint paths are appended correctly.

## CLI integration (Codex-class)

- Settings accept a local CLI program path (non-ASCII home directories and a ~ prefix work; ~ is expanded automatically); Detect models probes the CLI's available models.
- Validation checks existence only — no charset restrictions.

## Voice control

- Off by default. Turn it on under **Settings ▸ Voice**. A microphone button appears on the tab bar, and **Ctrl+Shift+Space** (⌘+Shift+Space on a Mac) brings the voice window forward from any application; the shortcut can be changed.
- Speak or type a command: “make the title bold”, “next page”, “make a three-slide deck from this”, “undo that”. Plain ones such as “next page”, “go to page 5”, “undo” or “go home” run at once, without the model, when OxeeOffice is the window in front. Drop files on the window to send them along with the next command.
- **Speech recognition** and **Spoken replies** run on Oxeegen (`voxee-stt` and `voxee-tts-mini`) with the key from AI Model. Commands run on the **main model**, the one chosen under AI Model, at its reasoning level. Under **Voice control models**, each can use another OpenAI-compatible endpoint, and **Test** checks all three.
- Replies are voiced in English, French, Spanish, Italian, Portuguese and Hindi. The computer’s own voice reads the other languages. A typed command gets a typed answer.
- On Windows and macOS it can also open, read and operate other applications; macOS asks for Accessibility and Screen Recording first. Anything that sends, deletes, pays or overwrites a file waits for your yes, spoken or clicked on the card that asks; without an answer within a minute, nothing is done. **Esc**, the Stop button or saying “stop” ends a command.
- **Keep in mind** holds lines followed in every command: what to call you, the language to answer in, the applications you prefer.

## Narrated video and short film (Slides)

- On the **Video** tab of Slides, **Create Narrated Video** asks a few questions, writes a script for each slide from its text and speaker notes, and voices it sentence by sentence. The **Script Pane** shows every sentence: change one, link it to an object on the slide, or have the AI rewrite the slide, and only the sentences that changed are voiced again. **Export Video** makes the video, with subtitles and a pointer if you want them.
- **Generate short film** recomposes the whole deck into 20 to 40 seconds of motion with a voice and a soundtrack. The lines can be edited afterwards.
- The script is written by the model in the picker, at its reasoning level. The voices are Oxeegen’s (`voxee-tts-mini`), with the key from AI Model: English, French, Spanish, Italian, Portuguese and Hindi. A script in another language can be written but not voiced. Sentences are voiced one after the other, so a long deck takes a few minutes.
- A short film also makes pictures, with the provider set for image generation.

## When changes apply

- Model and endpoint changes apply immediately; an in-flight conversation keeps the old configuration until its next turn.
