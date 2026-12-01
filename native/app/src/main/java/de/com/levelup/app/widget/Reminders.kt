package de.com.levelup.app.widget

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import de.com.levelup.app.AlarmActivity
import de.com.levelup.app.R
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

/**
 * ⏰ Reminders: the learner's list, set in the web app (js/remind.js) and kept here, so they fire with the app closed.
 *
 * A reminder (JSON): {id, kind: study|streak|review|custom, course, title, icon, label, time "HH:MM", days [1..7] (ISO, Mon = 1),
 * style: exact|soft|alarm, on}. Each one has its own alarm for its next time. When it fires, [fire] re-arms it and checks the
 * course status the page sent last ([setStatus]): a study reminder stays quiet when today's goal is done, a streak reminder
 * when no streak ends tonight, a review reminder when nothing is due. A course without a status always reminds.
 *
 * Styles: exact = an exact alarm (Android 12+ needs "Alarms & reminders"; without it the 10-minute window is used),
 * soft = a 10-minute window, alarm = an alarm clock that rings until stopped, with a full-screen [AlarmActivity].
 */
object Reminders {
    private fun p(c: Context) = c.getSharedPreferences("levelup.widget", Context.MODE_PRIVATE)
    private const val SCHEME = "levelup-rem"
    const val ACTION_FIRE = "de.com.levelup.app.REMINDER"
    const val ACTION_SNOOZE = "de.com.levelup.app.REMINDER_SNOOZE"
    const val ACTION_STOP = "de.com.levelup.app.REMINDER_STOP"
    const val SNOOZE_MIN = 10

    // ---- the list ----
    fun list(c: Context): JSONArray {
        migrate(c)
        return runCatching { JSONArray(p(c).getString("reminders", "[]")) }.getOrDefault(JSONArray())
    }
    fun setList(c: Context, json: String) {
        val l = runCatching { JSONArray(json) }.getOrNull() ?: return
        p(c).edit().putString("reminders", l.toString()).apply()
        schedule(c)
    }
    fun find(c: Context, id: String): JSONObject? = list(c).let { l -> (0 until l.length()).mapNotNull { l.optJSONObject(it) }.firstOrNull { it.optString("id") == id } }

    /** the old single Hunter's Path reminder (prefs "lifeRem", before 11-29) becomes the first item of the list */
    private fun migrate(c: Context) {
        if (p(c).contains("reminders")) return
        val old = p(c).getString("lifeRem", "") ?: ""
        val l = JSONArray()
        if (old.isNotBlank()) l.put(item("r_hunter", "study", "hunter", old, "soft").put("title", "Hunter's Path").put("icon", "⚔️"))
        p(c).edit().putString("reminders", l.toString()).remove("lifeRem").apply()
    }
    private fun item(id: String, kind: String, course: String, time: String, style: String) = JSONObject().put("id", id).put("kind", kind)
        .put("course", course).put("time", time).put("days", JSONArray(listOf(1, 2, 3, 4, 5, 6, 7))).put("style", style).put("on", true)

    /** old web pages (and old bridge callers): one Hunter's Path reminder at "HH:MM", "" = off */
    fun setLifeReminder(c: Context, hhmm: String) {
        val l = list(c); var found = false
        for (k in 0 until l.length()) l.optJSONObject(k)?.takeIf { it.optString("id") == "r_hunter" }?.let {
            found = true; if (hhmm.isBlank()) it.put("on", false) else it.put("time", hhmm).put("on", true)
        }
        if (!found && hhmm.isNotBlank()) l.put(item("r_hunter", "study", "hunter", hhmm, "soft").put("title", "Hunter's Path").put("icon", "⚔️"))
        setList(c, l.toString())
    }

    // ---- course status from the page: {course, title, icon, day, done, open, streak, lastHit, due {date: n}} ----
    fun setStatus(c: Context, json: String) {
        val o = runCatching { JSONObject(json) }.getOrNull() ?: return
        val id = o.optString("course").ifBlank { return }
        val all = statuses(c).put(id, o)
        p(c).edit().putString("remStatus", all.toString()).apply()
        schedule(c)   // a new status moves the built-in nudges (see Nudges)
    }
    private fun statuses(c: Context): JSONObject = runCatching { JSONObject(p(c).getString("remStatus", "{}")) }.getOrDefault(JSONObject())

