# Start-Chey-Bey

The Job Replies app as a plain website: no server, nothing to pay for. Like PayloadFormatter, it is
only files, so GitHub Pages can host it. Your data stays with you:

| What | Where it is kept |
|---|---|
| Jobs, replies, notes, submissions, settings | A database inside your browser, one for each Gmail account. Only what changed is saved, about a second after you change it. |
| The backup | An empty folder you pick once. The app fills it and keeps it up to date, every few minutes and when you leave the tab. |
| Resumes | Your own folder. They are read in the tab, never uploaded. The app only remembers names, skills and fingerprints. |
| Gmail sign-in | In the open tab's memory, for about an hour. Never written down, never saved with the jobs. |
| On GitHub | Only the app's code. |

Use **Chrome or Edge** on a computer. Firefox and Safari can't let a page write to a folder, so there you have no backup
folder and use **Save a copy**. Safari may clear the data of a site you haven't opened for 7 days, so don't rely on it. Gmail is checked only while the tab is open. Use Word (.docx) or searchable PDF resumes up to 18 MiB. PDFs are limited to 40 pages and 500,000 extracted characters. Scans need OCR first. PDF previews show the text used for matching. Gmail receives the original file.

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

## Copying someone on a reply

Under **Settings → Default Cc**, enter optional comma-separated addresses for email jobs. Defaults apply to pending jobs when you open them. For a Chat job, **Shared by** can contain an email or a name with an address such as `Ravi <ravi@example.com>`. Extension 2.2 checks the selected message and then hovers over its sender for a matching profile card with one readable email address. Hidden or cross-origin profile details may be unavailable. For name-only messages, save a line such as Ravi = ravi@example.com in **Settings → Chat contacts**. Chat jobs never use the email job default.

Use **+ CC** beside an address in the job description or enter multiple addresses separated by commas. Edit or clear **Cc** before approving a job. The **To** address stays separate. Test mode always omits Cc. Outside test mode the address appears in Gmail drafts and sent messages, in the application history and in the Excel export. The app omits a Cc that duplicates To.

## Where the jobs are kept, and the backup

- **The browser's database** (`js/store.js`) holds each job by itself, with its long texts apart. Saving one job writes one job, however many there are.
  Only the waiting jobs keep their long texts in memory; the texts of sent and skipped jobs are read when they're shown.
- **The backup folder** (`js/backup.js`) holds plain JSON files by kind: `notes`, `templates`, `vendors`… and numbered files of 400 jobs (`sent-1`, `sent-2`…,
  about 5 MB each). A new version of a file is written next to the old one, then `index.json` moves over, then the old one goes. So the
  folder always holds one complete backup, also when the tab closes halfway.
- **Without a backup folder** the app works, and reminds you each time it opens. Clearing the browser's data then deletes the jobs.
- **On another computer**, or after the browser's data was cleared: **Open a backup folder** on the start screen.
- **If something else changed the folder**, such as another computer, the app asks which jobs to keep. It never writes over them by itself.
- **A jobs file from before December 2026** is copied in the first time you open it, and every job is read back and compared. The old file isn't changed.
- **Save encrypted copy** in Settings protects a single JSON download with a password of at least 12 characters. Keep the password separately. There is no password reset. Restore through **Open a saved jobs file** and enter the password. The browser database, automatic folder backups, plain JSON copies and Excel exports remain unencrypted.
- **Lock this tab** in Settings clears the remembered passcode, drops the in-memory Gmail session and reloads the app. Save settings edits before locking.
- If a resume or delivery setting changes after you open a job, reload and review it again. Missing manual attachments require an explicit selection.

## How it's kept safe

- **Only the app's own scripts run.** `build.py` moves the code out of every button, and `sw.js` gives each page a one-time password for its
  scripts. Text from an email that looks like code is shown as text, and even if it weren't, the browser would refuse to run it.
- **Only the app's own pages can change anything.** `sw.js` turns away a form that another website sends, and no other website can show the app in a frame.
- **Test mode is on** for new jobs, for a jobs file or backup folder you pick by hand, and whenever the data doesn't clearly say it's off. A backup folder can't turn it off.
- **A jobs file is checked when it's opened** (`readDb` in `js/pipeline.js`), and very long emails are cut before they're read.
- **A backup folder is checked the same way** (`read` in `js/backup.js`). Each file must match its fingerprint in `index.json`, and only file names the app writes are
  ever opened. The fingerprints show damage, not who wrote it: someone who can edit the folder can make them right again. So the values are checked too.
- Google's sign-in script can't be pinned to one version (Google changes it and gives no fingerprint), so it's only allowed from Google's own address.
- Every site under the same `https://<owner>.github.io` address counts as one website to the browser. Put only sites you trust there:
  any of them could read the jobs kept in this browser. An address of your own (a custom domain) is the way to rule that out.

