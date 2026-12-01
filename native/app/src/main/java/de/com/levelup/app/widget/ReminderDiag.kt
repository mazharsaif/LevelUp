package de.com.levelup.app.widget

import android.app.ActivityManager
import android.app.NotificationManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.media.AudioManager
import android.os.Build
import android.os.PowerManager
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/**
 * Reminder facts for bug reports (feedback 8f9e: reminders missing with the app closed). Keeps the planned time of each
 * reminder and a short history of what happened, and reads the Android settings that can delay or block a reminder.
 * No reminder names or texts are stored or sent: only ids, kinds, times and settings.
 */
object ReminderDiag {
    private const val KEEP = 80
    private fun p(c: Context) = c.getSharedPreferences("levelup.widget", Context.MODE_PRIVATE)
    private val FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")
    private fun time(ms: Long): String = Instant.ofEpochMilli(ms).atZone(ZoneId.systemDefault()).format(FORMAT)
    private fun history(c: Context): JSONArray = runCatching { JSONArray(p(c).getString("remLog", "[]")) }.getOrDefault(JSONArray())
    private fun plan(c: Context): JSONObject = runCatching { JSONObject(p(c).getString("remNext", "{}")) }.getOrDefault(JSONObject())
    private fun savePlan(c: Context, o: JSONObject) = p(c).edit().putString("remNext", o.toString()).apply()

    // ---- history ----
    @Synchronized
    fun log(c: Context, event: String, id: String = "", vararg more: Pair<String, Any?>) {
        val old = history(c)
        val e = JSONObject().put("t", time(System.currentTimeMillis())).put("ev", event)
        if (id.isNotEmpty()) e.put("id", id)
        more.forEach { (k, v) -> e.put(k, v) }
        val l = JSONArray()
        for (k in maxOf(0, old.length() - KEEP + 1) until old.length()) l.put(old.get(k))
        p(c).edit().putString("remLog", l.put(e).toString()).apply()
    }

    /** the planned time of [id] and how it was set, or null */
    @Synchronized
    fun planOf(c: Context, id: String): Pair<Long, String>? = plan(c).optJSONObject(id)?.let { it.optLong("at") to it.optString("how") }

    /**
     * [id] is now set for [at]. When the earlier time has passed and nothing fired, that is logged as "missed": the alarm
     * was replaced before it arrived (it waited over an hour, or after a restart, a force stop or a change).
     */
    @Synchronized
    fun planned(c: Context, id: String, at: Long, how: String) {
        val all = plan(c); val old = all.optJSONObject(id)
        if (old != null && old.optLong("at") == at && old.optString("how") == how) return
        if (old != null && old.optLong("at") < System.currentTimeMillis()) log(c, "missed", id, "due" to time(old.optLong("at")))
        savePlan(c, all.put(id, JSONObject().put("at", at).put("how", how)))
        log(c, "set", id, "at" to time(at), "how" to how)
    }

    @Synchronized
    fun cancelled(c: Context, id: String) {
        val all = plan(c)
        if (all.remove(id) == null) return
        savePlan(c, all); log(c, "cancelled", id)
    }

    /** the alarm for [id] reached the app. A planned time in the future is already the next one. */
    @Synchronized
    fun fired(c: Context, id: String) {
        val all = plan(c); val now = System.currentTimeMillis()
        val due = all.optJSONObject(id)?.optLong("at")?.takeIf { it <= now + 60_000 }
        if (due != null) { all.remove(id); savePlan(c, all) }
        log(c, "fired", id, "due" to due?.let { time(it) }, "lateSec" to due?.let { (now - it) / 1000 })
    }

    // ---- the report ----
    private val IMPORTANCE = listOf("off", "min", "low", "default", "high")
    private val EXITS = listOf("unknown", "exit self", "signal", "low memory", "crash", "native crash", "not responding", "start failure",
        "permission change", "too many resources", "user request", "user stopped", "dependency died", "other", "freezer", "package state", "package updated")

    /** JSON for the page: what Android allows, battery limits, why the app last stopped, planned times and history */
    fun report(c: Context): String {
        val o = JSONObject().put("now", time(System.currentTimeMillis())).put("zone", ZoneId.systemDefault().id)
        fun add(key: String, value: () -> Any?) {
            runCatching { value() }.onSuccess { o.put(key, it ?: JSONObject.NULL) }.onFailure { o.put(key, "error: ${it.javaClass.simpleName}") }
        }
        val nm = c.getSystemService(NotificationManager::class.java)
        val am = c.getSystemService(ActivityManager::class.java)
        add("perms") { JSONObject(Reminders.perms(c)) }
        add("channels") {
            if (Build.VERSION.SDK_INT < 26) null else JSONObject().apply {
                for (id in listOf("reminders", "alarms")) {
                    val ch = nm.getNotificationChannel(id)   // null until the first reminder shows
                    put(id, ch?.let { JSONObject().put("importance", IMPORTANCE.getOrElse(it.importance) { _ -> "${it.importance}" }).put("sound", it.sound != null) } ?: JSONObject.NULL)
                }
            }
        }
        add("doNotDisturb") {
            when (nm.currentInterruptionFilter) {
                NotificationManager.INTERRUPTION_FILTER_ALL -> "off"
                NotificationManager.INTERRUPTION_FILTER_PRIORITY -> "priority only"
                NotificationManager.INTERRUPTION_FILTER_ALARMS -> "alarms only"
                NotificationManager.INTERRUPTION_FILTER_NONE -> "total silence"
                else -> "unknown"
            }
        }
        add("alarmVolume") { c.getSystemService(AudioManager::class.java).let { "${it.getStreamVolume(AudioManager.STREAM_ALARM)}/${it.getStreamMaxVolume(AudioManager.STREAM_ALARM)}" } }
        add("battery") {
            val power = c.getSystemService(PowerManager::class.java)
            JSONObject().put("unrestricted", power.isIgnoringBatteryOptimizations(c.packageName)).put("saver", power.isPowerSaveMode).apply {
                if (Build.VERSION.SDK_INT >= 28) {
                    put("backgroundRestricted", am.isBackgroundRestricted)
                    val bucket = c.getSystemService(UsageStatsManager::class.java).appStandbyBucket
                    put("standbyBucket", mapOf(10 to "active", 20 to "working set", 30 to "frequent", 40 to "rare", 45 to "restricted")[bucket] ?: "$bucket")
                }
            }
        }
        add("exits") {
            if (Build.VERSION.SDK_INT < 30) null else JSONArray(am.getHistoricalProcessExitReasons(null, 0, 8).map {
                JSONObject().put("t", time(it.timestamp)).put("reason", EXITS.getOrElse(it.reason) { _ -> "${it.reason}" }).put("detail", it.description?.take(120) ?: "")
            })
        }
        add("next") { plan(c).let { all -> JSONObject().apply { all.keys().forEach { k -> all.getJSONObject(k).let { put(k, "${time(it.optLong("at"))} ${it.optString("how")}") } } } } }
        add("log") { history(c) }
        return o.toString()
    }
}
