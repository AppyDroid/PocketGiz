<!--
Copyright (C) 2026 AppyDroid Development (PocketGiz)
Copyright (C) 2026 PocketHLE Emulator Project
SPDX-License-Identifier: Apache-2.0 OR MIT
-->

# PocketGiz

<p align="center">
  <img src="./frontends/pocket-android/app/src/main/ic_launcher-playstore.png" width="18%" alt="PocketGiz logo" />
</p>

<p align="center">
  An Android-focused Gizmondo and Windows CE emulator featuring a custom WebView <strong>GTShell</strong> frontend, forked from <a href="https://github.com/j92580498-max/PocketHLE">PocketHLE</a>.
</p>

<p align="center">
  <a href="https://sites.google.com/view/pocketgiz/home">
    <img src="https://img.shields.io/badge/Website-PocketGiz%20%26%20Patcher-00A86B?style=for-the-badge&logo=googlechrome&logoColor=white" alt="PocketGiz Official Website" />
  </a>
  <a href="https://www.reddit.com/r/PocketGiz/">
    <img src="https://img.shields.io/badge/Reddit-Join%20Community-FF4500?style=for-the-badge&logo=reddit&logoColor=white" alt="PocketGiz Reddit Community" />
  </a>
</p>

<p align="center">
  <strong>Visit the <a href="https://sites.google.com/view/pocketgiz/home">PocketGiz website</a> for the Game Patcher utility, setup guides, and releases, or join the Reddit community for compatibility reports and homebrew discussion.</strong>
</p>

---

