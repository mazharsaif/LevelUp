package de.com.levelup.app

import android.app.KeyguardManager
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import de.com.levelup.app.widget.Go
import de.com.levelup.app.widget.Reminders
import java.time.LocalTime
import java.time.format.DateTimeFormatter

/**
 * The full-screen alarm for reminders with style "alarm" (also over the lock screen). The ringing sound belongs to the
 * notification (FLAG_INSISTENT), so every button cancels that notification, which stops the sound.
 */
class AlarmActivity : ComponentActivity() {
    private val remId by lazy { intent.getStringExtra("id").orEmpty() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true) }
        else @Suppress("DEPRECATION") window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val dp = resources.displayMetrics.density
        fun btn(label: String, fill: Int, ink: Int, onTap: () -> Unit) = Button(this).apply {
            text = label; isAllCaps = false; textSize = 18f; setTextColor(ink); typeface = Typeface.DEFAULT_BOLD
            background = GradientDrawable().apply { setColor(fill); cornerRadius = 14 * dp }
            setOnClickListener { onTap() }
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, (56 * dp).toInt()).apply { topMargin = (12 * dp).toInt() }
        }
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER
            setBackgroundColor(0xFF04060C.toInt()); setPadding((28 * dp).toInt(), (28 * dp).toInt(), (28 * dp).toInt(), (28 * dp).toInt())
            addView(TextView(context).apply {
                text = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm")); textSize = 64f; setTextColor(0xFFDBEAFF.toInt())
                typeface = Typeface.DEFAULT_BOLD; gravity = Gravity.CENTER
            })
            addView(TextView(context).apply {
                text = intent.getStringExtra("title").orEmpty(); textSize = 24f; setTextColor(0xFFFFFFFF.toInt()); typeface = Typeface.DEFAULT_BOLD
                gravity = Gravity.CENTER; setPadding(0, (16 * dp).toInt(), 0, (6 * dp).toInt())
            })
            addView(TextView(context).apply {
                text = intent.getStringExtra("text").orEmpty(); textSize = 16f; setTextColor(0xFF9FB4D3.toInt()); gravity = Gravity.CENTER
                setPadding(0, 0, 0, (28 * dp).toInt())
            })
            addView(btn("Open LevelUp", 0xFF2F8CFF.toInt(), 0xFFFFFFFF.toInt()) {
                Reminders.cancelNote(this@AlarmActivity, remId)
                // over the lock screen, ask to unlock first; the app opens after that
                val km = getSystemService(KeyguardManager::class.java)
                if (Build.VERSION.SDK_INT >= 26 && km?.isKeyguardLocked == true) km.requestDismissKeyguard(this@AlarmActivity, null)
                startActivity(Go.intent(this@AlarmActivity, intent.getStringExtra("route") ?: "home")); finish()
            })
            addView(btn("Snooze ${Reminders.SNOOZE_MIN} min", 0xFF1B2433.toInt(), 0xFFDBEAFF.toInt()) { Reminders.snooze(this@AlarmActivity, remId); finish() })
            addView(btn("Stop", 0xFF1B2433.toInt(), 0xFFDBEAFF.toInt()) { Reminders.cancelNote(this@AlarmActivity, remId); finish() })
        }
        setContentView(root)
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding((28 * dp).toInt(), b.top + (28 * dp).toInt(), (28 * dp).toInt(), b.bottom + (28 * dp).toInt()); insets
        }
        // back does not stop the alarm by accident: the learner picks Stop, Snooze or Open
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) { override fun handleOnBackPressed() {} })
    }
}
