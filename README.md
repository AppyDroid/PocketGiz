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
  An Android Gizmondo and Windows CE emulator featuring a reconstructed WebView <strong>GTShell</strong> runtime and interpreter, built on top of the <a href="https://github.com/j92580498-max/PocketHLE">PocketHLE</a> emulation core.
</p>

<p align="center">
  <a href="https://sites.google.com/view/pocketgiz/home">
    <img src="https://img.shields.io/badge/Website-PocketGiz%20%26%20Patcher-00A86B?style=for-the-badge&logo=googlechrome&logoColor=white" alt="PocketGiz Official Website" />
  </a>
  <a href="https://www.reddit.com/r/ProjectGizmondo/">
    <img src="https://img.shields.io/badge/Reddit-Join%20Community-FF4500?style=for-the-badge&logo=reddit&logoColor=white" alt="ProjectGizmondo Reddit Community" />
  </a>
</p>

<p align="center">
  <strong>Visit the <a href="https://sites.google.com/view/pocketgiz/home">PocketGiz website</a> for the Game Patcher utility, setup guides, and releases, or join the <a href="https://www.reddit.com/r/ProjectGizmondo/">Reddit community</a> for compatibility reports and homebrew discussion.</strong>
</p>

---

> [!NOTE]
> **PocketGiz** is an Android-first fork of [PocketHLE](https://github.com/j92580498-max/PocketHLE). It combines PocketHLE's high-level Windows CE / ARM emulation engine with a custom Android frontend, hardware bridges, homebrew ecosystem, and a standalone WebView **GTShell** runtime and interpreter. Designed for Android phones, tablets, and dedicated Android gaming handhelds, PocketGiz supports physical controllers and no-touch console workflows while compatibility, performance, and input behavior vary by title and device. Android focuses on Gizmondo Binaries only, Pce Titles may work, but not supported.

> [!WARNING]
> PocketGiz is developed for preservation, research, and educational purposes. It does not include copyrighted Microsoft system files, Gizmondo ROM/firmware dumps, or retail game assets. Use only legally obtained game copies and homebrew.

## Project Identity: Core vs. Frontend

PocketGiz separates low-level game execution from the handheld user experience:

1. **What PocketGiz Is:** An Android Gizmondo emulator for phones, tablets, and gaming handhelds offering both a modern game library and a standalone, skinnable **GTShell** runtime and interpreter modeled after the original Gizmondo operating environment.
2. **What AppyDroid Built:** The `com.appydroid.pocketgiz` Android frontend, Kotlin `NativeBridge` hardware integrations, the custom GTShell runtime and JavaScript/TAT XML UI interpreter (`parser.js`), the HTML5/ZIP Homebrew ecosystem with automatic viewport scaling, OpenGL ES post-processing shaders, and the companion **PocketGiz Patcher** utility.
3. **What It Inherits:** The upstream [PocketHLE](https://github.com/j92580498-max/PocketHLE) Rust workspace (`pocket-core`, `pocket-cpu`, `pocket-kernel`, `pocket-winceapi`, `pocket-gles`, `pocket-cab`, `pocket-pe`, and `pocket-library`) responsible for ARM/Unicorn execution and Windows CE API high-level emulation.

## Architecture

### PocketGiz Android & GTShell Stack

Unlike the desktop CLI and `egui` frontends, PocketGiz layers a WebView shell runtime and Android hardware host bridges over the Rust JNI runtime:

```
+-------------------------------------------------------------------+
|                      GTShell WebView Runtime                      |
|  HTML · CSS · parser.js · TAT XML · GIF · BMP · Gizmondo Fonts    |
+---------------------------------+---------------------------------+
                                  |  JavaScript <-> Kotlin IPC
+---------------------------------v---------------------------------+
|                       Native Android Bridge                       |
|  Kotlin · NativeBridge · Full Scope · Gamepad · VFS · Cam/GPS/BT |
+---------------------------------+---------------------------------+
                                  |  JNI Boundary
+---------------------------------v---------------------------------+
|                        Emulation Backend                          |
|      Rust · Unicorn ARM · Windows CE HLE APIs · OpenGL ES         |
+-------------------------------------------------------------------+
```

For a technical breakdown of how `parser.js`, TAT XML layouts, `.lang` tables, and `flash_disk` / `flash_disk2` assets interact, see **[docs/GTSHELL-ARCHITECTURE.md](docs/GTSHELL-ARCHITECTURE.md)**.

### Core Emulation Engine (Inherited from PocketHLE)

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

## Implementation Fidelity: Native HLE vs. Reconstructed vs. Simulated

Because PocketGiz pairs binary game emulation with a reconstructed shell runtime, different subsystems operate at different abstraction levels:

| Subsystem | Implementation Mode | How It Works in PocketGiz |
| :--- | :--- | :--- |
| **Retail Games & `.CAB` Apps** | **Native ARM + WinCE HLE** | Guest ARM binaries execute via Unicorn Engine with Rust HLE thunks for `coredll`, `aygshell`, `gx`, `ddraw`, `gles`, and audio. |
| **GPS, Camera, BT, Vibration & Net** | **Native Android Bridge** | Guest API calls and shell utilities route through Kotlin host services (`GpsHost`, `CameraHost`, `BluetoothHost`, `RfcommHost`, `VibrationHost`, `InternetHost`). |
| **GTShell Menus & Skin Runtime** | **Reconstructed Runtime (JS + TAT)** | Driven by `parser.js` as a standalone shell runtime and XML UI interpreter using authentic TAT XML layouts, `.lang` strings, fonts, and GIF/BMP artwork with pre-cached icon animations. |
| **Messaging (SMS / MMS / Email)** | **Simulated Shell UI** | Recreates the original Gizmondo inbox/outbox/compose workflow and local `.sms` storage inside GTShell without binding to Android's carrier SMS stack. |
| **Homebrew Games & Apps** | **HTML5 / WebView Runtime** | Installed from `.zip` packages into `flash_disk/Homebrew/`, automatically scaled across display modes, and launched inside the shell container via `homebrew.json` metadata. |
| **Smart Adds** | **Reconstructed + Remote Feed** | Uses original TAT Smart Adds assets paired with a lightweight JSON feed architecture for release notes, trailers, and community updates. |

## What's New in PocketGiz

- **3-Mode Full Scope Display & Fractional Scaling (`GameActivity.kt`, `DisplayGeometry.kt`, `AndroidFrameRenderer.kt`, `SettingsActivity.kt`):**
  - Cycles through **Standard**, **Enlarged**, and **Full Scope** (handheld fullscreen) with a tap-to-reveal auto-hiding HUD pill, **Default screen mode** preference, and **Stretch Full Scope to widescreen** option.
  - Supports edge-to-edge scaling on 4:3 panels, 100% vertical height scaling on widescreen/800p/1080p displays, synchronized WebView viewport resizing to prevent 1-frame crop flashes, and non-queueing mode toasts.
- **No-Touch Handheld & Gamepad Navigation (`MainActivity.kt`, `GameAdapter.kt`, `GameActivity.kt`, `InputBindings.kt`, `AndroidManifest.xml`):**
  - Full D-Pad and left analog stick navigation across the main library grid (`#5AB2FF` focus highlight and card lift, `A / Enter` to launch, `X / Y / Menu` for card actions, `Start` for Settings, `Select` to import) and inside GTShell menus via `dispatchGenericMotionEvent()`.
  - Built-in controller chords (**Select + Start** to cycle screen modes; **Select + B** to exit games and Homebrew titles back to GTShell), `OnBackPressedDispatcher` (`targetSdk 36`) support, `android.hardware.gamepad` declaration, `fullUser` orientation support, and controller hot-plug stability.
- **Reconstructed WebView GTShell Runtime (`frontends/pocket-android/app/src/main/assets/www/`):**
  - Custom `parser.js` shell runtime and XML UI interpreter supporting six selectable TAT skin themes (`Blue Steel`, `Contrasto`, `Green Aluminia`, `Red Steel`, `Redhot Iron`, and `Violet Steel`) with multi-language `.lang` files and original Gizmondo fonts (`ENER*.TTF`, `GizmondoFont.ttf`).
  - Pre-caches TAT/XML theme transition animations and chroma-keyed icons during the boot splash and skin switches for zero-flicker synchronous playback.
  - Built-in web browser (`browser.html`) and GPS utilities (`whereami.html`, `findnearest.html`).
- **Homebrew Manager & Universal HTML5 Auto-Fit (`flash_disk/Homebrew/`, `GameActivity.kt`):**
  - Supports importing `.zip` homebrew packages, managing installed titles via the on-device Homebrew Manager, and launching self-contained HTML5 titles (`<Title>/<Title>.html` + `.bmp` icon + `assets/`) registered in `homebrew.json`.
  - Automatically normalizes viewports and `<canvas>` / DOM scaling on load so Homebrew titles fill Standard, Enlarged, and Full Scope viewports cleanly.
- **Smart Adds Update & other Systems:**
  - Replaces the defunct Gizmondo ad network with an opt-in, Gist-compatible remote JSON feed system (`mySmartAdds/`) to deliver emulator update alerts, trailers, and homebrew highlights.
  - Adds GPS & Web Services, This was never included on the retail Gizmondo's Instead there was a browser which didn't work, Reconstructed Where am i, Find nearest, and modern web browser.
- **Game Patcher Utility & Compatibility Fixes:**
  - Companion **PocketGiz Patcher** tool (available on the [PocketGiz website](https://sites.google.com/view/pocketgiz/home)) alongside documented binary patches (`PATCH-NOTES.txt`, `patch-files.txt`) for retail save paths, hardware checks, and startup quirks.
- **Android Launcher, Controls & Shaders (`com.appydroid.pocketgiz`):**
  - Game library with card tiles, cover artwork, rename support, and global/per-game settings, fetches native preview.bmp files, sticker.png or executable image fallback.
  - Tunable on-screen D-pad (`TouchDpad.kt`), customizable button mappings (`ControlTuning.kt`, `InputBindings.kt`), full Gizmondo function keys, and external gamepad support.
  - OpenGL ES reconstruction and SMAA post-processing shaders (`assets/shaders/`) plus Android audio resampling (`AudioResampler.kt`).

## Building from Source

### Android

Prebuilt native `.so` libraries (`jniLibs/`) and release signing keystores are excluded from version control. See **[docs/ANDROID-BUILD.md](docs/ANDROID-BUILD.md)** for full environment prerequisites (JDK 17, Rust 1.90+, Android SDK 35/36, and NDK r28c) 16kb paging aligned for Google play policies.

1. **Build the native Rust JNI libraries (`arm64-v8a` and `armeabi-v7a`):**
   ```bash
   bash tools/build-android-native.sh 4
   ```
   This compiles `libpockethle_jni.so` into `frontends/pocket-android/app/src/main/jniLibs/`.

2. **Build the APK or open in Android Studio:**
   ```bash
   bash tools/build-android-apk.sh
   ```
   Alternatively, open `frontends/pocket-android` in Android Studio, allow Gradle sync, and build a debug or release APK/AAB.

### Desktop & CLI (Linux / Windows)

```bash
cargo build --release --workspace
cargo build --release -p pocket-cli --features unicorn
cargo build --release -p pocket-desktop --features unicorn
```

## Documentation
- Docs to support the Parser.js xml reconstruction will be provided soon! 
- **[docs/ANDROID-BUILD.md](docs/ANDROID-BUILD.md)** — Step-by-step Android NDK, Rust, and Gradle build instructions.

## About PocketGiz
PocketGiz brings a streamlined, plug-and-play Gizmondo experience to Android. Built for phones, tablets, and gaming handhelds alike, its dual-interface design pairs an authentic retro shell runtime with modern, easy-to-use native emulator settings and full controller support.
Designed from the ground up to avoid copyright and store-ban issues, PocketGiz contains no proprietary binaries or Microsoft executables. Instead, its near 1:1 GT Shell UI is a clean-room runtime and interpreter built using reverse-engineered XML and TAT interface assets, archival YouTube footage, and native Android hardware hooks.

## Legal Notice & License

PocketGiz does not contain or distribute copyrighted Microsoft system DLLs, Gizmondo ROM/firmware dumps, or commercial game assets. The Windows CE API layer is a clean-room reimplementation based on documented API behavior and ordinal data. Users are responsible for supplying legally obtained software and archives.

PocketGiz retains the upstream dual license under **[Apache-2.0](LICENSE-APACHE) OR [MIT](LICENSE-MIT)**, at your option.

## Credits

- **AppyDroid Development** — PocketGiz Android frontend (`com.appydroid.pocketgiz`), Kotlin hardware bridges, custom WebView GTShell runtime and interpreter (`parser.js`), Homebrew launcher ecosystem, shaders, and the PocketGiz Patcher utility.
- **[PocketHLE](https://github.com/j92580498-max/PocketHLE)** — Upstream high-level Windows CE / Gizmondo emulator core, ARM/Unicorn runner, and WinCE HLE architecture.
- **[touchHLE](https://github.com/touchHLE/touchHLE)** & **[EKA2L1](https://github.com/EKA2L1/EKA2L1)** — High-level mobile emulation design inspiration.
- **[j2me-loader](https://github.com/nikita36078/j2me-loader)** — Mobile library and launcher UX inspiration.
- **Community Testers & Contributors** — Everyone testing builds, reporting compatibility results, and creating media and homebrew for PocketGiz.
