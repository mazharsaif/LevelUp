# LevelUp native (Android)

A native Android app that shows **the same web app** (levelrise.org) inside a WebView, so screens, icons and
pop-ups are identical to the PWA by construction. Native code adds only what the web can't do. Since 11-21 this
replaces the first version's hand-built Compose screens, which looked different from the web.

* `app/`: `MainActivity` (WebView + the `LevelUpNative` bridge) and `WidgetStore`. Icons are copied from the TWA (`android/`).
* `core/`: pure-Kotlin port of `store.js` / `lesson.js` + the sync client, golden-tested against the real JS.
  Not used by the UI; it's there for widgets, reminders and alarms, which need progress numbers without the page.

## How it works

* Opens `SERVER_URL/?src=native` (release: https://levelrise.org, the one live app; the debug build is only for emulator/widget
  work and points at http://10.0.2.2:8899 = the Mac's scratch server; override with `-Plevelup.server=http://<mac-ip>:8899` for a phone).
* User agent ends with `LevelUpNative/<version>`; the web uses it (and `?src=native`) to hide APK download offers.
* Offline: the web's service worker caches the app after the first start (WebView supports service workers).
  With no network on the very first start a small "You're offline · Try again" page shows.
* Web updates arrive instantly (same as the PWA); only native changes need a new APK.
* Back gesture → `history.back()` in the page (sheets close, "Quit this lesson?", "swipe back again"); at the
  first page it closes the app.

## Bridge (`window.LevelUpNative`)

| Method | Use |
|---|---|
| `share(text)` | Android share sheet. A document-start script also defines `navigator.share` with it (WebView lacks the Web Share API), so the invite works unchanged. |
| `saveFile(name, text)` | Backup export through Android's save dialog (blob downloads don't work in WebView). |
| `openExternal(url)` | Opens a link in the browser (also done automatically for other sites and `/download/…`). |
| `version()` | APK version name. |
| `deviceInfo()` | JSON for bug reports: APK version/code/id, manufacturer, brand, model, Android, SDK, WebView version, mic, speech, locale. |
| `setWidgetData(json)` | Stores a progress summary (see core `WidgetSnapshot`) in SharedPreferences `levelup.widget` for widgets/reminders. Not called by the web yet. |
| `retry()` | Used by the offline page. |
| `updateChannel()`, `updateState()`, `checkUpdate()`, `installUpdate()` | App updates (`AppUpdate.kt` of each build: `direct` or `play`). See App updates below. |
| `getReminders()`, `setReminders(json)` | ⏰ The learner's reminder list (js/remind.js ↔ widget/Reminders.kt). Saving it re-arms every alarm. |
| `setReminderStatus(json)` | The open course's status (`{course, day, done, open, streak, lastHit, due}`), sent after every save, so a reminder that isn't needed stays quiet. |
| `testReminder(json)` | "Try it now" in the editor: shows the reminder at once. |
| `reminderPerms()`, `openReminderSettings(which)` | What Android allows (`notify`, `exact`, `fullScreen`) and the system screen to change it. |
| `micGranted()`, `requestMic()` | The web asks for the mic right after a language course is picked (`askMicForSpeakIt`, at most twice per device). |
| `speechAvailable()`, `speechStart(id, lang, max)`, `speechStop(id)`, `speechAbort(id)` | 🎤 Speak it: a document-start script defines `webkitSpeechRecognition` on top of these (Android `SpeechRecognizer`, mic permission asked on first tap), so lesson.js runs unchanged. Events come back through `window.__luSpeech(id, "result"/"error"/"end", data)`. |

File inputs (backup import) open Android's file picker.

## Build, test

