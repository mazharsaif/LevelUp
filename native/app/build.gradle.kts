plugins {
    id("com.android.application")
    id("com.google.gms.google-services")          // reads app/google-services.json
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")   // Jetpack Glance (home-screen widgets) is written in Compose
}

android {
    namespace = "de.com.levelup.app"
    compileSdk = 36

    defaultConfig {
        // same id as the TWA in android/, so a signed release can later install over it
        applicationId = "de.com.levelup.app"
        minSdk = 24
        targetSdk = 36
        versionCode = (project.findProperty("lu.versionCode") as String?)?.toInt() ?: 1
        versionName = (project.findProperty("lu.versionName") as String?) ?: "2026.12.10"
        buildConfigField("String", "SERVER_URL", "\"https://levelrise.org\"")
        manifestPlaceholders["appLabel"] = "LevelUp"
        manifestPlaceholders["cleartext"] = "false"
    }

    // Two ways to get the app, each with its own update code (src/<flavor>/.../AppUpdate.kt):
    // direct = the APK from levelrise.org, updates itself; play = Google Play, updates only through Google Play.
    flavorDimensions += "store"
    productFlavors {
        create("direct") { dimension = "store"; isDefault = true }
        create("play") { dimension = "store"; applicationId = "com.LevelUp.myapp" }
    }

    buildTypes {
        debug {
            // installs next to the current app; talks to the local test server from the emulator (10.0.2.2 = the Mac)
            applicationIdSuffix = ".dev"
            versionNameSuffix = "-dev"
            buildConfigField("String", "SERVER_URL", "\"" + (project.findProperty("levelup.server") ?: "http://10.0.2.2:8899") + "\"")
            manifestPlaceholders["appLabel"] = "LevelUp dev"
            manifestPlaceholders["cleartext"] = "true"
        }
        release {
            isMinifyEnabled = false
            manifestPlaceholders["appLabel"] = "LevelUp"
        }
    }

    buildFeatures { buildConfig = true; compose = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
        isCoreLibraryDesugaringEnabled = true      // java.time on Android 7
    }
    kotlinOptions { jvmTarget = "17" }
    packaging { resources { excludes += setOf("META-INF/*.kotlin_module", "META-INF/versions/9/previous-compilation-data.bin") } }
}

androidComponents {
    // Keep .native on direct release builds so existing sideloaded APK users can update in place; Play uses com.LevelUp.myapp.
    onVariants(selector().withFlavor("store" to "direct").withBuildType("release")) { variant ->
        variant.applicationId.set("de.com.levelup.app.native")
    }
}


dependencies {
    implementation(project(":core"))   // ported store/sync logic: for widgets, reminders and alarms later
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.5")
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.webkit:webkit:1.13.0")
    // home-screen widgets (app/src/main/java/.../widget, designs in docs/design/widgets)
    implementation("androidx.glance:glance-appwidget:1.1.1")
    implementation("androidx.work:work-runtime-ktx:2.9.1")   // party-gate nudges checked in the background
    implementation(platform("com.google.firebase:firebase-bom:33.16.0"))
    implementation("com.google.firebase:firebase-messaging")   // party-gate nudges at once (Push.kt)
    "playImplementation"("com.google.android.play:app-update:2.1.0")   // Google Play's in-app update popup
    implementation("androidx.fragment:fragment:1.8.6")   // newer than the one Firebase and Play bring (lint needs 1.3+)
}
