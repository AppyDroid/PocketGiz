plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.appydroid.pocketgiz"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.appydroid.pocketgiz"
        minSdk = 28
        targetSdk = 36
<<<<<<< HEAD
        versionCode = 31
        versionName = "4.0"
=======
        versionCode = 32
        versionName = "4.1"
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)

        ndk {
            abiFilters += listOf("arm64-v8a", "armeabi-v7a")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")

            // Packages the native debug symbols for the Play Console
            ndk {
                debugSymbolLevel = "SYMBOL_TABLE"
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.9.0")
    implementation("androidx.fragment:fragment-ktx:1.7.1")
    implementation("androidx.recyclerview:recyclerview:1.3.2")
    implementation("androidx.preference:preference-ktx:1.2.1")
    implementation("androidx.constraintlayout:constraintlayout:2.1.4")
    implementation("com.google.android.material:material:1.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.0")
    implementation("org.json:json:20240303")
    implementation("androidx.core:core-splashscreen:1.0.1")
}

val verifyNativeLibraries by tasks.registering {
    doLast {
        for (abi in listOf("arm64-v8a", "armeabi-v7a")) {
            val libFile = file("src/main/jniLibs/$abi/libpockethle_jni.so")
            if (!libFile.isFile) {
                println("Warning: Missing $abi native bridge. Continuing build in safe mode...")
            }
        }
    }
}

tasks.matching { it.name == "preBuild" }.configureEach {
    dependsOn(verifyNativeLibraries)
}