<!--
<<<<<<< HEAD
Copyright (C) 2026 AppyDroid Development (PocketGiz)
=======
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
Copyright (C) 2026 PocketHLE Emulator Project
SPDX-License-Identifier: Apache-2.0 OR MIT
-->

<<<<<<< HEAD
# PocketGiz

<p align="center">
  <img src="./frontends/pocket-android/app/src/main/ic_launcher-playstore.png" width="18%" alt="PocketGiz logo" />
</p>

<p align="center">
  An Android Gizmondo and Windows CE emulator featuring a reconstructed WebView <strong>GTShell</strong> experience, built on top of the <a href="https://github.com/j92580498-max/PocketHLE">PocketHLE</a> emulation core.
</p>

<p align="center">
  <a href="https://sites.google.com/view/pocketgiz/home">
    <img src="https://img.shields.io/badge/Website-PocketGiz%20%26%20Patcher-00A86B?style=for-the-badge&logo=googlechrome&logoColor=white" alt="PocketGiz Official Website" />
  </a>
  <a href="https://www.reddit.com/r/ProjectGizmondo/">
    <img src="https://img.shields.io/badge/Reddit-Join%20Community-FF4500?style=for-the-badge&logo=reddit&logoColor=white" alt="ProjectGizmondo Reddit Community" />
=======
# PocketHLE

<p align="center">
  <img src="./frontends/pocket-desktop/assets/pockethle-logo.png" width="25%" alt="PocketHLE logo" />
</p>

<p align="center">
  A high-level Windows Mobile / Pocket PC / Gizmondo emulator for Linux, Windows and Android.
</p>

<p align="center">
  <a href="https://discord.gg/jDvzctQdFu">
    <img src="https://img.shields.io/badge/Discord-Join%20our%20Community-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Join the PocketHLE Discord community" />
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
  </a>
</p>

<p align="center">
<<<<<<< HEAD
  <strong>Visit the <a href="https://sites.google.com/view/pocketgiz/home">PocketGiz website</a> for the Game Patcher utility, setup guides, and releases, or join the <a href="https://www.reddit.com/r/ProjectGizmondo/">Reddit community</a> for compatibility reports and homebrew discussion.</strong>
</p>

---

