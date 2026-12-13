# Notifications when the app is closed (feedback taha-8f9e)

Date of this plan: 2026-12-09. Status (12-13): Step 3 code for party nudges is written, not released. Reminders on a server timer are not built. The phone test of Step 1 is still open.

## What works now (Android app only)

- Reminders (study, streak, review, own text, gate). The phone fires them with the app closed.
- Built-in nudges: away for 3, 4 or 7 days (19:00), and open Hunter's Path quests (21:00).
- Party-gate nudges: the app asks the server every 15 minutes or more.

Taha reported on 11-30. Commit 59caffd (12-01) fixed a fault that dropped a waiting reminder.
The APK 2026.12.01.06 is newer than that report. We did not check on a phone that it holds the fix.

## Step 1: test (no code)

1. Update the app to 2026.12.01.06 or newer.
2. Allow notifications. Set the battery setting of LevelUp to "Unrestricted".
3. Add a reminder 5 minutes ahead. Close the app. Wait.
4. If nothing shows, send a bug report from the app. It holds the reminder history.

## Step 2: only if Step 1 fails

Fix the fault that the report shows. Push messages do not repair a local reminder.

## Step 3: Firebase push (only if we need it)

It gives two things that we do not have now: party nudges at once, and notifications in a browser or on iPhone.

| Part | Work | Who |
|---|---|---|
| Firebase project, `google-services.json`, service-account key | create, and copy the key to the droplet | Mazhar |
| Android: get the device token, show the message | new APK | code |
| Server: `/api/push/token`, send on a nudge, 15-minute timer for reminders | code and a new dependency | code |

Costs: more parts to keep, one more outside service, and every learner must update the app.
