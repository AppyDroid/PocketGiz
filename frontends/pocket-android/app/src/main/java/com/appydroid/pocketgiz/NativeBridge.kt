package com.appydroid.pocketgiz

/**
 * Thin Kotlin facade around the Rust JNI library `libpockethle_jni.so`.
 */
object NativeBridge {
    private var isLoaded = false

    @JvmStatic fun vibOpen(): Int = if (isLoaded) VibrationHost.open() else 0
    @JvmStatic fun vibApply(id: Int, timings: LongArray): Int = if (isLoaded) VibrationHost.apply(id, timings) else 0
    @JvmStatic fun vibClose(id: Int) { if (isLoaded) VibrationHost.close(id) }
    @JvmStatic fun httpSessionOpen(spec: String): Int = if (isLoaded) InternetHost.openSession(spec) else 0
    @JvmStatic fun httpSessionClose(id: Int) { if (isLoaded) InternetHost.closeSession(id) }
    @JvmStatic fun httpStart(id: Int, spec: String, body: ByteArray): Int = if (isLoaded) InternetHost.start(id, spec, body) else 0
    @JvmStatic fun httpHead(id: Int): String = if (isLoaded) InternetHost.head(id) else "{}"
    @JvmStatic fun httpAvailable(id: Int): Long = if (isLoaded) InternetHost.available(id) else 0
    @JvmStatic fun httpRead(id: Int, size: Int): ByteArray = if (isLoaded) InternetHost.read(id, size) else ByteArray(0)
    @JvmStatic fun httpClose(id: Int) { if (isLoaded) InternetHost.close(id) }
    @JvmStatic fun batteryStatus(): Int = if (isLoaded) BatteryHost.read() else 0
    @JvmStatic fun gpsOpen(): Int = if (isLoaded) GpsHost.open() else 0
    @JvmStatic fun gpsRead(id: Int): ByteArray = if (isLoaded) GpsHost.read(id) else ByteArray(0)
    @JvmStatic fun gpsClose(id: Int) { if (isLoaded) GpsHost.close(id) }
    @JvmStatic fun camOpen(): Int = if (isLoaded) CameraHost.open() else 0
    @JvmStatic fun camRead(id: Int): ByteArray = if (isLoaded) CameraHost.read(id) else ByteArray(0)
    @JvmStatic fun camClose(id: Int) { if (isLoaded) CameraHost.close(id) }
    @JvmStatic fun btSocketCall(request: String): String = if (isLoaded) RfcommHost.call(request) else "{}"
    @JvmStatic fun btSocketStatus(id: Int): Int = if (isLoaded) RfcommHost.status(id) else 0
    @JvmStatic fun btSocketRead(id: Int, count: Int, peek: Boolean): ByteArray = if (isLoaded) RfcommHost.read(id, count, peek) else ByteArray(0)
    @JvmStatic fun btSocketWrite(id: Int, bytes: ByteArray): Int = if (isLoaded) RfcommHost.write(id, bytes) else 0
    @JvmStatic fun btReady(): Int = if (isLoaded) BluetoothHost.ready() else 0
    @JvmStatic fun btHostname(): String = if (isLoaded) BluetoothHost.hostname() else ""
    @JvmStatic fun btScan(): String = if (isLoaded) BluetoothHost.scan() else "[]"
    @JvmStatic fun btOpen(server: Boolean, address: Long, uuid: String): Int = if (isLoaded) BluetoothHost.open(server, address, uuid) else 0
    @JvmStatic fun btStatus(id: Int): Int = if (isLoaded) BluetoothHost.status(id) else 0
    @JvmStatic fun btRead(id: Int, count: Int): ByteArray = if (isLoaded) BluetoothHost.read(id, count) else ByteArray(0)
    @JvmStatic fun btWrite(id: Int, bytes: ByteArray): Int = if (isLoaded) BluetoothHost.write(id, bytes) else 0
    @JvmStatic fun btClose(id: Int) { if (isLoaded) BluetoothHost.close(id) }

    init {
        try {
            System.loadLibrary("pockethle_jni")
            isLoaded = true
        } catch (e: UnsatisfiedLinkError) {
            android.util.Log.e("NativeBridge", "Failed to load native library pockethle_jni. Running in safe mock mode.", e)
            isLoaded = false
        }
    }

    @JvmStatic external fun renameGame(libraryRoot: String, id: String, name: String): String
    @JvmStatic external fun isGizmondoGame(libraryRoot: String, id: String): Boolean
    @JvmStatic external fun upscaleXbrz(rgba: ByteArray, width: Int, height: Int): ByteArray?
    @JvmStatic external fun analyzeGame(libraryRoot: String, id: String): String

    @JvmStatic
    fun banner(): String = """POCKETGIZ for (Android)
Powered by a heavily modified fork of the PocketHLE core emulator.

Original PocketHLE code is licensed under the MIT License.

PocketGiz is a dedicated Gizmondo-focused emulator for Android, supporting both Gizmondo and standard Pocket PC titles.
"""

    @JvmStatic external fun listGames(libraryRoot: String): String
    @JvmStatic external fun importCab(libraryRoot: String, cabPath: String): String
    @JvmStatic external fun importZip(libraryRoot: String, zipPath: String): String
    @JvmStatic external fun importRar(libraryRoot: String, rarPath: String): String
    @JvmStatic external fun importExe(libraryRoot: String, exePath: String): String
    @JvmStatic external fun removeGame(libraryRoot: String, id: String): String
    @JvmStatic external fun readConfig(libraryRoot: String): String
    @JvmStatic external fun writeConfig(libraryRoot: String, configJson: String): String
    @JvmStatic external fun readGameSettings(libraryRoot: String, id: String): String
    @JvmStatic external fun writeGameSettings(libraryRoot: String, id: String, settingsJson: String): String
    @JvmStatic external fun runGame(libraryRoot: String, id: String): String

    @JvmStatic external fun nativeStartGame(libraryRoot: String, id: String): Long
    @JvmStatic external fun nativePollFrame(handle: Long): ByteArray?
    @JvmStatic external fun nativeAudioFormat(handle: Long): Long
    @JvmStatic external fun nativePollAudio(handle: Long, maxSamples: Int): ShortArray?
    @JvmStatic external fun nativeIsRunning(handle: Long): Int
    @JvmStatic external fun nativeSendInput(handle: Long, kind: Int, a: Int, b: Int): Int
    @JvmStatic external fun nativeRequestStop(handle: Long)
    @JvmStatic external fun nativeFinishGame(handle: Long): String

    const val INPUT_KEY_DOWN: Int = 0
    const val INPUT_KEY_UP: Int = 1
    const val INPUT_POINTER_DOWN: Int = 2
    const val INPUT_POINTER_UP: Int = 3
    const val INPUT_POINTER_MOVE: Int = 4
}