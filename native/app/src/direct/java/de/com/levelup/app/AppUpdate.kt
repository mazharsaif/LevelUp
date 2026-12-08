package de.com.levelup.app

import android.content.Intent
import android.net.Uri

/** Updates for the APK from levelrise.org (Updater.kt). The play build has its own AppUpdate with the same functions. */
class AppUpdate(private val a: MainActivity, private val changed: () -> Unit) {
    val channel = "direct"

    /** call in onCreate */
    fun start() {
        runCatching { UpdateWorker.schedule(a) }
        Updater.onChange = changed
        Updater.checkInBackground(a)
    }

    fun resumed() { Updater.resumed(); changed() }
    fun state(): String = Updater.state(a)
    fun check() = Updater.checkInBackground(a)

    /** "Update now": Android first needs "Install unknown apps" allowed for LevelUp (once) */
    fun install() {
        if (Updater.allowed(a)) return Updater.install(a)
        a.toast("Allow LevelUp to install apps, go back, then tap Update now again")
        runCatching { a.startActivity(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${a.packageName}"))) }
            .onFailure { a.toast("Open Settings › Apps › LevelUp › Install unknown apps") }
    }

    fun destroy() { Updater.onChange = null }
}