> [!NOTE]
> **PocketGiz** is an Android-first fork of [PocketHLE](https://github.com/j92580498-max/PocketHLE). It targets native ARM Windows CE / Gizmondo executables and `.CAB` archives using high-level emulation (HLE) paired with a custom Android launcher and WebView GTShell interface. Compatibility, performance, and input behavior vary by title and device.

> [!WARNING]
> PocketGiz is developed for preservation, research, and educational purposes. It does not include copyrighted Microsoft system files, Gizmondo firmware, or retail game assets. Use only legally obtained game copies and homebrew.

## What's New in PocketGiz

Compared to upstream PocketHLE, PocketGiz adds an Android-tailored interface, shell layer, and compatibility tooling:

* **WebView GTShell Interface (`frontends/pocket-android/app/src/main/assets/www/`):**
  * Custom `parser.js` shell engine recreating the classic Gizmondo TAT menu workflow with selectable skin sets (`Blue Steel`, `Contrasto`, `Green Aluminia`, `Red Steel`, `Redhot Iron`, and `Violet Steel`).
  * Integrated Homebrew browser and launcher (`flash_disk/Homebrew`) alongside standard game library management.
  * Smart Adds media, trailer, and update notification system are still in development, in it's place for now is a Gist powered community notifications board.
* **Game Patcher Utility & Compatibility Fixes:**
  * Companion **PocketGiz Patcher** utility (available on the [PocketGiz website](https://sites.google.com/view/pocketgiz/home)) and documented game patches (`PATCH-NOTES.txt`, `patch-files.txt`) to address retail binary quirks, save paths, and hardware checks across Gizmondo titles.
* **Overhauled Android Frontend & Controls (`com.appydroid.pocketgiz`):**
  * Portrait library with SD card tiles, custom cover artwork, game renaming, and global/per-game configuration screens.
  * Tunable on-screen D-pad (`TouchDpad.kt`), customizable button mappings (`ControlTuning.kt`, `InputBindings.kt`), full Gizmondo function keys, and external Bluetooth/USB gamepad support.
  * Android host implementations for Bluetooth/RFCOMM, Camera, GPS, Internet/GPRS, Battery status, and Vibration.
* **Graphics & Audio Pipeline:**
  * OpenGL ES reconstruction and SMAA post-processing shaders (`assets/shaders/`).
  * Dedicated Android audio resampling (`AudioResampler.kt`) for smoother playback across mobile hardware.
* **Core & JNI Adjustments:**
  * Updated Android JNI bridge (`frontends/pocket-android-jni`) and targeted compatibility updates across `pocket-cpu`, `pocket-gles`, `pocket-kernel`, `pocket-library`, and `pocket-winceapi`.

## Architecture

Instead of full low-level hardware virtualization, PocketGiz loads native ARM Windows CE / Gizmondo executables, executes guest instructions via the Unicorn Engine backend, and intercepts Windows CE system calls in Rust:

```
+----------------+    +----------------+    +------------------------+
| pocket-cli     |    | pocket-desktop |    | pocket-android         |
| CLI / captures |    | egui launcher  |    | Kotlin + JNI + GTShell |
+--------+-------+    +--------+-------+    +-----------+------------+
         \                     |                       /
          \                    |                      /
           +-------------------+---------------------+
                               |
                      +--------v--------+
                      |   pocket-core   |
                      | Emulator / VFS  |
                      +--------+--------+
                               |
          +--------------------+--------------------+
          |                    |                    |
  +-------v-------+    +-------v--------+   +-------v--------+
  | pocket-cab    |    | pocket-pe      |   | pocket-library |
  | CAB installer |    | ARM/MIPS PE    |   | game database  |
  +---------------+    +----------------+   +----------------+
                               |
                      +--------v--------+
                      | pocket-kernel   |
                      | process / GDI   |
                      | HLE dispatch    |
                      +--------+--------+
                               |
                  +------------+------------+
                  |                         |
          +-------v-------+         +-------v--------+
          | pocket-cpu    |         | pocket-winceapi |
          | stub/Unicorn  |         | coredll/gx/hss  |
          +---------------+         +----------------+
```

## Building from Source

### Android (Primary Target)

Compiled `.so` native libraries (`jniLibs/`) and release signing keys are excluded from version control. Follow [docs/ANDROID-BUILD.md](docs/ANDROID-BUILD.md) for prerequisite versions (JDK 17, Rust 1.90+, Android SDK 35, and NDK r28c):

1. **Compile the Rust JNI libraries (`arm64-v8a` and `armeabi-v7a`):**
   ```bash
   bash tools/build-android-native.sh 4
   ```
   This builds `libpockethle_jni.so` and places it into `frontends/pocket-android/app/src/main/jniLibs/`.

2. **Build the APK or open in Android Studio:**
   ```bash
   bash tools/build-android-apk.sh
   ```
   Or open `frontends/pocket-android` directly in Android Studio, let Gradle sync, and build a debug or release APK/AAB.

   #warning!! 
   Configuration: The Android frontend has been configured to propery align for Google play policy verification, and 16kb paging compatable and android sdk level 36.
   The project ouputs to packagename space com.appydroid.pocketgiz, Configure this if you wish to build your own App, Since this is already available on Google play your android device will likely reject the install as the Sign key
   is registered to this package name already. the result will Android OS Will prompt you to install from the legitmate source on google playstore. https://play.google.com/store/apps/details?id=com.appydroid.pocketgiz

### Desktop & CLI (Linux / Windows)

```bash
# Build workspace and Unicorn ARM CPU backend
cargo build --release --workspace
cargo build --release -p pocket-cli --features unicorn
cargo build --release -p pocket-desktop --features unicorn
```

## Legal Notice & License

PocketGiz does not contain or distribute copyrighted Microsoft system DLLs, Gizmondo ROM/firmware dumps, or commercial game assets. The Windows CE API layer is a clean-room reimplementation based on documented API behavior and ordinal data. Users are responsible for supplying legally obtained software and archives.

PocketGiz retains the upstream dual license under **[Apache-2.0](LICENSE-APACHE) OR [MIT](LICENSE-MIT)**, at your option.

## Credits & Upstream

* **[PocketHLE](https://github.com/j92580498-max/PocketHLE)** — Upstream high-level Windows CE / Gizmondo emulator core and architecture.
* **[touchHLE](https://github.com/touchHLE/touchHLE)** & **[EKA2L1](https://github.com/EKA2L1/EKA2L1)** — High-level mobile emulation design inspiration.
* **[j2me-loader](https://github.com/nikita36078/j2me-loader)** — Mobile library and launcher UX inspiration.
* **Community Testers & Contributors** — Everyone testing builds, reporting compatibility results, and creating media and homebrew for PocketGiz.
