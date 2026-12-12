# Start-Chey-Bey

The Job Replies app as a plain website: no server, no database, nothing to pay for. Like PayloadFormatter, it is
only files, so GitHub Pages can host it. Your data stays with you:

| What | Where it is kept |
|---|---|
| Jobs, replies, notes, submissions, settings | One file on your computer (`job-replies.json`). It saves itself after every change. |
| Resumes | Your own folder. They are read in the tab, never uploaded. The jobs file only remembers names, skills and fingerprints. |
| Gmail sign-in | In the open tab's memory, for about an hour. Never written down, never in the jobs file. |
| On GitHub | Only the app's code. |

Use **Chrome or Edge** on a computer. Firefox and Safari can't let a page save to a file, so there the jobs stay inside the
browser and you use **Save a copy**. Gmail is checked only while the tab is open. Word resumes (.docx) only for now, not PDF.

## Try it

```bash
python3 -m http.server 8123 --directory .
```

Then open <http://localhost:8123/?demo> for made-up jobs, or <http://localhost:8123> for the real thing.

## Connect Gmail (once, free)

Google needs to know which website is asking. Do this in <https://console.cloud.google.com> with your own Google account:

1. Make a project, e.g. "Start-Chey-Bey". Skip any offer of a billing account: it isn't needed.
2. Open **APIs & Services > Library**, find **Gmail API**, click **Enable**.
3. Open **Google Auth Platform** (the OAuth consent screen), click **Get started**: app name "Start-Chey-Bey", your email, **External**.
4. Under **Audience > Test users**, add the Gmail address you read job emails with.
5. Under **Clients**, click **Create client**, type **Web application**. Under **Authorized JavaScript origins** add
   `http://localhost:8123` and your site's address, e.g. `https://payloadprojects.github.io` (no path and no `/` at the end).
   Leave redirect URIs empty.
6. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`) into `config.js`. There is also a "client secret":
   this app never uses it, so don't put it anywhere.

When you sign in, Google says the app isn't verified. It's your own app, so choose **Continue**, and tick **both** boxes
(read emails, manage drafts and send emails).

The first check of a full month reads the likely job emails first, which should take a few minutes. The rest are then checked
in case one was missed. That part can take 10 minutes or more, because Google limits how fast a person's mail can be read.
Jobs appear as they're found, and later checks take seconds.

Limits while the app is "Testing": only people you list as test users can sign in, 100 at most, and Google asks for consent
again every 7 days. Opening it to everyone means Google's verification, and for reading Gmail that includes a security review.

## How it's kept safe

- **Only the app's own scripts run.** `build.py` moves the code out of every button, and `sw.js` gives each page a one-time password for its
  scripts. Text from an email that looks like code is shown as text, and even if it weren't, the browser would refuse to run it.
- **Only the app's own pages can change anything.** `sw.js` turns away a form that another website sends, and no other website can show the app in a frame.
- **Test mode is on** in a new file, in a jobs file you pick by hand, and whenever the file doesn't clearly say it's off.
- **A jobs file is checked when it's opened** (`readDb` in `js/pipeline.js`), and very long emails are cut before they're read.
- Google's sign-in script can't be pinned to one version (Google changes it and gives no fingerprint), so it's only allowed from Google's own address.
- Every site under the same `https://<owner>.github.io` address counts as one website to the browser. Put only sites you trust there.

## Several Gmail accounts

Each Gmail account has its own jobs file, so two accounts' jobs, replies, notes and settings never mix.

- **The first sign-in locks the file to that account** (`claim` in `js/pipeline.js`). A locked file never moves to another account. A file that already
  has jobs or notes but no account asks first.
- **Signing in with another account changes nothing.** Its key is dropped, and you choose: open or start that account's own file, sign in
  as the right account, or stay signed out.
- **Every Gmail request checks the account** just before it goes out, and everything read is checked again before it is used (`Gmail.check` in `js/gmail.js`).
- **Going to another file loads the page again**, so a check or a save still running can't reach it. The Google key isn't kept, so you sign in once more.
- **The start screen lists the files you used**, each with its account and its own resumes folder. The list stays in this browser.
- If a file on disk turns out to hold another account's jobs, the app stops saving instead of writing over it.

Two accounts that were mixed in one file before December 2026 can't be told apart by the app: jobs didn't record the account they came from.

## The Chrome extension

`extension/` adds the job you selected in Google Chat to the open jobs file. People download it from `extension.html` and load it themselves; it isn't in
the Chrome Web Store. It calls `JR.fromChat` in `js/main.js` inside the open tab, so the page listens for no messages and `sw.js` still turns other
websites away. A job that comes while no jobs file is open waits in the browser's memory until one is.

After changing it, raise `version` in `extension/manifest.json` and make the download again:

```bash
(cd extension && zip -X -q ../start-chey-bey-extension.zip manifest.json background.js site.js)
```

```bash
node tests/extension_test.mjs
```

## How it works

```
index.html + js/main.js   the tab that stays open: jobs file, resumes folder, Gmail sign-in, checking every minute
        |  shows
   the app's pages        drawn from templates/, in a frame
        |  every click and form ("/item/…/approve")
      sw.js               catches the request before it leaves the browser and hands it to the open tab
        |
   js/routes.js           answers it
        |
   js/pipeline.js         what happens to a job
```

| File | What it does |
|---|---|
| `js/extract.js`, `js/techstack.js`, `js/matching.js` | reads an email, finds its skills, picks the resume that fits |
| `js/reply.js`, `js/vendors.js` | writes the reply; groups recruiters by company |
| `js/gmail.js` | sign-in, reading, drafts and sending, through Google's Gmail API |
| `js/store.js`, `js/folder.js`, `js/docx.js` | the jobs files; the resumes folder; reading Word files and writing the Excel download |
| `js/demo.js` | the made-up Gmail and resumes for `?demo` |
| `js/gen/data.js` | the rules: skills, labels, word patterns, reply templates. Edit them there. |
| `templates/` | the app's pages. `tools/build.py` turns them into `js/gen/templates.js`, which you don't edit. |

## After changing something

The pages are the templates in `templates/`. After changing one, build again:

```bash
.venv/bin/python tools/build.py
```

Then run the checks. They need Node, and the last one needs Chrome on a Mac (add `nofiles` for browsers that can't save to a file).

```bash
python3 tests/mail_test.py
```

```bash
node tests/security_test.mjs
```

```bash
node tests/speed_test.mjs
```

```bash
node tests/accounts_test.mjs
```

`security_test.mjs` repeats the attacks from the December 2026 security check, and `accounts_test.mjs` changes Gmail accounts in real
Chrome with a pretend Google.

The site is at <https://payloadprojects.github.io/Start-Chey-Bey/>. A push to `main` publishes it. This repository is public: never put a
jobs file, resume or password in it.