> [!NOTE]
> **PocketGiz** is an Android-first fork of [PocketHLE](https://github.com/j92580498-max/PocketHLE). It combines PocketHLE's high-level Windows CE / ARM emulation engine with a custom Android frontend, hardware bridges, homebrew ecosystem, and a standalone WebView **GTShell** launcher. Compatibility, performance, and input behavior vary by title and device. Android focuses on Gizmondo Binaries only, Pce Titles may work, but not supported.

> [!WARNING]
> PocketGiz is developed for preservation, research, and educational purposes. It does not include copyrighted Microsoft system files, Gizmondo ROM/firmware dumps, or retail game assets. Use only legally obtained game copies and homebrew.

## Project Identity: Core vs. Frontend

PocketGiz separates low-level game execution from the handheld user experience:

1. **What PocketGiz Is:** An Android Gizmondo emulator offering both a modern portrait game library and a standalone, skinnable **GTShell** frontend modeled after the original Gizmondo operating environment.
2. **What AppyDroid Built:** The `com.appydroid.pocketgiz` Android frontend, Kotlin `NativeBridge` hardware integrations, the JavaScript/TAT **GTShell** reconstruction (`parser.js`), the HTML5/ZIP Homebrew ecosystem, OpenGL ES post-processing shaders, and the companion **PocketGiz Patcher** utility.
3. **What It Inherits:** The upstream [PocketHLE](https://github.com/j92580498-max/PocketHLE) Rust workspace (`pocket-core`, `pocket-cpu`, `pocket-kernel`, `pocket-winceapi`, `pocket-gles`, `pocket-cab`, `pocket-pe`, and `pocket-library`) responsible for ARM/Unicorn execution and Windows CE API high-level emulation.

## Architecture

### PocketGiz Android & GTShell Stack

Unlike the desktop CLI and `egui` frontends, PocketGiz layers a WebView shell and Android hardware host bridges over the Rust JNI runtime:

```
+-------------------------------------------------------------------+
|                         GTShell WebView                           |
|   HTML · CSS · parser.js · TAT XML · GIF · BMP · Gizmondo Fonts   |
+---------------------------------+---------------------------------+
                                  |  JavaScript <-> Kotlin IPC
+---------------------------------v---------------------------------+
|                       Native Android Bridge                       |
|   Kotlin · NativeBridge · VFS · Camera · GPS · Bluetooth · Audio  |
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
=======
  <strong>Join our Discord for development updates, compatibility discussions, support and community chat.</strong>
</p>

Documentation is maintained in English.

---

> [!NOTE]
> PocketHLE targets native ARM Windows CE / Windows Mobile executables packaged in `.CAB` archives. It is experimental software: compatibility, performance and input behavior vary by game and host platform.

> [!WARNING]
> PocketHLE is developed for research and educational purposes. It does not include Microsoft system files, firmware or game data. Use only legally obtained game copies and archives.

## Info

PocketHLE is an early-stage high-level emulator for Pocket PC 2002/2003 and Windows Mobile 5/6 games. Instead of emulating a complete Windows CE device, it loads the original game executable, runs its ARM code through a CPU backend, and provides clean-room host-side implementations of the Windows CE APIs the game expects.

The project is inspired by [touchHLE](https://github.com/touchHLE/touchHLE) and [EKA2L1](https://github.com/EKA2L1/EKA2L1), with a launcher and library workflow influenced by [j2me-loader](https://github.com/nikita36078/j2me-loader).

## Games Tested

| Asphalt 4 Elite Racing | Call of Duty 2 |
| :---: | :---: |
| ![Asphalt 4 gameplay](./proof/games/asphalt-4-elite-racing.jpg) | ![Call of Duty 2](./proof/games/call-of-duty-2.jpg) |

| Zuma Deluxe | Bejeweled |
| :---: | :---: |
| ![Zuma Deluxe](./proof/games/zuma-deluxe.jpg) | ![Bejeweled](./proof/games/bejeweled.jpg) |

> [!IMPORTANT]
> The screenshots above are representative game references supplied for the project presentation. The checked-in, reproducible emulator proof currently covers Asphalt 4 WVGA and Call of Duty 2's title-screen boot through the OpenGL ES layer. Zuma Deluxe and Bejeweled have game-specific compatibility work in the codebase, but should not be described as fully verified here without a corresponding checked-in run capture.

Additional compatibility probes and rendering captures are available under [`proof/`](proof/), including Asphalt 2 3D, Crazy Taxi, Diamond Twister, Splinter Cell Conviction and other Windows Mobile titles.

## Status

PocketHLE can currently:

* import and unpack Windows Mobile `.CAB` archives;
* restore long filenames and installation paths from `_setup.xml`, or
  from the binary `MSCE` install header older cabinets use instead;
* select the intended game executable instead of helper binaries;
* load native ARM and MIPS PE images and inspect their imports;
* execute ARM code with the Unicorn Engine backend;
* intercept imported Windows CE DLL calls through HLE thunks;
* provide ordinal-to-name resolution for `coredll.dll` and `aygshell.dll`;
* emulate core windowing, GDI, GAPI, registry, filesystem, timing, input and audio paths;
* render software framebuffers in the desktop frontend and Android `SurfaceView` / OpenGL frontend;
* run a shared game library with per-game settings on desktop and Android;
* build Linux, Windows and Android artifacts through GitHub Actions.

The current reference proof demonstrates Asphalt 4 rendering at WVGA with
captured PCM audio. The desktop Run screen also offers game-only fullscreen,
with F11 returning to the emulator controls. Android has a game launcher,
fullscreen/orientation controls, display modes, per-game settings and a turbo
control for titles that need accelerated startup.

PocketHLE is not a full Windows CE emulator. Some games still stop during CRT initialization, dynamic imports, worker-thread setup or unimplemented APIs. A successful boot or first frame does not automatically mean that an entire game is playable from start to finish.

## Architecture

```
+----------------+    +----------------+    +----------------+
| pocket-cli     |    | pocket-desktop |    | pocket-android |
| CLI / captures |    | egui launcher  |    | Kotlin + JNI   |
+--------+-------+    +--------+-------+    +--------+-------+
         \                     |                     /
          \                    |                    /
           +-------------------+--------------------+
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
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

<<<<<<< HEAD
## Implementation Fidelity: Native HLE vs. Reconstructed vs. Simulated

Because PocketGiz pairs binary game emulation with a reconstructed shell, different subsystems operate at different abstraction levels:

| Subsystem | Implementation Mode | How It Works in PocketGiz |
| :--- | :--- | :--- |
| **Retail Games & `.CAB` Apps** | **Native ARM + WinCE HLE** | Guest ARM binaries execute via Unicorn Engine with Rust HLE thunks for `coredll`, `aygshell`, `gx`, `ddraw`, `gles`, and audio. |
| **GPS, Camera, BT, Vibration & Net** | **Native Android Bridge** | Guest API calls and shell utilities route through Kotlin host services (`GpsHost`, `CameraHost`, `BluetoothHost`, `RfcommHost`, `VibrationHost`, `InternetHost`). |
| **GTShell Menus & Skin Engine** | **Reconstructed (JS + TAT)** | Driven by `parser.js` using authentic TAT XML layouts, `.lang` strings, fonts, and GIF/BMP artwork rather than executing Windows CE's proprietary shell binary. |
| **Messaging (SMS / MMS / Email)** | **Simulated Shell UI** | Recreates the original Gizmondo inbox/outbox/compose workflow and local `.sms` storage inside GTShell without binding to Android's carrier SMS stack. |
| **Homebrew Games & Apps** | **HTML5 / WebView Runtime** | Installed from `.zip` packages into `flash_disk/Homebrew/` and launched directly inside the shell container via `homebrew.json` metadata. |
| **Smart Adds** | **Reconstructed + Remote Feed** | Uses original TAT Smart Adds assets paired with a lightweight JSON feed architecture for release notes, trailers, and community updates. |

## What's New in PocketGiz

* **Reconstructed WebView GTShell (`frontends/pocket-android/app/src/main/assets/www/`):**
  * Custom `parser.js` shell engine supporting six selectable TAT skin themes (`Blue Steel`, `Contrasto`, `Green Aluminia`, `Red Steel`, `Redhot Iron`, and `Violet Steel`) with multi-language `.lang` files and original Gizmondo fonts (`ENER*.TTF`, `GizmondoFont.ttf`).
  * Built-in web browser (`browser.html`) and GPS utilities (`whereami.html`, `findnearest.html`).
* **Homebrew Manager & HTML5 Launcher (`flash_disk/Homebrew/`):**
  * Supports importing `.zip` homebrew packages, managing installed titles via the on-device Homebrew Manager, and launching self-contained HTML5 titles (`<Title>/<Title>.html` + `.bmp` icon + `assets/`) registered in `homebrew.json`.
* **Smart Adds Update & other Systems:**
  * Replaces the defunct Gizmondo ad network with an opt-in, Gist-compatible remote JSON feed system (`mySmartAdds/`) to deliver emulator update alerts, trailers, and homebrew highlights.
  * Adds GPS & Web Services, This was never included on the retail Gizmondo's Instead there was a browser which didn't work, Reconstructed Where am i, Find nearest, and modern web browser.
* **Game Patcher Utility & Compatibility Fixes:**
  * Companion **PocketGiz Patcher** tool (available on the [PocketGiz website](https://sites.google.com/view/pocketgiz/home)) alongside documented binary patches (`PATCH-NOTES.txt`, `patch-files.txt`) for retail save paths, hardware checks, and startup quirks.
* **Android Launcher, Controls & Shaders (`com.appydroid.pocketgiz`):**
  * Portrait game library with card tiles, cover artwork, rename support, and global/per-game settings, fetches native preview.bmp files, sticker.png or executable image fallback.
  * Tunable on-screen D-pad (`TouchDpad.kt`), customizable button mappings (`ControlTuning.kt`, `InputBindings.kt`), full Gizmondo function keys, and external gamepad support.
  * OpenGL ES reconstruction and SMAA post-processing shaders (`assets/shaders/`) plus Android audio resampling (`AudioResampler.kt`).

## Building from Source

### Android

Prebuilt native `.so` libraries (`jniLibs/`) and release signing keystores are excluded from version control. See **[docs/ANDROID-BUILD.md](docs/ANDROID-BUILD.md)** for full environment prerequisites (JDK 17, Rust 1.90+, Android SDK 35, and NDK r28c) 16kb paging aligned for Google play policies.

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
=======
When a game starts:

1. `pocket-cab` extracts the archive and reconstructs its installed files and registry values.
2. `pocket-pe` parses the PE image, sections and imported symbols.
3. `pocket-kernel` maps the image, patches the import address table with HLE thunks and creates the guest process state.
4. `pocket-cpu` executes the guest ARM or MIPS code.
5. `pocket-winceapi` dispatches imported Windows CE calls to Rust handlers for graphics, files, windows, input, registry, timing and audio.
6. The selected frontend displays the framebuffer and forwards host input back to the guest.

## Using

Download a release archive for your platform, import a legally obtained Pocket PC `.CAB`, and choose the game in the desktop or Android launcher.

For command-line runs:

```bash
# Inspect a cabinet
pockethle inspect-cab ~/Games/Asphalt4.cab

# Run a cabinet; the launcher extracts and mounts its install directory
pockethle run ~/Games/Asphalt4.cab

# Run with the real ARM CPU backend and capture frames
pockethle run ~/Games/Asphalt4.cab \
  --cpu unicorn \
  --dump-frames-to /tmp/pockethle-frames \
  --max-frames 8

# Inspect or run an extracted executable
pockethle pe-info /tmp/pockethle/Asphalt4.exe
pockethle run /tmp/pockethle/Asphalt4.exe --cpu unicorn
```

The CLI also supports `.exe` and `.zip` inputs. Use `--cpu stub` for trace-only and loader tests; it does not execute real game instructions.

## Build

### Linux

```bash
# Rust 1.85+ is recommended
rustup default stable

# Native dependencies for the desktop frontend
sudo apt install -y cmake build-essential pkg-config libclang-dev \
  libgtk-3-dev libxkbcommon-dev libwayland-dev libx11-dev libxcb1-dev \
  libxrandr-dev libxinerama-dev libxi-dev libxcursor-dev \
  libxdamage-dev libxext-dev libxfixes-dev

# Build and test the workspace
cargo build --release --workspace
cargo test --workspace

# Build the real CPU backend
cargo build --release -p pocket-cli --features unicorn
cargo build --release -p pocket-desktop --features unicorn
```

The binaries are written to `target/release/`:

* `pockethle` — command-line frontend;
* `pockethle-gui` — desktop launcher.

### Windows

Install Rust with the MSVC toolchain and CMake, then run:

```powershell
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
cargo build --release --workspace
cargo build --release -p pocket-cli --features unicorn
cargo build --release -p pocket-desktop --features unicorn
```

<<<<<<< HEAD
## Documentation
* Docs to support the Parser.js xml reconstruction will be provided soon! 
* **[docs/ANDROID-BUILD.md](docs/ANDROID-BUILD.md)** — Step-by-step Android NDK, Rust, and Gradle build instructions.

## About PocketGiz
PocketGiz brings a streamlined, plug-and-play Gizmondo experience to Android. Built for casual users, its dual-interface design pairs an authentic retro shell with modern, easy-to-use native emulator settings.
Designed from the ground up to avoid copyright and store-ban issues, PocketGiz contains no proprietary binaries or Microsoft executables. Instead, its near 1:1 GT Shell UI is a clean-room reconstruction built using reverse-engineered XML and TAT interface assets, archival YouTube footage, and native Android hardware hooks.

## Legal Notice & License

PocketGiz does not contain or distribute copyrighted Microsoft system DLLs, Gizmondo ROM/firmware dumps, or commercial game assets. The Windows CE API layer is a clean-room reimplementation based on documented API behavior and ordinal data. Users are responsible for supplying legally obtained software and archives.

PocketGiz retains the upstream dual license under **[Apache-2.0](LICENSE-APACHE) OR [MIT](LICENSE-MIT)**, at your option.

## Credits

* **AppyDroid Development** — PocketGiz Android frontend (`com.appydroid.pocketgiz`), Kotlin hardware bridges, WebView GTShell reconstruction (`parser.js`), Homebrew launcher ecosystem, shaders, and the PocketGiz Patcher utility.
* **[PocketHLE](https://github.com/j92580498-max/PocketHLE)** — Upstream high-level Windows CE / Gizmondo emulator core, ARM/Unicorn runner, and WinCE HLE architecture.
* **[touchHLE](https://github.com/touchHLE/touchHLE)** & **[EKA2L1](https://github.com/EKA2L1/EKA2L1)** — High-level mobile emulation design inspiration.
* **[j2me-loader](https://github.com/nikita36078/j2me-loader)** — Mobile library and launcher UX inspiration.
* **Community Testers & Contributors** — Everyone testing builds, reporting compatibility results, and creating media and homebrew for PocketGiz.
=======
The resulting binaries are `target\release\pockethle.exe` and `target\release\pockethle-gui.exe`.

### Android

The [Android frontend](frontends/pocket-android) uses real Unicorn ARM emulation
and static FFmpeg on arm64-v8a and armeabi-v7a. Follow the complete
[Android build guide](docs/ANDROID-BUILD.md) for Linux or WSL2 prerequisites:
JDK 17, Rust 1.90.0, SDK 35, NDK r28c, Gradle 8.10.2 and AGP 8.7.3.

```bash
bash tools/build-android-native.sh 4
bash tools/build-android-apk.sh
```

The installable debug APK is
`frontends/pocket-android/app/build/outputs/apk/debug/app-debug.apk`.
The build verifies native libraries, APK signature and 16 KiB alignment.

The portrait library offers SD card tiles, rename and separate settings menus.
Gameplay is immersive landscape with actions on the right, D-pad on the left,
shoulders and all five Gizmondo function buttons. Gizmondo images use exact integer
multiples of 320×240; Auto chooses the largest scale that fits. Device/fixed GPS,
Bluetooth, camera, GPRS/data and the Colors server are configurable from Settings.

## Library

Desktop and Android share the `pocket-library` model:

```
<library-root>/
├── library.json
├── config.json
└── games/
    └── <sanitized-id>/
        ├── game.json
        ├── source.cab
        └── extracted/
            └── ... game files ...
```

On Linux and Windows, the default location is `~/.local/share/PocketHLE/library` or the platform equivalent. Android stores it under the app's external files directory.

## Roadmap

* complete the remaining CRT and legacy ARM startup paths;
* expand dynamic import and thread/runtime compatibility;
* improve resource, GDI and dialog coverage across more games;
* add broader gamepad, keyboard and touch mapping;
* continue improving audio mixing and host output;
* add reproducible compatibility captures for more titles;
* improve desktop and Android UX and diagnostics.

## Legal notice

PocketHLE does not contain or distribute copyrighted Microsoft system DLLs, firmware or game assets. The Windows CE API layer is a clean-room reimplementation based on public API behavior and ordinal data. Users are responsible for the games and archives they provide.

## License

PocketHLE is dual-licensed under [Apache-2.0](LICENSE-APACHE) **OR** [MIT](LICENSE-MIT), at your option.

## Contributing

Bug reports, compatibility results, API traces and pull requests are welcome. Please include the game version, target screen size, frontend, CPU backend, command line and relevant logs or frame captures when reporting a problem.

Join the [PocketHLE Discord community](https://discord.gg/pSjD428p2) for development updates, compatibility discussions and support.

## Special Thanks

* [touchHLE](https://github.com/touchHLE/touchHLE) for the high-level emulation model and project inspiration;
* [EKA2L1](https://github.com/EKA2L1/EKA2L1) for another practical HLE-oriented emulator architecture;
* [j2me-loader](https://github.com/nikita36078/j2me-loader) for launcher and library UX inspiration;
* the PocketHLE contributors and testers who provide legally obtained software, traces and compatibility reports.
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
