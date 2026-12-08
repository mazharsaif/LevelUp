package de.com.levelup.app

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.util.Log
import androidx.core.content.pm.PackageInfoCompat
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.TimeUnit
import kotlin.concurrent.thread

/**
 * App updates (the app is not on Google Play). When download/native.json on the server names a newer version, the APK
 * is downloaded in the background and checked (SHA-256, package name, version). The page then shows "Update now",
 * which installs it with Android's PackageInstaller. Android itself only accepts an APK signed with the same key.
 * Android may still ask the learner to confirm. The page reads [state] through the bridge; [onChange] tells it to look again.
 */
object Updater {
    private const val TAG = "LevelUpUpdate"
    private const val MAX_BYTES = 100L * 1024 * 1024

    /** set by the activity while it is alive: something changed, the page should read [state] again */
    @Volatile var onChange: (() -> Unit)? = null
    @Volatile private var downloading = false
    @Volatile private var installing = false

    private fun prefs(c: Context) = c.getSharedPreferences("levelup.update", Context.MODE_PRIVATE)
    private fun dir(c: Context) = File(c.filesDir, "update")
    private fun apk(c: Context, code: Long) = File(dir(c), "$code.apk")

    /** {state: none | downloading | ready | installing | error, versionCode, error} */
    fun state(c: Context): String {
        val p = prefs(c)
        val code = p.getLong("code", 0)
        val error = p.getString("error", "") ?: ""
        val s = when {
            installing -> "installing"
            downloading -> "downloading"
            error.isNotBlank() -> "error"
            code > BuildConfig.VERSION_CODE && apk(c, code).isFile -> "ready"
            else -> "none"
        }
        return JSONObject().put("state", s).put("versionCode", code).put("error", error).toString()
    }

    private fun fail(c: Context, why: String) {
        Log.w(TAG, why)
        prefs(c).edit().putString("error", why).apply()
    }

    fun checkInBackground(c: Context) { val app = c.applicationContext; thread { fetch(app) } }

    /** downloads the published version if it is newer and not here yet. Blocks: call off the main thread. */
    @Synchronized
    fun fetch(c: Context) {
        try {
            val info = JSONObject(open("${BuildConfig.SERVER_URL}/download/native.json").inputStream.bufferedReader().use { it.readText() })
            val code = info.optLong("versionCode")
            if (code <= BuildConfig.VERSION_CODE) { dir(c).deleteRecursively(); prefs(c).edit().clear().apply(); return }
            val sha = info.optString("sha256").lowercase()
            if (sha.length != 64) return fail(c, "no checksum published")
            val file = apk(c, code)
            if (!file.isFile || sha256(file) != sha) {
                downloading = true
                prefs(c).edit().putLong("code", code).remove("error").apply()
                onChange?.invoke()
                dir(c).deleteRecursively(); dir(c).mkdirs()
                val part = File(dir(c), "$code.part")
                // only from our own server, whatever the file says
                val url = URL(URL("${BuildConfig.SERVER_URL}/"), info.optString("url", "download/levelup-native.apk"))
                if (url.host != URL(BuildConfig.SERVER_URL).host) return fail(c, "download address is not our server")
                open(url.toString()).inputStream.use { input ->
                    part.outputStream().use { out ->
                        val buf = ByteArray(64 * 1024); var total = 0L
                        while (true) {
                            val n = input.read(buf); if (n < 0) break
                            total += n; check(total <= MAX_BYTES) { "file too large" }
                            out.write(buf, 0, n)
                        }
                    }
                }
                if (sha256(part) != sha) { part.delete(); return fail(c, "checksum does not match") }
                val pkg = c.packageManager.getPackageArchiveInfo(part.path, 0)
                if (pkg == null || pkg.packageName != c.packageName || PackageInfoCompat.getLongVersionCode(pkg) != code) {
                    part.delete(); return fail(c, "file is not this app's version $code")
                }
                check(part.renameTo(file)) { "can't save the file" }
            }
            prefs(c).edit().putLong("code", code).remove("error").apply()
        } catch (e: Exception) {
            fail(c, "download failed: ${e.message}")
        } finally {
            downloading = false
            onChange?.invoke()
        }
    }

