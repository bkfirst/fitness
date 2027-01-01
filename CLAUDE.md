# Tracker: a personal life hub

One web app for planning day-to-day life. Hosted free on GitHub Pages at https://bkfirst.github.io/fitness/ and opened from the iPhone home screen. This repo is public.

## How to talk to me
- Keep explanations short. Plain words, short sentences, clear steps.
- Give exact commands, ready to paste.
- The app's own text follows the same rule: short, plain, sentence case.

## Rules
- Never commit passwords, tokens, the Google client secret or an Anthropic API key. The Firebase web config is fine to commit; the database rules protect the data.
- Never commit personal data or backup files (`tracker-backup-*.json`). That includes starting values in the code: a new copy of the app must start empty.
- `git pull` before starting. Show me the change and ask before `git push`, because a push goes live.
- Real data is already saved on my devices. Never change the storage key `fitness-tracker` or its shape without keeping old data loading through `clean()`.
- Change the `CACHE` version in `sw.js` and `VERSION` in `index.html` on every release.

## Files
- `index.html`: the whole app (HTML, CSS, plain JavaScript). No build step, no libraries.
- `sw.js`: opens the app with no signal.
- `manifest.webmanifest`, icons, `lexend.woff2`: home screen details and the easy-read font.
- `ex/`: exercise drawings from RepDB (free tier). The credit link in Settings must stay (`ex/CREDITS.md`). A new drawing goes in `ART` in `index.html` and `FILES` in `sw.js`.
- `database-rules.json`: privacy rules to paste into Firebase.