    // ---- permissions ----
    fun canExact(c: Context): Boolean = Build.VERSION.SDK_INT < 31 || c.getSystemService(AlarmManager::class.java)?.canScheduleExactAlarms() == true
    fun canNotify(c: Context): Boolean = Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
    fun canFullScreen(c: Context): Boolean = Build.VERSION.SDK_INT < 34 || c.getSystemService(NotificationManager::class.java)?.canUseFullScreenIntent() == true
    fun perms(c: Context): String = JSONObject().put("notify", canNotify(c) && notificationsOn(c)).put("exact", canExact(c)).put("fullScreen", canFullScreen(c)).toString()
    private fun notificationsOn(c: Context) = c.getSystemService(NotificationManager::class.java)?.areNotificationsEnabled() != false

    // ---- alarms ----
    private fun pi(c: Context, id: String, action: String = ACTION_FIRE, flags: Int = PendingIntent.FLAG_UPDATE_CURRENT): PendingIntent? =
        PendingIntent.getBroadcast(c, 0, Intent(c, ReminderReceiver::class.java).setAction(action).setData(Uri.parse("$SCHEME://r/$id")),
            flags or PendingIntent.FLAG_IMMUTABLE)

    /** the next time this reminder is due, after [now] */
    fun nextAt(r: JSONObject, now: LocalDateTime = LocalDateTime.now()): LocalDateTime? {
        val (h, m) = r.optString("time").split(":").mapNotNull { it.toIntOrNull() }.takeIf { it.size == 2 } ?: return null
        val days = r.optJSONArray("days")?.let { a -> (0 until a.length()).map { a.optInt(it) }.toSet() }?.takeIf { it.isNotEmpty() } ?: (1..7).toSet()
        for (k in 0..7) {
            val t = now.toLocalDate().plusDays(k.toLong()).atTime(h, m)
            if (t.isAfter(now) && t.dayOfWeek.value in days) return t
        }
        return null
    }
    private fun millis(t: LocalDateTime) = t.atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()

    private fun howFor(c: Context, style: String): String {
        val exact = canExact(c)
        return when {
            style == "alarm" && exact -> "alarm clock"
            style != "soft" && exact -> "exact"
            else -> "10 min window"
        }
    }

    /** how long an alarm that is due may wait for Android before the next time replaces it */
    private const val WAIT_MS = 60 * 60 * 1000L

    /**
     * True while the alarm of [id] is due but Android has not delivered it yet: a "soft" one may wait 10 minutes, and
     * battery limits can delay any of them. Setting the next time now would replace it, so it would never show.
     * [unchanged] gets the planned time and way; it is false when the learner changed the reminder since.
     */
    private fun waiting(c: Context, id: String, unchanged: (Long, String) -> Boolean = { _, _ -> true }): Boolean {
        val (at, how) = ReminderDiag.planOf(c, id) ?: return false
        return System.currentTimeMillis() - at in 0..WAIT_MS && pi(c, id, flags = PendingIntent.FLAG_NO_CREATE) != null && unchanged(at, how)
    }

    private fun arm(c: Context, id: String, pi: PendingIntent, at: Long, style: String) {
        val am = c.getSystemService(AlarmManager::class.java) ?: return
        val how = howFor(c, style)
        when (how) {
            "alarm clock" -> am.setAlarmClock(AlarmManager.AlarmClockInfo(at, PendingIntent.getActivity(c, 11, Go.intent(c, "home"),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)), pi)
            "exact" -> am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
            else -> am.setWindow(AlarmManager.RTC_WAKEUP, at, 10 * 60 * 1000L, pi)
        }
        ReminderDiag.planned(c, id, at, how)
    }

