package de.com.levelup.app

import android.content.Context
import android.webkit.CookieManager
import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import de.com.levelup.app.widget.NudgeWorker
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/**
 * Firebase push. The app sends its device token to the server with the app's login cookie (POST /api/push/token).
 * The server ties it to that login session, so a log-out stops push.
 */
object Push {
    private const val DAY = 24 * 60 * 60 * 1000L

    /** safe to call often: it sends only when the token or the login changed, or once a day */
    fun register(c: Context) {
        val app = c.applicationContext
        // a phone without Google Play services has no token: NudgeWorker polling still works there
        runCatching { FirebaseMessaging.getInstance().token.addOnSuccessListener { send(app, it) } }
    }

    fun send(app: Context, token: String) {
        val cookie = runCatching { CookieManager.getInstance().getCookie(BuildConfig.SERVER_URL) }.getOrNull() ?: return
        if ("lu_session=" !in cookie) return
        val p = app.getSharedPreferences("levelup.push", Context.MODE_PRIVATE)
        val key = "$token $cookie".hashCode()
        if (p.getInt("key", 0) == key && System.currentTimeMillis() - p.getLong("at", 0) < DAY) return
        thread {
            runCatching {
                val con = (URL("${BuildConfig.SERVER_URL}/api/push/token").openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"; doOutput = true; connectTimeout = 10000; readTimeout = 10000
                    setRequestProperty("Cookie", cookie); setRequestProperty("Content-Type", "application/json")
                }
                con.outputStream.use { it.write(JSONObject().put("token", token).toString().toByteArray()) }
                if (con.responseCode == 200) p.edit().putInt("key", key).putLong("at", System.currentTimeMillis()).apply()
            }
        }
    }
}

class PushService : FirebaseMessagingService() {
    override fun onNewToken(token: String) = Push.send(applicationContext, token)

    override fun onMessageReceived(message: RemoteMessage) {
        if (message.data["type"] == "nudge") NudgeWorker.show(applicationContext, JSONObject(message.data as Map<*, *>))
    }
}
