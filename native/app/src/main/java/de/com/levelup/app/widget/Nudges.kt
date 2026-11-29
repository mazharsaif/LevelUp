package de.com.levelup.app.widget

import android.content.Context
import org.json.JSONObject
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.temporal.ChronoUnit
import kotlin.random.Random

/**
 * Built-in sarcastic nudges. They are for every learner with the Android app. They are not in the ⏰ Reminders list.
 *
 * Away: no language course opened for 3, 4 or 7 days. One message at 19:00 on each of those days, then silence.
 * "Opened" = the last day the page sent a status for a language course (Reminders.setStatus).
 * Quests: Hunter's Path quests still open at 21:00. Only for learners who opened Hunter's Path in the last 7 days.
 * Each message is picked at random, but never the same one twice in a row.
 */
object Nudges {
    const val AWAY = "auto_away"
    const val QUESTS = "auto_quests"
    private val AWAY_DAYS = listOf(3L, 4L, 7L)
    private val AWAY_TIME: LocalTime = LocalTime.of(19, 0)
    private val QUEST_TIME: LocalTime = LocalTime.of(21, 0)
    private const val QUEST_ACTIVE_DAYS = 7L

    /** per language: name, "disappointed", the articles, and one line only that language gets */
    private data class Lang(val name: String, val sad: String, val articles: String, val own: Pair<String, String>)
    private val LANGS = mapOf(
        "de" to Lang("German", "enttäuscht", "Der, die and das", "Germans value punctuality" to "You are {n} days late. Just saying."),
        "fr" to Lang("French", "déçus", "Le, la and les", "Even the French are impressed" to "They love a long break. Yours is {n} days."),
        "es" to Lang("Spanish", "decepcionados", "El, la, los and las", "Even siesta has limits" to "Yours is {n} days long."),
    )

    // title to body. {L} = language, {D} = "disappointed" in that language, {A} = its articles, {n} = days away
    private val AWAY_LINES = listOf(
        "So you just gave up, huh?" to "On all of your goals? We wanted to write this in {L}, but you wouldn't understand it anyway.",
        "Your {L} misses you" to "Well, the four words you still remember do.",
        "Day {n} without you" to "{A} have started a support group.",
        "Good news!" to "You are now fluent in not opening this app.",
        "We are not angry" to "Just disappointed. In {L} that is \"{D}\". You would know that if you studied.",
        "Your streak died" to "We held a small funeral. Nobody came. Not even you.",
        "We wrote it down" to "Remember when you said \"I will learn {L} this year\"? We remember.",
    )
    // {q} = open quests
    private val QUEST_LINES = listOf(
        "Your quests waited all day" to "Like a dog at the window. Thanks for that.",
        "Bold strategy" to "{q} still open. Let's see how it works out.",
        "Excuses accepted: none" to "Your quests are still open. The day is not.",
        "The gate is still closed" to "It did not open itself. We checked.",
        "The wind tried harder" to "It has put more effort into this gate than you have.",
        "Your gate is getting nervous" to "Miss today and it cracks. No pressure. Well, some pressure.",
    )

    private fun langOf(course: String) = LANGS[course.substringBefore("-")]
    private fun isLanguage(s: JSONObject) = s.optString("type") == "language" || langOf(s.optString("course")) != null

    /** the language course opened last, or null when the learner has none */
    private fun lastLanguage(st: JSONObject): JSONObject? = st.keys().asSequence().mapNotNull { st.optJSONObject(it) }
        .filter { isLanguage(it) && it.optString("day").isNotBlank() }.maxByOrNull { it.optString("day") }
    private fun dayOf(s: JSONObject): LocalDate? = runCatching { LocalDate.parse(s.optString("day")) }.getOrNull()

    /** a random index into a list of [size], not the same as last time for this [key] */
    private fun pick(c: Context, key: String, size: Int): Int {
        val p = c.getSharedPreferences("levelup.widget", Context.MODE_PRIVATE)
        val last = p.getInt("nudgeLast_$key", -1)
        var i = Random.nextInt(size)
        if (size > 1 && i == last) i = (i + 1 + Random.nextInt(size - 1)) % size
        p.edit().putInt("nudgeLast_$key", i).apply()
        return i
    }