## Several Gmail accounts

Each Gmail account has its own database and its own backup folder, so two accounts' jobs, replies, notes and settings never mix.

- **The first sign-in locks the jobs to that account** (`claim` in `js/pipeline.js`). Locked jobs never move to another account. A start that already
  has jobs or notes but no account asks first.
- **Signing in with another account changes nothing.** Its key is dropped, and you choose: open or start that account's own jobs, sign in
  as the right account, or stay signed out.
- **Every Gmail request checks the account** just before it goes out, and everything read is checked again before it is used (`Gmail.check` in `js/gmail.js`).
- **Going to another account loads the page again**, so a check or a save still running can't reach it. The Google key isn't kept, so you sign in once more.
- **The start screen lists the accounts you used**, each with its own resumes folder. The list stays in this browser.
- If a backup folder turns out to hold another account's jobs, the app leaves it alone and says so.

Two accounts that were mixed in one file before December 2026 can't be told apart by the app: jobs didn't record the account they came from.

## The Chrome extension

`extension/` adds the job you selected in Google Chat to the open jobs. People download it from `extension.html` and load it themselves; it isn't in
the Chrome Web Store. It calls `JR.fromChat` in `js/main.js` inside the open tab, so the page listens for no messages and `sw.js` still turns other
websites away. A job that comes while no jobs are open waits in the browser's memory until one is.

The app links to the setup steps from the start screen, **Add from chat** and Settings. A card on the job pages also offers them, until the shortcut is used once
or the card is closed (remembered in that browser).

After changing it, raise `version` in `extension/manifest.json` and make the download again:

```bash
make package
```

```bash
node tests/extension_test.mjs
```

## The passcode

Both pages (`index.html`, also as `?demo`, and `extension.html`) ask for a passcode before anything else runs or shows. A browser that had it right
once isn't asked again. `js/lock.js` holds only its SHA-256 hash. To change it, put a new hash in `HASH` there; every browser is then asked again:

```bash
read -rs "p?New passcode: " && printf %s "$p" | shasum -a 256
```

It keeps casual visitors out and is **not strong security**: the check runs in the visitor's browser, and the site's files can still be opened by their
address. A short passcode can also be worked out from its hash, so don't use one you use elsewhere.

## How it works

```
index.html + js/main.js   the tab that stays open: the jobs, resumes folder, Gmail sign-in, checking every minute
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
| `js/lock.js` | the passcode screen |
| `js/start.js` | opens the app after checking for newer files, so an update shows at the next visit. A new file in `js/` goes on its list. |
| `js/store.js`, `js/backup.js` | the browser's database; the backup folder |
| `js/folder.js`, `js/docx.js` | the resumes folder; reading Word files and writing the Excel download |
| `js/demo.js` | the made-up Gmail and resumes for `?demo` |
| `js/gen/data.js` | the rules: skills, labels, word patterns, reply templates. Edit them there. |
| `templates/` | the app's pages. `tools/build.py` turns them into `js/gen/templates.js`, which you don't edit. |

## Local development

Use Python 3.10+, Node 24+ and Make. From the repository root run

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
make serve
```

Visit http://127.0.0.1:8000/?demo for sample jobs. Run `make check` for artifact verification and portable tests. GitHub Actions runs these on pushes and pull requests. Run `make test` on macOS with Chrome for the full suite, including PDF files, encrypted copies, simulated Gmail, account switching with and without folders, and the extension.

PDF text extraction loads Mozilla PDF.js 6.5.438 from `vendor/` on demand. The two minified modules and Apache license come from the `pdfjs-dist` npm distribution. To update, copy the matching main module, worker and license into a new versioned directory, change both paths in `js/pdf.js`, and run the browser tests.

## After changing something

The pages are the templates in `templates/`. After changing one, build again:

```bash
.venv/bin/python tools/build.py
```

Then run the checks. They need Node, and the last five need Chrome on a Mac (add `nofiles` to the accounts one for browsers without backup folders).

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

```bash
node tests/storage_test.mjs
```

```bash
node tests/pages_test.mjs
```

```bash
node tests/update_test.mjs
```

```bash
node tests/lock_test.mjs
```

`security_test.mjs` repeats the attacks from the December 2026 security check, and `accounts_test.mjs` changes Gmail accounts in real
Chrome with a pretend Google. `storage_test.mjs` makes every kind of change and reads it back, and opens damaged, tampered and half-written
backups. `pages_test.mjs` checks the long lists, and `update_test.mjs` that an update shows at the next visit.
`lock_test.mjs` checks that nothing opens without the passcode; with `PASSCODE=…` in front it also types the right one.

The site is at <https://payloadprojects.github.io/Start-Chey-Bey/>. A push to `main` publishes it. This repository is public: never put a
jobs file, resume or password in it.