    private fun open(url: String): HttpURLConnection {
        val con = URL(url).openConnection() as HttpURLConnection
        con.connectTimeout = 15000; con.readTimeout = 30000; con.useCaches = false
        if (con.responseCode != 200) error("server answered ${con.responseCode}")
        return con
    }

    private fun sha256(f: File): String {
        val md = MessageDigest.getInstance("SHA-256")
        f.inputStream().use { s -> val buf = ByteArray(64 * 1024); while (true) { val n = s.read(buf); if (n < 0) break; md.update(buf, 0, n) } }
        return md.digest().joinToString("") { "%02x".format(it) }
    }

    /** Android's "Install unknown apps" switch for LevelUp (Android 8+); installing needs it */
    fun allowed(c: Context) = Build.VERSION.SDK_INT < 26 || c.packageManager.canRequestPackageInstalls()

    /** hands the downloaded APK to Android. The app closes when the install succeeds. */
    fun install(c: Context) {
        val app = c.applicationContext
        val code = prefs(app).getLong("code", 0)
        val file = apk(app, code)
        if (installing || code <= BuildConfig.VERSION_CODE || !file.isFile) { onChange?.invoke(); return }
        installing = true; onChange?.invoke()
        thread {
            try {
                val installer = app.packageManager.packageInstaller
                val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
                params.setAppPackageName(app.packageName)
                // Android 12+: an app that updates itself may skip the confirmation (Android decides)
                if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
                val id = installer.createSession(params)
                installer.openSession(id).use { session ->
                    session.openWrite("levelup.apk", 0, file.length()).use { out -> file.inputStream().use { it.copyTo(out) }; session.fsync(out) }
                    val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
                    session.commit(PendingIntent.getBroadcast(app, id, Intent(app, UpdateReceiver::class.java), flags).intentSender)
                }
            } catch (e: Exception) {
                installing = false; fail(app, "install failed: ${e.message}"); onChange?.invoke()
            }
        }
    }

    /** the activity is on screen again: a confirmation the learner left without answering no longer blocks "Update now" */
    fun resumed() { installing = false }

    fun installResult(c: Context, status: Int, message: String?) {
        installing = false
        // "Cancel" on Android's dialog is not an error: the file stays ready
        if (status != PackageInstaller.STATUS_SUCCESS && status != PackageInstaller.STATUS_FAILURE_ABORTED) fail(c, "install failed: ${message ?: status}")
        onChange?.invoke()
    }
}

/** PackageInstaller reports here: either "ask the learner" (Android's confirm dialog) or the result */
class UpdateReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        val status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        if (status != PackageInstaller.STATUS_PENDING_USER_ACTION) return Updater.installResult(c, status, i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE))
        @Suppress("DEPRECATION")
        val ask = i.getParcelableExtra<Intent>(Intent.EXTRA_INTENT) ?: return Updater.installResult(c, PackageInstaller.STATUS_FAILURE, "no confirm screen")
        runCatching { c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }.onFailure { Updater.installResult(c, PackageInstaller.STATUS_FAILURE, it.message) }
    }
}

/** looks for a new version a few times a day, also with the app closed */
class UpdateWorker(ctx: Context, params: WorkerParameters) : CoroutineWorker(ctx, params) {
    override suspend fun doWork(): Result = withContext(Dispatchers.IO) { Updater.fetch(applicationContext); Result.success() }

    companion object {
        fun schedule(c: Context) {
            val req = PeriodicWorkRequestBuilder<UpdateWorker>(6, TimeUnit.HOURS)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()).build()
            WorkManager.getInstance(c).enqueueUniquePeriodicWork("app-update", ExistingPeriodicWorkPolicy.KEEP, req)
        }
    }
}