```sh
# Java 17 is not on the PATH. On a Mac, add /Contents/Home to JAVA_HOME.
export JAVA_HOME=$(ls -d ~/.levelup-android/jdk/jdk-17* | tail -1) ANDROID_HOME=~/.levelup-android/sdk
./gradlew :app:assembleDirectDebug  # de.com.levelup.app.dev, "LevelUp dev", installs next to everything
./gradlew :app:bundlePlayRelease    # Google Play file (.aab), NOT signed yet
./gradlew test                      # core golden + engine tests (server tests skip without LU_TEST_SERVER)
LU_TEST_SERVER=http://127.0.0.1:8899 LU_TEST_PASSWORD=<pw> ./gradlew :core:test   # with the scratch server (never the live site); without BOTH variables the test is skipped
../tools/android/build_native.sh    # signed beta → app/download/levelup-native.apk (de.com.levelup.app.native, "LevelUp")
```

Regenerate the goldens after changing web logic: `cd tools/golden && npm install && node gen.mjs`.
Green core tests do not prove that Kotlin matches the web app: they compare Kotlin with the saved goldens. To see
a difference, run `gen.mjs` in a copy of the repo and compare the files.

### Try the app on the emulator

```sh
export ANDROID_AVD_HOME=~/.levelup-android/avd PATH=$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH
emulator -avd lu_test -no-window -no-audio -no-snapshot-save &
./gradlew :app:assembleDirectDebug -Plevelup.server=http://localhost:8899   # localhost = secure, so the mic button shows
adb reverse tcp:8899 tcp:8899                                               # the emulator reaches the scratch server
adb install -r -d app/build/outputs/apk/direct/debug/app-direct-debug.apk   # -d: the debug version code is 1
adb shell pm grant de.com.levelup.app.dev android.permission.RECORD_AUDIO   # no permission dialog over the page
adb forward tcp:9333 localabstract:webview_devtools_remote_$(adb shell pidof de.com.levelup.app.dev)   # DevTools of the page
adb emu kill
```

The emulator has no voice input. Test real speech on a phone.

## Known limits of the WebView

* 🎤 Speak it uses Android's speech recognition (Google's, usually online); the phone needs the course language (de-DE, fr-FR) available in voice typing. Debug builds over plain http hide it (the web requires a secure context).
* The `speechSynthesis` fallback (only for clips without an mp3) may be silent; mp3 audio plays normally.

## App updates (12-01; two builds from 12-09)

Build flavors: **`direct`** (APK from levelrise.org, `build_native.sh`) and **`play`** (Google Play). Each has its own
`AppUpdate.kt` in `src/<flavor>/`.

**`play`:** Google Play's flexible in-app update. Google shows the popup and downloads. The page then shows "Restart now".
If Play reports a new version but the popup or the download fails, the page shows "Open Google Play". No `native.json`,
no APK download, no install permissions. It works only for an app installed from Google Play (test it with a Play test track).

**`direct`:**

* `Updater.kt` reads `download/native.json` at app start and every 6 hours (WorkManager, any network). A newer version is
  downloaded to the app's own storage and checked: SHA-256 from `native.json`, package name, version code, our host only.
* "Update now" installs it with `PackageInstaller`. The first time, Android asks to allow "Install unknown apps". On
  Android 12+ the confirmation can be skipped (Android decides). The app closes after the install.
* `state`: none, downloading, ready, installing, error. On error, and in older apps, the page offers the browser download.
* Android accepts only the same signing key.

## Reminders (11-29)

* `widget/Reminders.kt` keeps the list (SharedPreferences `levelup.widget`, key `reminders`) and arms one alarm per reminder
  for its next time. Kinds: study (per course), streak, review, own text. Styles: exact (`setExactAndAllowWhileIdle`; Android 12 asks
  for "Alarms & reminders", 13+ grants `USE_EXACT_ALARM`), soft (10-minute window) and alarm (`setAlarmClock` + a full-screen
  `AlarmActivity`; the sound is the notification's, `FLAG_INSISTENT`, so Stop/Snooze/Open cancel it).
* When an alarm fires, the receiver re-arms it and checks the last course status: goal done, streak safe or nothing due = no
  notification. Alarms are set again after a restart, an app update, a clock or time zone change.
* The old single Hunter's Path reminder (`lifeRem`) becomes the first list item on the first start.
* Widgets: see `../docs/design/widgets/`.