## What is built
- **Today**: a compact dashboard. It changes with the day (`dayType()`: work, day off or flying), keeping the person's own order with small moves (`dayOrder()`). The morning question, start studying (no calendar event needed, work days get a suggested hour), gym, flying and events in the next 2 weeks, next hours, a quote of the day, and a practice question of the day (`QUIZ`). Planning lives on Calendar. An Edit button at the bottom reorders, removes and adds sections (`PARTS`, saved as `S.home`). The airfield code is entered in Settings (sub pages: Account, Workout, Flying and study, About and data). Gym and study streaks show here too; tap one for its calendar and badges (`BADGES`), where you can name your own treats (`S.treats`).
- **Fitness**: modelled on Hevy. Routines (`S.plan`), each with its own page and chart. A ready-made push, pull, legs plan (`PPL`), added only when tapped. A routine named "extra day" is suggested after 3 other workouts that week. You can choose today's workout or change the order (`choosePage()`, saved as `w` on the day in `S.days`). Empty workouts, set types, previous sets, rest timer, history, exercise charts and records, body weight. A workout sits in front of the app, with a mini bar when put away. Hold to reorder exercises, swipe to remove a set. Gym streak (train again by the 4th day). Old Hevy history was imported once with a script kept outside the repo.
- **Study tracker**: a morning check-in (`S.days`), a focus timer (25 minutes, 1 hour or 2 hours in 25 minute blocks; synced, so any signed-in device can show, pause or end it), a study streak (one missed day in any 5 is forgiven; days off still count) and a study log (`S.sessions`: the subject, no topic; older entries keep theirs unseen). Start opens a method page first (`METHOD`, `methodPage()`): steps for a 25 minute round, recall and memory tricks for that subject. The timer marks the step you are on. `S.focus` is the timer as last tapped and `F` is the same timer moved on to now (`roll()`). Never save a move that only the clock made, or a device waking up undoes a pause made on another. The Study card lists only subjects marked Studying (all not yet passed, if none are). Alerts only sound while the app is open. The go-over note has a mic button (browser speech to text) and `tidy()` turns it into bullets with simple rules.
- **Pilot**: EASA PPL(A). A dashboard of next flying lesson, airfield weather (MET Norway METAR and TAF), theory exams (9, with syllabus topics and the 18-month deadline), a lesson checklist (standard exercises `EXER`; a school's own lessons stay in your data), flight hours against the minimums (45 total, 25 dual, 10 solo, 5 solo cross-country) and big steps.
- **Nav flight prep** (`PREP`, `navPage()`): 13 steps in order for one flight day (`navDay()`), ticks in `S.prep`, numbers in `S.nav` (litres, metres). Fuel sums and runway sums; changing a number takes their ticks off, and a new flight day clears trip numbers. Shows on Today from 2 days before a flight. Flying units and the chair flying choice are in `S.fset`.
- **After a flight** (`afterCard()`): once a Private Radar booking has ended, Today asks for the lesson, type and hours. Answers are in `S.flown`, and bookings are kept for 3 days.
- **Chair flying**: navigation flows (`FLOWS`, EASA Exercise 18a) and a checklist card. A daily tick on Today and Pilot with its own streak (same rule as study), saved in `S.chair`. A person can load their own daily cards from a file (Settings, Flying and study; saved as `S.drills`). A school's checklists stay in those cards, never in the code.
- **Calendar**: month or list view, events, and "Plan my study", which fits study around busy days.
- **Google Calendar sync**: both ways, from the browser. The token lasts about an hour. The Client ID is built in (`CLOUD.client`); it is public, the secret never goes in. One Google sign-in also signs in to live sync (`cloudGoogle()`).
- **Flight school bookings**: read-only from a second Google calendar (Private Radar, subscribed by link). The Calendar ID is entered in Settings. Never commit the link or ID.
- **Live sync**: Firebase Realtime Database over REST, with EventSource for live updates. Sign-in is Google only, with no passwords in the app. Data is split into small pieces by `flat()`, rebuilt by `join()`, merged in `reconcile()`. Newest change wins.
- **Backup and restore**: a JSON file, from Settings.

## How the code works
- All data is in `S`. Change it, call `save()`, then `render()`. If calendar events changed, call `changed()` instead of `save()`.
- Anything new in `S` must go in four places: `fresh()`/`life()`, `clean()`, `flat()` with `join()`, and the `PIECES` list. Miss one and it will not sync or restore.
- Escape anything typed by the user with `esc()` before putting it in HTML.
- Weights are stored in kg, whatever is shown.

## Not done yet
1. Money section. Ask me what I want to track first.
2. AI helper, last. It needs an Anthropic API key, which must stay on a small server (for example a Cloudflare Worker), never in this repo. It should suggest what to study and plan around my events.
3. Phone notifications for study and rest alerts, later. Use a Cloudflare Worker to send web push, free only (check the limits first). Not a paid Firebase plan.
   - Use the same Worker to keep Google Calendar connected, so there is no hourly Reconnect. It keeps each person's long-lasting Google refresh token and hands out fresh passes. The token and the Google client secret stay on the Worker, never in this repo.
   - Also have the Worker read the Private Radar schedule link directly, so bookings and cancellations show without Google's delay (up to a day) or a Reconnect. The link is private: it stays with the Worker and the person's own data, never in this repo.
4. Idea only: let family and others use the app. Each signs in with their own Google account and keeps their own data, without using up this database's free tier. Option to look at first: a hidden app folder in each person's Google Drive. Google has to verify the app before strangers can use Calendar or Drive sign-in without a warning.

## Ideas and open checks
- A smarter study system that plans what to study, without putting it in Google Calendar.
- A Save Workout screen at the end of a workout.
- A daily chair flying reminder (needs the notifications above; for now the iPhone Reminders app).
- Not yet tried for real: dragging on the Edit Today screen on an iPhone, and the layout, treats and chair flying cards syncing between two signed-in devices.
- The chair flying card file is `~/Downloads/chair-flying-cards.json`, outside this repo. It is loaded once in Settings, Flying and study.

## Testing
Run `python3 -m http.server` in this folder and open http://localhost:8000. Check at iPhone width (375px), in light and dark mode, with old saved data, and offline.
