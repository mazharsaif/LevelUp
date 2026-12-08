package de.com.levelup.app

import android.app.Activity
import android.util.Log
import androidx.activity.result.contract.ActivityResultContracts
import androidx.work.WorkManager
import com.google.android.play.core.appupdate.AppUpdateInfo
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability
import org.json.JSONObject

/**
 * Updates for the Google Play build. Google Play shows its own popup and downloads the new version ("flexible" update:
 * the learner keeps using the app). The page reads [state]: "ready" = restart to finish; "error" = Play knows a new
 * version but the popup or the download failed, so the page offers the Play Store page instead.
 */
class AppUpdate(private val a: MainActivity, private val changed: () -> Unit) {
    val channel = "play"

    private val manager = AppUpdateManagerFactory.create(a.applicationContext)
    @Volatile private var state = "none"        // none | available | downloading | ready | installing | error
    @Volatile private var versionCode = 0
    private var asked = false                   // Google's popup shows by itself once per app start

    private val popup = a.registerForActivityResult(ActivityResultContracts.StartIntentSenderForResult()) { r ->
        // "No thanks" (RESULT_CANCELED) is not an error
        if (r.resultCode != Activity.RESULT_OK && r.resultCode != Activity.RESULT_CANCELED) set("error")
    }

    private val listener = InstallStateUpdatedListener { s ->
        when (s.installStatus()) {
            InstallStatus.PENDING, InstallStatus.DOWNLOADING -> set("downloading")
            InstallStatus.DOWNLOADED -> set("ready")
            InstallStatus.INSTALLING -> set("installing")
            InstallStatus.FAILED -> set("error")
            InstallStatus.CANCELED -> set("available")
        }
    }

    private fun set(s: String) { state = s; changed() }

    /** call in onCreate */
    fun start() {
        // a phone that had the direct APK before may still have its background download job
        runCatching { WorkManager.getInstance(a).cancelUniqueWork("app-update") }
        manager.registerListener(listener)
    }

    fun resumed() = look(ask = !asked)
    fun check() = look(ask = true)

    private fun look(ask: Boolean) {
        manager.appUpdateInfo
            .addOnSuccessListener { info -> found(info, ask) }
            // no Play Store, or the app did not come from it: nothing to offer
            .addOnFailureListener { Log.w("LevelUpUpdate", "Play update check failed: ${it.message}") }
    }

    private fun found(info: AppUpdateInfo, ask: Boolean) {
        versionCode = info.availableVersionCode()
        if (info.installStatus() == InstallStatus.DOWNLOADED) return set("ready")
        if (info.installStatus() == InstallStatus.DOWNLOADING || info.installStatus() == InstallStatus.PENDING) return set("downloading")
        if (info.updateAvailability() != UpdateAvailability.UPDATE_AVAILABLE) return set("none")
        if (!info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)) return set("error")
        if (state != "error") set("available")
        if (!ask) return
        asked = true
        val started = runCatching { manager.startUpdateFlowForResult(info, popup, AppUpdateOptions.defaultOptions(AppUpdateType.FLEXIBLE)) }
        if (!started.getOrDefault(false)) set("error")
    }

    fun state(): String = JSONObject().put("state", state).put("versionCode", versionCode).toString()

    /** restarts the app into the downloaded version */
    fun install() {
        if (state != "ready") return
        set("installing")
        manager.completeUpdate().addOnFailureListener { set("error") }
    }

    fun destroy() { manager.unregisterListener(listener) }
}
