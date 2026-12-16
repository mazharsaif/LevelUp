package de.com.levelup.core

import kotlin.math.max
import kotlin.math.min

/** Port of app/js/hero.js: the aura (0 → 1 inside each rank) and the rank emblem stages. */
object Hero {
    fun aura(lv: Int): Double {
        val i = stageFor(lv)
        val next = STAGES.getOrNull(i + 1) ?: return 1.0
        return max(0.0, min(1.0, (lv - STAGES[i].second).toDouble() / (next.second - STAGES[i].second)))
    }
    val AURA_NAMES = listOf("Faint", "Awakening", "Rising", "Strong", "Overflowing", "Sovereign")   // one per rank, E → S
    fun auraName(lv: Int): String = AURA_NAMES[stageFor(lv)]
    /** ranks by level: E 1, D 10, C 25, B 45, A 70, S 95+ */
    val STAGES = listOf("E" to 1, "D" to 10, "C" to 25, "B" to 45, "A" to 70, "S" to 95)
    fun stageFor(lv: Int): Int { var s = 0; STAGES.forEachIndexed { i, x -> if (lv >= x.second) s = i }; return s }
    fun rankForLevel(lv: Int) = STAGES[stageFor(lv)].first
    /** the Ranks page text (same for every language course; {lang} = course language) */
    val RANK_INFO = mapOf(
        "E" to ("Newcomer" to "Greet people, say goodbye, spell your name and count to 20."),
        "D" to ("Explorer" to "Introduce yourself: your name, where you're from, your job and your age."),
        "C" to ("Speaker" to "Talk about your family and your day, and tell the time."),
        "B" to ("Traveller" to "Shop, order food and drink, and ask what things cost."),
        "A" to ("Local" to "Make appointments, ask the way and fill in a simple form."),
        "S" to ("A1 Master" to "All of A1 learned and remembered: ready for the {lang} A1 exam."),
    )
    val RANK_COLOR = mapOf("E" to 0xFF8A9BB5, "D" to 0xFF57E3A0, "C" to 0xFFFF9F43, "B" to 0xFFB48CFF, "A" to 0xFFFF6B8A, "S" to 0xFFFFE066)
}
