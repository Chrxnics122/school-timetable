# School Timetable

A timetable and calendar app for university students aged 18 or over. Type in your lessons or read them from a photo, then send them to your calendar.

## Get the app

| Platform | Link |
|---|---|
| Web (any device) | **[Open School Timetable](https://chrxnics122.github.io/school-timetable/)** |
| Mac on macOS 13 or later (Apple Silicon and Intel) | **[Download for Mac](https://github.com/Chrxnics122/school-timetable/releases/download/desktop/School-Timetable-Mac.dmg)** |
| Mac on macOS 10.15 to 12 | **[Download for older Mac](https://github.com/Chrxnics122/school-timetable/releases/download/desktop/School-Timetable-Mac-Older.dmg)** |
| Windows | **[Download for Windows](https://github.com/Chrxnics122/school-timetable/releases/download/desktop/School-Timetable-Windows.exe)** |
| iPhone and iPad | Open the web app in Safari, tap **Share**, then **Add to Home Screen** |
| Android | Open the web app, then choose **Install app** or **Add to Home screen** in the browser menu |

The older Mac version uses an engine that no longer gets security updates. Use the main Mac download, or the web app, if your computer supports it.

### First time opening the desktop app

The downloads aren't signed with a paid developer certificate, so your computer will warn you.

- **Mac:** drag the app into Applications. If macOS says it "can't be opened because Apple cannot check it for malicious software", open **Terminal** (press Command + Space, type "Terminal") and run this once:

  ```
  xattr -cr "/Applications/School Timetable.app"
  ```

  Then open the app as normal. This only removes the "downloaded from the internet" flag from this one app. You can also try **System Settings → Privacy & Security → Open Anyway**.
- **Windows:** choose **More info → Run anyway**.

## More links

| What | Link |
|---|---|
| All downloads and release page | [Desktop releases](https://github.com/Chrxnics122/school-timetable/releases/tag/desktop) |
| Source code | [Chrxnics122/school-timetable](https://github.com/Chrxnics122/school-timetable) |
| Report a problem | [Open an issue](https://github.com/Chrxnics122/school-timetable/issues) |
| Get a Claude API key | [console.anthropic.com](https://console.anthropic.com) |
| Get a Gemini API key | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| Gemini terms | [ai.google.dev/gemini-api/terms](https://ai.google.dev/gemini-api/terms) |

## Features

- Weekly timetable grid with week A and B
- Tap a box to add or edit a lesson
- Your own colours, days and title
- Read a timetable or term dates calendar from a photo, including iPhone HEIC photos
- "Now and next" lesson
- Holidays, period times and homework
- Export to Google, Apple or Outlook calendar (`.ics` file)
- Backup and restore
- Dark mode and accessibility settings

## How to use it

1. Sign up with your first name. This is a profile on your device, not an online account.
2. Add lessons by tapping the timetable, or read a photo.
3. Add your term dates and holidays.
4. Download the calendar file and import it into your calendar.

## Reading photos

Photo reading needs your own API key, added in **Settings**:

- [Claude](https://console.anthropic.com): paid, 18 or over.
- [Google Gemini](https://aistudio.google.com/apikey): 18 or over. See [Google's terms](https://ai.google.dev/gemini-api/terms), which require paid service for apps offered in the UK or Europe.

AI can make mistakes, so check the results. Never put an API key in this repository.

## Your data

Lessons, homework and settings are saved on your device. Each browser and the desktop app keep separate copies, so use **Backup and restore** to move them. When you read a photo, it is sent to the AI service you chose.

## For developers

| Path | What it is |
|---|---|
| `index.html` | The whole web app |
| `sw.js`, `manifest.json`, `icons/` | Offline use and installing |
| `vendor/` | [heic-to](https://github.com/hoppergee/heic-to) for iPhone photos (LGPL-3.0, see `vendor/heic-to.LICENSE`) |
| `desktop/` | Electron desktop app, built by GitHub Actions |
| `worker/` | Optional Cloudflare server for one free photo read per user |

### Optional shared reader

The server in `worker/` keeps a Gemini key secret and limits free reads. It is **switched off** by default.

1. In Cloudflare, import this repository as a Worker named `timetable-reader`, with root directory `worker`.
2. Add a secret called `GEMINI_API_KEY`.
3. Set `SHARED_URL` in `index.html` to the Worker's address.

The per-user limit is based on an ID stored on the device, so it can be reset. `DAILY_LIMIT` in `worker/wrangler.toml` caps total reads each day.