    // ---- away from the language course ----
    fun awayAt(st: JSONObject, now: LocalDateTime = LocalDateTime.now()): LocalDateTime? {
        val day = lastLanguage(st)?.let { dayOf(it) } ?: return null
        return AWAY_DAYS.map { day.plusDays(it).atTime(AWAY_TIME) }.firstOrNull { it.isAfter(now) }
    }

    fun away(c: Context, st: JSONObject): Reminders.Note? {
        val s = lastLanguage(st) ?: return null
        val n = ChronoUnit.DAYS.between(dayOf(s) ?: return null, LocalDate.now())
        if (n !in AWAY_DAYS) return null   // the learner came back (or the alarm is late)
        val course = s.optString("course")
        val lang = langOf(course) ?: Lang(s.optString("title").ifBlank { "the language" }, "disappointed", "The articles", AWAY_LINES[3])
        val lines = AWAY_LINES + lang.own
        val (t, b) = lines[pick(c, AWAY, lines.size)]
        fun fill(x: String) = x.replace("{L}", lang.name).replace("{D}", lang.sad).replace("{A}", lang.articles).replace("{n}", n.toString())
        return Reminders.Note("${s.optString("icon")} ${fill(t)}".trim(), fill(b), "go/c/$course")
    }

    // ---- open Hunter's Path quests in the evening ----
    private fun questsActive(st: JSONObject, snap: JSONObject?): Boolean {
        val day = st.optJSONObject("hunter")?.let { dayOf(it) } ?: return false
        val items = snap?.optJSONObject("life")?.optJSONArray("items")
        return items != null && items.length() > 0 && ChronoUnit.DAYS.between(day, LocalDate.now()) <= QUEST_ACTIVE_DAYS
    }

    fun questsAt(st: JSONObject, snap: JSONObject?, now: LocalDateTime = LocalDateTime.now()): LocalDateTime? {
        if (!questsActive(st, snap)) return null
        val t = now.toLocalDate().atTime(QUEST_TIME)
        return if (t.isAfter(now)) t else t.plusDays(1)
    }

    /** the number of quests still open today: all of them when the learner has not opened Hunter's Path today */
    private fun openQuests(snap: JSONObject?): Int {
        val life = snap?.optJSONObject("life") ?: return 0
        val items = life.optJSONArray("items") ?: return 0
        if (snap.optString("day") != LocalDate.now().toString()) return items.length()
        return (0 until items.length()).count { items.optJSONObject(it)?.optBoolean("done") == false }
    }

    fun quests(c: Context, st: JSONObject, snap: JSONObject?): Reminders.Note? {
        if (!questsActive(st, snap)) return null
        val q = openQuests(snap); if (q == 0) return null
        val (t, b) = QUEST_LINES[pick(c, QUESTS, QUEST_LINES.size)]
        val qs = "$q quest${if (q > 1) "s" else ""}"
        return Reminders.Note("⚔️ ${t.replace("{q}", qs)}", b.replace("{q}", qs), "go/c/hunter")
    }

    // for a reminder of one gate (Reminders kind "gate"); the gate's status line follows it
    private val GATE_LINES = listOf(
        "The gate is still closed. It did not open itself. We checked.",
        "The wind has put more effort into this gate than you have.",
        "Miss today and it cracks. No pressure. Well, some pressure.",
        "This gate believes in you. It is the only one. Prove it right.",
        "Your lives are not a savings plan. Spend today on the gate, not on excuses.",
    )
    fun gateLine(c: Context): String = GATE_LINES[pick(c, "gate", GATE_LINES.size)]

    /** one sarcastic sentence for the Hunter's Path study reminder (the quest list follows it) */
    fun questLine(c: Context, q: Int): String {
        val (t, b) = QUEST_LINES[pick(c, QUESTS, QUEST_LINES.size)]
        val qs = "$q quest${if (q > 1) "s" else ""}"
        return "$t. ${b.replace("{q}", qs)}".replace("!.", "!")
    }
}