    /**
     * (Re)arms every reminder that is on and cancels the rest; safe to call often (start, boot, time change, each change).
     * An alarm that is due and still waiting is left alone. [fresh] (after a restart or an app update) sets all of them again.
     */
    fun schedule(c: Context, fresh: Boolean = false) {
        val am = c.getSystemService(AlarmManager::class.java) ?: return
        val l = list(c)
        val armed = p(c).getStringSet("remArmed", emptySet()).orEmpty()
        val now = mutableSetOf<String>()
        for (k in 0 until l.length()) {
            val r = l.optJSONObject(k) ?: continue
            val id = r.optString("id"); if (id.isBlank()) continue
            if (!r.optBoolean("on", true)) continue
            val style = r.optString("style", "exact")
            val keep = !fresh && waiting(c, id) { due, how ->   // same way, and the due time still fits its time and days
                val local = LocalDateTime.ofInstant(Instant.ofEpochMilli(due), ZoneId.systemDefault())
                how == howFor(c, style) && nextAt(r, local.minusMinutes(1))?.let { millis(it) } == due
            }
            if (keep) { now += id; continue }
            val at = nextAt(r) ?: continue
            arm(c, id, pi(c, id) ?: continue, millis(at), style); now += id
        }
        for ((id, at) in listOf(Nudges.AWAY to Nudges.awayAt(statuses(c)), Nudges.QUESTS to Nudges.questsAt(statuses(c), LifeStore.snap(c)))) {
            if (!fresh && waiting(c, id)) { now += id; continue }   // its text is checked again when it fires
            if (at == null) continue
            arm(c, id, pi(c, id) ?: continue, millis(at), "soft"); now += id
        }
        (armed - now).forEach { id -> pi(c, id, flags = PendingIntent.FLAG_NO_CREATE)?.let { am.cancel(it); it.cancel() }; ReminderDiag.cancelled(c, id) }
        p(c).edit().putStringSet("remArmed", now).apply()
    }

    fun snooze(c: Context, id: String) {
        cancelNote(c, id)
        val r = find(c, id) ?: return
        arm(c, "$id/snooze", pi(c, "$id/snooze") ?: return, System.currentTimeMillis() + SNOOZE_MIN * 60_000L, r.optString("style", "exact"))
    }

    // ---- firing ----
    data class Note(val title: String, val text: String, val route: String)

    /** what this reminder says now, or null when it isn't needed */
    fun content(c: Context, r: JSONObject, test: Boolean = false): Note? {
        val today = LocalDate.now().toString(); val yesterday = LocalDate.now().minusDays(1).toString()
        val st = statuses(c); val course = r.optString("course")
        val name = r.optString("title").ifBlank { st.optJSONObject(course)?.optString("title").orEmpty() }.ifBlank { "LevelUp" }
        val icon = r.optString("icon").ifBlank { st.optJSONObject(course)?.optString("icon").orEmpty() }
        fun dueOf(s: JSONObject?): Int = s?.optJSONObject("due")?.let { d -> d.keys().asSequence().filter { it <= today }.sumOf { d.optInt(it) } } ?: 0
        return when (r.optString("kind")) {
            "study" -> {
                val s = st.optJSONObject(course)
                if (!test && s != null && s.optString("day") == today && s.optBoolean("done")) return null
                if (course == "hunter") {
                    val life = LifeStore.snap(c)?.takeIf { it.optString("day") == today }?.optJSONObject("life")
                    val items = life?.optJSONArray("items")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) }.filter { !it.optBoolean("done") } }
                    if (!test && items != null && items.isEmpty() && (life?.optJSONArray("items")?.length() ?: 0) > 0) return null
                    if (items != null && items.isNotEmpty()) Note("⚔️ ${items.size} quest${if (items.size > 1) "s" else ""} left today",
                        Nudges.questLine(c, items.size) + "\n" + items.take(3).joinToString(" · ") { "${it.optString("icon")} ${it.optString("title")}" }, "go/c/hunter")
                    else Note("⚔️ Time for today's quests", "Check in on Hunter's Path before the day ends.", "go/c/hunter")
                } else Note("$icon Time for $name".trim(), "Today's goal is still open. A few minutes keep you on track.", "go/c/$course")
            }
            "streak" -> {
                val risk = st.keys().asSequence().mapNotNull { st.optJSONObject(it) }
                    .filter { (course.isBlank() || it.optString("course") == course) && it.optString("lastHit") == yesterday && it.optInt("streak") > 0 }
                    .sortedByDescending { it.optInt("streak") }.toList()
                if (risk.isEmpty() && !test) return null
                val top = risk.firstOrNull()
                when {
                    top == null -> Note("🔥 Your streak ends tonight", "Do one short part to keep it.", if (course.isBlank()) "home" else "go/c/$course")
                    risk.size == 1 -> Note("🔥 Your ${top.optInt("streak")}-day ${top.optString("title")} streak ends tonight", "Do one short part to keep it.", "go/c/${top.optString("course")}")
                    else -> Note("🔥 ${risk.size} streaks end tonight", risk.joinToString(" · ") { "${it.optString("icon")} ${it.optInt("streak")} days" }, "go/c/${top.optString("course")}")
                }
            }
            "review" -> {
                val list = st.keys().asSequence().mapNotNull { st.optJSONObject(it) }.filter { course.isBlank() || it.optString("course") == course }
                    .map { it to dueOf(it) }.filter { it.second > 0 }.sortedByDescending { it.second }.toList()
                val n = list.sumOf { it.second }
                if (n == 0 && !test) return null
                val first = list.firstOrNull()?.first
                val where = if (list.size == 1 || course.isNotBlank()) (first?.optString("title") ?: name) else "${list.size} courses"
                Note("🔁 ${if (n > 0) "$n card${if (n > 1) "s" else ""}" else "Cards"} to review", "$where · a few minutes keep them in memory.",
                    "go/c/${first?.optString("course") ?: course}/review")
            }
            "gate" -> {
                // one Hunter's Path gate: quiet when it's done today, or gone from today's list (ended, or not due today)
                val snap = LifeStore.snap(c); val fresh = snap?.optString("day") == today
                val items = snap?.optJSONObject("life")?.optJSONArray("items")
                val g = items?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) }.firstOrNull { it.optString("id") == r.optString("gate") } }
                if (!test && (g == null || (fresh && g.optBoolean("done")))) return null
                val status = g?.let { g ->
                    val day = g.optInt("day"); val days = g.optInt("days"); val lives = g.optInt("lives", -1)
                    listOfNotNull(if (day > 0) (if (days > 0) "Day $day of $days" else "Day $day") else null,
                        if (lives >= 0) "$lives li${if (lives == 1) "fe" else "ves"} left" else null).joinToString(" · ")
                }.orEmpty()
                val icon = g?.optString("icon")?.ifBlank { null } ?: r.optString("gicon").ifBlank { "⚔️" }
                val title = g?.optString("title")?.ifBlank { null } ?: r.optString("label").ifBlank { "Your gate" }
                Note("$icon $title", Nudges.gateLine(c) + if (status.isNotBlank()) "\n$status" else "", "go/gate/${r.optString("gate")}")
            }
            else -> Note("⏰ ${r.optString("label").ifBlank { "Reminder" }}", "Tap to open LevelUp.", "home")
        }
    }

    /** an alarm went off: re-arm, then show the reminder if it is needed */
    fun fire(c: Context, id: String, snoozed: Boolean) {
        ReminderDiag.fired(c, if (snoozed) "$id/snooze" else id)   // before schedule(), which sets the next time
        schedule(c)
        if (id == Nudges.AWAY || id == Nudges.QUESTS) {
            val n = (if (id == Nudges.AWAY) Nudges.away(c, statuses(c)) else Nudges.quests(c, statuses(c), LifeStore.snap(c)))
                ?: return ReminderDiag.log(c, "quiet", id)
            return post(c, JSONObject().put("id", id).put("style", "soft"), n, snooze = false)
        }
        val r = find(c, id)
        if (r == null || !r.optBoolean("on", true)) return ReminderDiag.log(c, "off", id)
        val n = content(c, r)
        if (n == null) {   // not needed now; the kind says why (goal done, no streak at risk, nothing due, gate done)
            val s = statuses(c).optJSONObject(r.optString("course"))
            return ReminderDiag.log(c, "quiet", id, "kind" to r.optString("kind"), "statusDay" to s?.optString("day"), "done" to s?.optBoolean("done"))
        }
        post(c, r, n)
    }

    /** "Try it now" in the editor: shows the reminder at once, without the checks */
    fun test(c: Context, json: String) {
        val r = runCatching { JSONObject(json) }.getOrNull() ?: return
        ReminderDiag.log(c, "try it now", r.optString("id"))
        post(c, r.put("id", r.optString("id").ifBlank { "test" }), content(c, r, test = true) ?: return)
    }

    private fun noteId(id: String) = 1000 + (id.hashCode() and 0xffff)
    fun cancelNote(c: Context, id: String) { c.getSystemService(NotificationManager::class.java)?.cancel(noteId(id)) }

    private fun channels(nm: NotificationManager) {
        if (Build.VERSION.SDK_INT < 26) return
        nm.createNotificationChannel(NotificationChannel("reminders", "Reminders", NotificationManager.IMPORTANCE_HIGH).apply {
            description = "Study, streak, review and own reminders" })
        nm.createNotificationChannel(NotificationChannel("alarms", "Alarms", NotificationManager.IMPORTANCE_HIGH).apply {
            description = "Reminders set to ring as a full alarm"
            setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM) ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
            enableVibration(true); vibrationPattern = longArrayOf(0, 600, 400, 600, 400, 600)
            setBypassDnd(false)
        })
    }

    private fun post(c: Context, r: JSONObject, n: Note, snooze: Boolean = true) {
        if (!canNotify(c)) return ReminderDiag.log(c, "blocked", r.optString("id"), "why" to "no notification permission")
        val nm = c.getSystemService(NotificationManager::class.java) ?: return
        channels(nm)
        val id = r.optString("id"); val nid = noteId(id); val alarm = r.optString("style") == "alarm"
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        val open = PendingIntent.getActivity(c, nid, Go.intent(c, n.route), flags)
        val b = NotificationCompat.Builder(c, if (alarm) "alarms" else "reminders").setSmallIcon(R.drawable.ic_notify)
            .setContentTitle(n.title).setContentText(n.text).setStyle(NotificationCompat.BigTextStyle().bigText(n.text))
            .setContentIntent(open).setAutoCancel(true)
        if (snooze) b.addAction(0, "Snooze $SNOOZE_MIN min", pi(c, id, ACTION_SNOOZE))
        if (alarm) {
            val full = PendingIntent.getActivity(c, nid, Intent(c, AlarmActivity::class.java).putExtra("id", id).putExtra("title", n.title)
                .putExtra("text", n.text).putExtra("route", n.route).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_USER_ACTION), flags)
            b.setCategory(NotificationCompat.CATEGORY_ALARM).setPriority(NotificationCompat.PRIORITY_MAX).setOngoing(true)
                .setFullScreenIntent(full, true).setTimeoutAfter(10 * 60_000L)
                .addAction(0, "Stop", pi(c, id, ACTION_STOP))
                .setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM), android.media.AudioManager.STREAM_ALARM)
        } else b.setCategory(NotificationCompat.CATEGORY_REMINDER).setPriority(NotificationCompat.PRIORITY_HIGH)
        val note = b.build()
        if (alarm) note.flags = note.flags or android.app.Notification.FLAG_INSISTENT   // the sound repeats until stopped
        nm.notify(nid, note)
        ReminderDiag.log(c, if (notificationsOn(c)) "shown" else "blocked", id, "style" to r.optString("style"))
    }
}

/** alarms, snooze/stop buttons, and the system events that clear alarms (restart, app update, clock or time zone change) */
class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val id = intent.data?.path.orEmpty().removePrefix("/")
        val ours = intent.action in listOf(Reminders.ACTION_FIRE, Reminders.ACTION_SNOOZE, Reminders.ACTION_STOP)
        if (!ours) ReminderDiag.log(context, "system", more = arrayOf("action" to intent.action?.substringAfterLast('.')))
        when (intent.action) {
            Reminders.ACTION_FIRE -> if (id.endsWith("/snooze")) Reminders.fire(context, id.removeSuffix("/snooze"), true) else Reminders.fire(context, id, false)
            Reminders.ACTION_SNOOZE -> Reminders.snooze(context, id)
            Reminders.ACTION_STOP -> Reminders.cancelNote(context, id)
            Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED -> { Reminders.schedule(context, fresh = true); Widgets.schedule(context) }
            else -> Reminders.schedule(context)   // time set, time zone changed, exact-alarm permission changed, old alarms from before 11-29
        }
    }
}
