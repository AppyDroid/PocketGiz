package com.appydroid.pocketgiz

import android.annotation.SuppressLint
import android.content.pm.ActivityInfo
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTrack
import android.opengl.GLSurfaceView
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.HapticFeedbackConstants
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
<<<<<<< HEAD
=======
import android.view.ViewGroup
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.ProgressBar
import android.widget.TextView
<<<<<<< HEAD
=======
import androidx.activity.OnBackPressedCallback
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder

/**
 * Hosts the emulator output for one game, or the GTShell WebView launcher.
 */
class GameActivity : AppCompatActivity() {
    private var hardwareStart: (() -> Unit)? = null
    private val hardwarePermissionRequest = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) {
        val start = hardwareStart; hardwareStart = null; start?.invoke()
    }

    private val importGameLauncher = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) handleShellImport(uri)
    }

    private val importHomebrewLauncher = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) handleHomebrewImport(uri)
    }

    private lateinit var surface: GLSurfaceView
    private lateinit var progress: ProgressBar
    private lateinit var status: TextView
    private lateinit var gameControls: View
    private lateinit var glRenderer: AndroidFrameRenderer
    private var displayScale = 0
<<<<<<< HEAD
=======
    private var screenMode = SCREEN_MODE_STANDARD
    private var fullScopeStretch = false
    private var standardAreaMargins: IntArray? = null
    private lateinit var fullscreenHudPill: View
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    private lateinit var bindings: InputBindings

    @Volatile private var session: Long = 0
    private var joiningSession = false
    private var lastFrame: FrameSnapshot? = null

    @Volatile private var audioRunning = false
    @Volatile private var audioGeneration = 0L
    private val audioThreads = mutableListOf<Thread>()
    private var audioThread: Thread? = null
    private var audioTrack: AudioTrack? = null

    private var controlsOpacity: Float = 1f
    private var rotationDegrees: Int = 0
    private var dpadDeadzone = ControlDeadzone.LARGE

    private val heldPhysicalKeys = HashMap<Int, Int>()
    private val heldGuestKeys = HashMap<Int, Int>()
    private val heldVirtualKeys = HashSet<Int>()
    private val heldAxisKeys = HashMap<String, Int>()
<<<<<<< HEAD
=======
    private val heldChordButtons = HashSet<Int>()
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    private var surfacePointerDown = false
    private var lastPointerX = 0
    private var lastPointerY = 0

    private val mainHandler = Handler(Looper.getMainLooper())
<<<<<<< HEAD
=======
    private val hideHudRunnable = Runnable { hideFullscreenHud() }
    private var modeToast: android.widget.Toast? = null
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)

    private val pollTick = object : Runnable {
        override fun run() {
            if (session == 0L) return
            val raw = NativeBridge.nativePollFrame(session)
            if (raw != null) {
                decodeFrame(raw)?.let { frame ->
                    lastFrame = frame
                    paintFrame(frame)
                }
            }
            if (NativeBridge.nativeIsRunning(session) == 0) {
                finishSession()
                return
            }
            mainHandler.postDelayed(this, POLL_INTERVAL_MS)
        }
    }

    private fun autoPatchGameMounts(rootDir: String, gameId: String) {
        try {
            val gameJsonFile = File("$rootDir/games/$gameId/game.json")
            if (gameJsonFile.exists()) {
                val json = JSONObject(gameJsonFile.readText())
                val installDirs = json.optJSONArray("install_dirs")
                if (installDirs != null) {
                    var hasDataMount = false
                    for (i in 0 until installDirs.length()) {
                        if (installDirs.getString(i).contains("\\Data\\")) hasDataMount = true
                    }
                    if (!hasDataMount) {
                        installDirs.put("\\SD Card\\Data\\")
                        installDirs.put("\\Storage Card\\Data\\")
                        gameJsonFile.writeText(json.toString(2))
                    }
                }
            }

            val libJsonFile = File("$rootDir/library.json")
            if (libJsonFile.exists()) {
                val json = JSONObject(libJsonFile.readText())
                val games = json.optJSONArray("games")
                if (games != null) {
                    var libraryModified = false
                    for (i in 0 until games.length()) {
                        val game = games.getJSONObject(i)
                        if (game.optString("id") == gameId) {
                            val installDirs = game.optJSONArray("install_dirs")
                            if (installDirs != null) {
                                var hasData = false
                                for (j in 0 until installDirs.length()) {
                                    if (installDirs.getString(j).contains("\\Data\\")) hasData = true
                                }
                                if (!hasData) {
                                    installDirs.put("\\SD Card\\Data\\")
                                    installDirs.put("\\Storage Card\\Data\\")
                                    libraryModified = true
                                }
                            }
                        }
                    }
                    if (libraryModified) {
                        libJsonFile.writeText(json.toString(2))
                    }
                }
            }
        } catch (e: Exception) {
            android.util.Log.e("PocketHLE", "Failed to auto-patch game mounts", e)
        }
    }

    /**
     * Imports a ZIP, CAB, RAR, or ARM EXE selected from the GTShell file picker.
     */
    private fun handleShellImport(uri: android.net.Uri) {
        val rootDir = LibraryPaths.root(this)
        val displayName = contentResolver.query(uri, null, null, null, null)?.use { c ->
            val ix = c.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME)
            if (ix >= 0 && c.moveToFirst()) c.getString(ix) else null
        } ?: "import.zip"

        android.widget.Toast.makeText(this, "Installing $displayName…", android.widget.Toast.LENGTH_SHORT).show()

        Thread {
            val result = runCatching {
                val cachedFile = LibraryPaths.copyUriToCache(this, uri, displayName)
                try {
                    val sig = cachedFile.inputStream().use { input ->
                        ByteArray(4).also { buf ->
                            var off = 0
                            while (off < buf.size) {
                                val n = input.read(buf, off, buf.size - off)
                                if (n < 0) break
                                off += n
                            }
                        }
                    }
                    val isZip = sig[0] == 'P'.code.toByte() && sig[1] == 'K'.code.toByte() &&
                            (sig[2] == 3.toByte() || sig[2] == 5.toByte() || sig[2] == 7.toByte())
                    val isCab = sig.contentEquals(byteArrayOf('M'.code.toByte(), 'S'.code.toByte(), 'C'.code.toByte(), 'F'.code.toByte()))
                    val isExe = sig[0] == 'M'.code.toByte() && sig[1] == 'Z'.code.toByte()

                    when {
                        isZip -> NativeBridge.importZip(rootDir, cachedFile.absolutePath)
                        isCab -> NativeBridge.importCab(rootDir, cachedFile.absolutePath)
                        isExe -> NativeBridge.importExe(rootDir, cachedFile.absolutePath)
                        cachedFile.extension.equals("rar", true) -> NativeBridge.importRar(rootDir, cachedFile.absolutePath)
                        cachedFile.extension.equals("zip", true) -> NativeBridge.importZip(rootDir, cachedFile.absolutePath)
                        cachedFile.extension.equals("cab", true) -> NativeBridge.importCab(rootDir, cachedFile.absolutePath)
                        cachedFile.extension.equals("exe", true) -> NativeBridge.importExe(rootDir, cachedFile.absolutePath)
                        else -> error("Unsupported file: choose a ZIP, CAB, RAR, or ARM EXE")
                    }
                } finally {
                    cachedFile.delete()
                }
            }

            mainHandler.post {
                result.fold(
                    onSuccess = { raw ->
                        val obj = runCatching { JSONObject(raw) }.getOrNull()
                        if (obj != null && !obj.optBoolean("ok", true)) {
                            android.widget.Toast.makeText(this, "Import failed: ${obj.optString("error")}", android.widget.Toast.LENGTH_LONG).show()
                        } else {
                            android.widget.Toast.makeText(this, "Installed successfully!", android.widget.Toast.LENGTH_SHORT).show()
                            val webView = findViewById<WebView>(R.id.shell_webview)
                            webView?.evaluateJavascript("if (window.onGameAddedFromNative) window.onGameAddedFromNative();", null)
                        }
                    },
                    onFailure = { err ->
                        android.widget.Toast.makeText(this, "Import failed: ${err.message ?: "unknown"}", android.widget.Toast.LENGTH_LONG).show()
                    }
                )
            }
        }.start()
    }

    private fun copyAssetFolder(assetPath: String, destDir: File) {
        val list = assets.list(assetPath) ?: return
        if (list.isEmpty()) {
            destDir.parentFile?.mkdirs()
            assets.open(assetPath).use { input ->
                destDir.outputStream().use { output -> input.copyTo(output) }
            }
        } else {
            if (!destDir.exists()) destDir.mkdirs()
            for (item in list) {
                copyAssetFolder("$assetPath/$item", File(destDir, item))
            }
        }
    }

    private fun seedBundledHomebrew(rootDir: String) {
        val prefs = getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
        val homebrewDir = File(rootDir, "Homebrew")
        if (!homebrewDir.exists()) homebrewDir.mkdirs()

        if (!prefs.getBoolean("homebrew_seeded_v1", false)) {
            runCatching {
                copyAssetFolder("www/flash_disk/Homebrew", homebrewDir)
                prefs.edit().putBoolean("homebrew_seeded_v1", true).apply()
            }.onFailure {
                android.util.Log.e("PocketHLE", "Failed to migrate bundled Homebrew", it)
            }
        }
    }

    private fun readOrSyncHomebrewJson(rootDir: String): JSONObject {
        val homebrewDir = File(rootDir, "Homebrew").apply { if (!exists()) mkdirs() }
        val jsonFile = File(homebrewDir, "homebrew.json")
        val existingGames = mutableMapOf<String, JSONObject>()

        if (jsonFile.exists()) {
            runCatching {
                val root = JSONObject(jsonFile.readText())
                val arr = root.optJSONArray("games")
                if (arr != null) {
                    for (i in 0 until arr.length()) {
                        val obj = arr.getJSONObject(i)
                        val id = obj.optString("id")
                        if (id.isNotBlank()) existingGames[id] = obj
                    }
                }
            }
        }

        val finalArr = JSONArray()
        val folders = homebrewDir.listFiles { f -> f.isDirectory }?.sortedBy { it.name.lowercase() } ?: emptyList()

        for (folder in folders) {
            val id = folder.name
            val existing = existingGames[id]
            val entry = if (existing != null) {
                existing
            } else {
                val files = folder.listFiles { f -> f.isFile }?.sortedBy { it.name.lowercase() } ?: emptyList()
                val htmlFile = files.firstOrNull { it.name.equals("index.html", true) }
                    ?: files.firstOrNull { it.extension.equals("html", true) || it.extension.equals("htm", true) }
                val imgFile = files.firstOrNull { it.extension.equals("bmp", true) }
                    ?: files.firstOrNull { it.extension.lowercase() in listOf("png", "jpg", "jpeg", "gif") }

                JSONObject().apply {
                    put("id", id)
                    put("display_name", id.replace('_', ' ').replace('-', ' '))
                    put("executable", htmlFile?.name ?: "index.html")
                    put("graphic", imgFile?.name ?: "")
                }
            }
            entry.put("base_path", "file://${folder.absolutePath}/")
            finalArr.put(entry)
        }

        val result = JSONObject().put("games", finalArr)
        runCatching { jsonFile.writeText(result.toString(2)) }
        return result
    }

    private fun handleHomebrewImport(uri: android.net.Uri) {
        val rootDir = LibraryPaths.root(this)
        val displayName = contentResolver.query(uri, null, null, null, null)?.use { c ->
            val ix = c.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME)
            if (ix >= 0 && c.moveToFirst()) c.getString(ix) else null
        } ?: "homebrew.zip"

        val baseName = displayName.substringBeforeLast('.').replace(Regex("[^A-Za-z0-9_\\- ]"), "").trim()
            .ifEmpty { "Homebrew_${System.currentTimeMillis()}" }

        android.widget.Toast.makeText(this, "Installing $baseName…", android.widget.Toast.LENGTH_SHORT).show()

        Thread {
            val result = runCatching {
                val homebrewDir = File(rootDir, "Homebrew").apply { if (!exists()) mkdirs() }
                val targetDir = File(homebrewDir, baseName).apply {
                    if (exists()) deleteRecursively()
                    mkdirs()
                }

                contentResolver.openInputStream(uri)?.use { rawIn ->
                    java.util.zip.ZipInputStream(rawIn).use { zis ->
                        var entry = zis.nextEntry
                        while (entry != null) {
                            val outFile = File(targetDir, entry.name)
                            val canonicalTarget = targetDir.canonicalPath + File.separator
                            if (!outFile.canonicalPath.startsWith(canonicalTarget)) {
                                throw SecurityException("Invalid zip entry: ${entry.name}")
                            }
                            if (entry.isDirectory) {
                                outFile.mkdirs()
                            } else {
                                outFile.parentFile?.mkdirs()
                                outFile.outputStream().use { out -> zis.copyTo(out) }
                            }
                            zis.closeEntry()
                            entry = zis.nextEntry
                        }
                    }
                } ?: error("Could not read ZIP file")

                val topItems = targetDir.listFiles() ?: emptyArray()
                if (topItems.size == 1 && topItems[0].isDirectory) {
                    val inner = topItems[0]
                    inner.listFiles()?.forEach { child ->
                        child.renameTo(File(targetDir, child.name))
                    }
                    inner.deleteRecursively()
                }

                readOrSyncHomebrewJson(rootDir)
                baseName
            }

            mainHandler.post {
                result.fold(
                    onSuccess = { name ->
                        android.widget.Toast.makeText(this, "Installed Homebrew: $name!", android.widget.Toast.LENGTH_SHORT).show()
                        findViewById<WebView>(R.id.shell_webview)?.evaluateJavascript(
                            "if (window.onHomebrewUpdatedFromNative) window.onHomebrewUpdatedFromNative();",
                            null
                        )
                    },
                    onFailure = { err ->
                        android.widget.Toast.makeText(this, "Homebrew install failed: ${err.message ?: "unknown"}", android.widget.Toast.LENGTH_LONG).show()
                    }
                )
            }
        }.start()
    }

    private fun adjustCameraRotation(preview: android.view.TextureView) {
        val viewWidth = preview.width.toFloat()
        val viewHeight = preview.height.toFloat()

        if (viewWidth > 0 && viewHeight > 0) {
            val matrix = android.graphics.Matrix()
            val centerX = viewWidth / 2f
            val centerY = viewHeight / 2f
            val scale = minOf(viewWidth / 4f, viewHeight / 3f)
            val visualWidth = scale * 4f
            val visualHeight = scale * 3f
            val scaleX = visualHeight / viewWidth
            val scaleY = visualWidth / viewHeight

            matrix.setScale(scaleX, scaleY, centerX, centerY)
            val displayRotation = (getSystemService(android.content.Context.WINDOW_SERVICE) as android.view.WindowManager).defaultDisplay.rotation
            val degrees = if (displayRotation == android.view.Surface.ROTATION_270) 90f else 270f

            matrix.postRotate(degrees, centerX, centerY)
            preview.setTransform(matrix)
        }
    }

<<<<<<< HEAD
    private fun syncShellWebViewToGameViewport() {
        val webView = findViewById<WebView>(R.id.shell_webview)
        val cameraPreview = findViewById<android.view.TextureView>(R.id.camera_preview)
        val gameArea = findViewById<View>(R.id.game_area) ?: return
        gameArea.post {
            val availW = gameArea.width
            val availH = gameArea.height
            if (availW <= 0 || availH <= 0) return@post
            val rect = displayRect(availW, availH, 320, 240, displayScale)
            val targetW = rect.width.coerceAtLeast(1)
            val targetH = rect.height.coerceAtLeast(1)

            listOfNotNull(webView, cameraPreview).forEach { targetView ->
                val lp = targetView.layoutParams
                if (lp is androidx.constraintlayout.widget.ConstraintLayout.LayoutParams) {
=======
    private fun showModeToast(message: String) {
        modeToast?.cancel()
        modeToast = android.widget.Toast.makeText(this, message, android.widget.Toast.LENGTH_SHORT).also {
            it.show()
        }
    }

    private fun fitActiveWebViewContent(webView: WebView?) {
        if (webView == null || webView.visibility != View.VISIBLE) return
        val script = """
            (function() {
                if (document.getElementById('gizmondo-screen')) {
                    if (typeof fitScreen === 'function') fitScreen();
                    return;
                }
                var meta = document.querySelector('meta[name="viewport"]');
                if (!meta && document.head) {
                    meta = document.createElement('meta');
                    meta.name = 'viewport';
                    document.head.appendChild(meta);
                }
                if (meta) {
                    meta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
                }
                var canvases = Array.prototype.slice.call(document.querySelectorAll('canvas'));
                var visibleNonCanvas = Array.prototype.slice.call(document.body ? document.body.children : []).filter(function(el) {
                    var tag = el.tagName;
                    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'CANVAS') return false;
                    if (el.querySelector && el.querySelector('canvas') && el.children.length === 1) return false;
                    var cs = window.getComputedStyle(el);
                    return cs.display !== 'none' && cs.visibility !== 'hidden' && el.offsetWidth > 0 && el.offsetHeight > 0;
                });
                var styleId = 'pocketgiz-homebrew-fit';
                var styleEl = document.getElementById(styleId);
                if (!styleEl) {
                    styleEl = document.createElement('style');
                    styleEl.id = styleId;
                    (document.head || document.documentElement).appendChild(styleEl);
                }
                if (canvases.length === 1 && visibleNonCanvas.length === 0) {
                    styleEl.textContent =
                        'html, body { margin: 0 !important; padding: 0 !important; width: 100vw !important; height: 100vh !important; overflow: hidden !important; background: #000 !important; display: flex !important; align-items: center !important; justify-content: center !important; }' +
                        'canvas { width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; object-fit: contain !important; display: block !important; }';
                } else {
                    styleEl.textContent = 'html, body { margin: 0 !important; padding: 0 !important; overflow: hidden !important; background: #000 !important; }';
                    var fitDom = function() {
                        if (!document.body) return;
                        if (!window.__pgBaseW) {
                            document.body.style.transform = '';
                            window.__pgBaseW = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, 320);
                            window.__pgBaseH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, 240);
                        }
                        var s = Math.min(window.innerWidth / window.__pgBaseW, window.innerHeight / window.__pgBaseH);
                        document.body.style.transformOrigin = 'top left';
                        document.body.style.transform = 'scale(' + s + ')';
                        document.body.style.width = window.__pgBaseW + 'px';
                        document.body.style.height = window.__pgBaseH + 'px';
                    };
                    if (!window.__pgResizeBound) {
                        window.__pgResizeBound = true;
                        window.addEventListener('resize', fitDom);
                    }
                    fitDom();
                }
            })();
        """.trimIndent()
        webView.evaluateJavascript(script, null)
    }

    private fun updateShellWebViewBounds(availW: Int, availH: Int) {
        if (availW <= 0 || availH <= 0) return
        val webView = findViewById<WebView>(R.id.shell_webview)
        val cameraPreview = findViewById<android.view.TextureView>(R.id.camera_preview)
        val effectiveScale = if (screenMode == SCREEN_MODE_FULL_SCOPE) DISPLAY_SCALE_FULL_ASPECT else displayScale
        val rect = displayRect(availW, availH, 320, 240, effectiveScale)
        val targetW = rect.width.coerceAtLeast(1)
        val targetH = rect.height.coerceAtLeast(1)

        listOfNotNull(webView, cameraPreview).forEach { targetView ->
            val lp = targetView.layoutParams
            if (lp is androidx.constraintlayout.widget.ConstraintLayout.LayoutParams) {
                if (lp.dimensionRatio != null || lp.width != targetW || lp.height != targetH) {
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                    lp.dimensionRatio = null
                    lp.width = targetW
                    lp.height = targetH
                    targetView.layoutParams = lp
                }
            }
<<<<<<< HEAD

            if (cameraPreview != null && cameraPreview.visibility == View.VISIBLE) {
                cameraPreview.post { adjustCameraRotation(cameraPreview) }
            }
=======
        }

        if (webView != null && webView.visibility == View.VISIBLE) {
            webView.post { fitActiveWebViewContent(webView) }
        }
        if (cameraPreview != null && cameraPreview.visibility == View.VISIBLE) {
            cameraPreview.post { adjustCameraRotation(cameraPreview) }
        }
    }

    private fun syncShellWebViewToGameViewport() {
        val gameArea = findViewById<View>(R.id.game_area) ?: return
        if (gameArea.width > 0 && gameArea.height > 0) {
            updateShellWebViewBounds(gameArea.width, gameArea.height)
        } else {
            gameArea.post { updateShellWebViewBounds(gameArea.width, gameArea.height) }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        }
    }

    inner class LibraryPathsBridge(private val root: String) {
        @JavascriptInterface
        fun root(): String = root
    }

    @JavascriptInterface
    fun runHomebrew(executablePath: String) {
        mainHandler.post {
            val webView = findViewById<WebView>(R.id.shell_webview)
            val fullUrl = "file:///android_asset/www/$executablePath"
            webView.loadUrl(fullUrl)
        }
    }

    inner class NativeBridgeInterface(private val rootDir: String) {
        @JavascriptInterface
        fun listGames(root: String): String = NativeBridge.listGames(rootDir)

        @JavascriptInterface
        fun runGame(root: String, id: String): String {
            autoPatchGameMounts(rootDir, id)
            mainHandler.post { startSession(rootDir, id) }
            return "ok"
        }

        @JavascriptInterface
        fun openAddGamePicker() {
            mainHandler.post {
                importGameLauncher.launch(
                    arrayOf(
                        "application/vnd.ms-cab-compressed",
                        "application/x-rar-compressed",
                        "application/zip",
                        "application/octet-stream",
                        "*/*"
                    )
                )
            }
        }

        @JavascriptInterface
        fun listHomebrew(): String = readOrSyncHomebrewJson(rootDir).toString()

        @JavascriptInterface
        fun openHomebrewInstaller() {
            mainHandler.post {
                importHomebrewLauncher.launch(arrayOf("application/zip", "application/octet-stream", "*/*"))
            }
        }

        @JavascriptInterface
        fun openExternalUrl(url: String) {
            mainHandler.post {
                runCatching {
                    val intent = android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url))
                    startActivity(intent)
                }.onFailure {
                    android.widget.Toast.makeText(this@GameActivity, "Could not open browser", android.widget.Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun deleteHomebrew(id: String): String {
            if (id.isBlank() || id.contains("..") || id.contains("/") || id.contains("\\")) return "invalid"
            val target = File(File(rootDir, "Homebrew"), id)
            if (target.exists()) {
                target.deleteRecursively()
            }
            readOrSyncHomebrewJson(rootDir)
            mainHandler.post {
                android.widget.Toast.makeText(this@GameActivity, "Deleted $id", android.widget.Toast.LENGTH_SHORT).show()
                findViewById<WebView>(R.id.shell_webview)?.evaluateJavascript(
                    "if (window.onHomebrewUpdatedFromNative) window.onHomebrewUpdatedFromNative();",
                    null
                )
            }
            return "ok"
        }

        @JavascriptInterface
        fun findGameGraphic(root: String, gameId: String, executable: String?): String {
            val baseDir = if (root.isNotBlank()) root else rootDir
            val gameDir = File(baseDir, "games/$gameId")
            val extractedDir = File(gameDir, "extracted")
            if (!extractedDir.exists() || !extractedDir.isDirectory) return ""

            val exeFile = if (!executable.isNullOrBlank()) {
                val rel = File(gameDir, executable)
                if (rel.exists()) rel else File(extractedDir, executable)
            } else null
            val exeDir = exeFile?.parentFile?.takeIf { it.exists() && it.isDirectory }
            val exeBaseName = exeFile?.nameWithoutExtension

            val searchDirs = listOfNotNull(exeDir, extractedDir).distinctBy { it.canonicalPath }

            for (dir in searchDirs) {
                val bmps = dir.listFiles { file ->
                    file.isFile && file.extension.equals("bmp", ignoreCase = true)
                }?.sortedBy { it.name.lowercase() } ?: continue

                if (bmps.isNotEmpty()) {
                    val bestMatch = bmps.firstOrNull { exeBaseName != null && it.nameWithoutExtension.equals(exeBaseName, ignoreCase = true) }
                        ?: bmps.firstOrNull { it.name.equals("autorun.bmp", ignoreCase = true) }
                        ?: bmps.first()

                    return android.net.Uri.fromFile(bestMatch).toString()
                }
            }

            val fallbackArt = listOf(
                File(extractedDir, "sticker.png"),
                File(gameDir, "cartridge.png"),
                File(gameDir, "icon.png")
            ).firstOrNull { it.isFile }
            if (fallbackArt != null) {
                return android.net.Uri.fromFile(fallbackArt).toString()
            }
            return ""
        }

        @JavascriptInterface
        fun setGlobalVolume(level: Int) {
            mainHandler.post {
                try {
                    val audioManager = getSystemService(android.content.Context.AUDIO_SERVICE) as AudioManager
                    val maxVolume = audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
                    val androidVolume = ((level / 100f) * maxVolume).toInt()
                    audioManager.setStreamVolume(AudioManager.STREAM_MUSIC, androidVolume, 0)
                } catch (e: Exception) {
                    android.util.Log.e("PocketHLE", "Failed to set volume", e)
                }
            }
        }

        @JavascriptInterface
        fun setGlobalBrightness(level: Int) {
            mainHandler.post {
                try {
                    val layoutParams = window.attributes
                    layoutParams.screenBrightness = level / 100f
                    window.attributes = layoutParams
                } catch (e: Exception) {
                    android.util.Log.e("PocketHLE", "Failed to set brightness", e)
                }
            }
        }

        @JavascriptInterface
        fun openNativeBrowser(url: String) {
            mainHandler.post {
                val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)
                val nativeBrowserWebview = findViewById<WebView>(R.id.native_browser_webview)
                val shellWebview = findViewById<WebView>(R.id.shell_webview)

                shellWebview.visibility = View.GONE
                nativeBrowserContainer.visibility = View.VISIBLE

                nativeBrowserWebview.settings.javaScriptEnabled = true
                nativeBrowserWebview.settings.domStorageEnabled = true
                nativeBrowserWebview.webViewClient = WebViewClient()

                nativeBrowserWebview.loadUrl(url)
            }
        }

        @JavascriptInterface
        fun closeNativeBrowser() {
            mainHandler.post {
                val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)
                val nativeBrowserWebview = findViewById<WebView>(R.id.native_browser_webview)
                val shellWebview = findViewById<WebView>(R.id.shell_webview)

                nativeBrowserWebview.stopLoading()
                nativeBrowserWebview.loadUrl("about:blank")
                nativeBrowserContainer.visibility = View.GONE
                shellWebview.visibility = View.VISIBLE
                syncShellWebViewToGameViewport()
            }
        }

        @JavascriptInterface
        fun listMusic(): String {
            val dir = File(rootDir, "Music")
            if (!dir.exists()) dir.mkdirs()
            val files = dir.listFiles { f ->
                f.isFile && f.extension.lowercase() in setOf("mp3", "wav", "ogg", "m4a")
            }?.sortedBy { it.name.lowercase() } ?: emptyList()

            val jsonArray = JSONArray()
            files.forEach { file ->
                jsonArray.put(JSONObject().apply {
                    put("name", file.nameWithoutExtension)
                    put("path", "file://${file.absolutePath}")
                })
            }
            return jsonArray.toString()
        }

        @JavascriptInterface
        fun listMovies(): String {
            val dir = File(rootDir, "Movies")
            if (!dir.exists()) dir.mkdirs()
            val files = dir.listFiles { f ->
                f.isFile && f.extension.lowercase() in setOf("mp4", "webm", "m4v")
            }?.sortedBy { it.name.lowercase() } ?: emptyList()

            val jsonArray = JSONArray()
            files.forEach { file ->
                jsonArray.put(JSONObject().apply {
                    put("name", file.nameWithoutExtension)
                    put("path", "file://${file.absolutePath}")
                })
            }
            return jsonArray.toString()
        }

        @JavascriptInterface
        fun listPictures(root: String, subDir: String): String {
            val baseDir = if (root.isNotBlank()) root else rootDir
            val cleanSub = subDir.removePrefix("flash_disk/").removePrefix("/").ifBlank { "MyPictures" }
            val dir = File(baseDir, cleanSub)
            if (!dir.exists()) dir.mkdirs()

            val imageExts = setOf("jpg", "jpeg", "png", "bmp", "gif", "webp")
            val files = dir.listFiles { f ->
                f.isFile && f.extension.lowercase() in imageExts
            }?.sortedByDescending { it.lastModified() } ?: emptyList()

            val jsonArray = JSONArray()
            if (files.isNotEmpty()) {
                files.forEach { file -> jsonArray.put(file.name) }
                return jsonArray.toString()
            }

            if (cleanSub.equals("MyPictures", ignoreCase = true)) {
                runCatching {
                    val projection = arrayOf(
                        android.provider.MediaStore.Images.Media._ID,
                        android.provider.MediaStore.Images.Media.DISPLAY_NAME
                    )
                    contentResolver.query(
                        android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                        projection,
                        null,
                        null,
                        "${android.provider.MediaStore.Images.Media.DATE_ADDED} DESC"
                    )?.use { c ->
                        val idCol = c.getColumnIndexOrThrow(android.provider.MediaStore.Images.Media._ID)
                        val nameCol = c.getColumnIndexOrThrow(android.provider.MediaStore.Images.Media.DISPLAY_NAME)
                        while (c.moveToNext()) {
                            val id = c.getLong(idCol)
                            val rawName = c.getString(nameCol) ?: "IMG_$id.jpg"
                            val safeName = if (rawName.substringAfterLast('.', "").lowercase() in imageExts) rawName else "$rawName.jpg"
                            val outFile = File(dir, safeName)
                            if (!outFile.exists()) {
                                val contentUri = android.content.ContentUris.withAppendedId(
                                    android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                                    id
                                )
                                contentResolver.openInputStream(contentUri)?.use { input ->
                                    outFile.outputStream().use { output -> input.copyTo(output) }
                                }
                            }
                        }
                    }
                }
                dir.listFiles { f ->
                    f.isFile && f.extension.lowercase() in imageExts
                }?.sortedByDescending { it.lastModified() }?.forEach { file ->
                    jsonArray.put(file.name)
                }
            }
            return jsonArray.toString()
        }

        @JavascriptInterface
        fun getWallpaper(): String {
            return getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
                .getString("shell_wallpaper_url", "") ?: ""
        }

        @JavascriptInterface
        fun isWallpaperEnabled(): Boolean {
            return getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
                .getBoolean("shell_wallpaper_enabled", false)
        }

        @JavascriptInterface
        fun setWallpaperEnabled(enabled: Boolean) {
            mainHandler.post {
                getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
                    .edit()
                    .putBoolean("shell_wallpaper_enabled", enabled)
                    .apply()
            }
        }

        @JavascriptInterface
        fun setWallpaper(imageUrl: String) {
            mainHandler.post {
                getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
                    .edit()
                    .putString("shell_wallpaper_url", imageUrl)
                    .putBoolean("shell_wallpaper_enabled", imageUrl.isNotBlank())
                    .apply()
                android.widget.Toast.makeText(this@GameActivity, "Wallpaper updated!", android.widget.Toast.LENGTH_SHORT).show()
            }
        }

        @JavascriptInterface
        fun startCamera() {
            mainHandler.post {
                if (ContextCompat.checkSelfPermission(this@GameActivity, android.Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                    hardwareStart = {
                        if (ContextCompat.checkSelfPermission(this@GameActivity, android.Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                            startCamera()
                        } else {
                            android.widget.Toast.makeText(this@GameActivity, "Camera permission is required to use the camera", android.widget.Toast.LENGTH_SHORT).show()
                        }
                    }
                    hardwarePermissionRequest.launch(CameraHost.permissions())
                    return@post
                }

                val preview = findViewById<android.view.TextureView>(R.id.camera_preview)
                preview.visibility = View.VISIBLE
                syncShellWebViewToGameViewport()
                preview.requestLayout()

                if (preview.isAvailable) {
                    adjustCameraRotation(preview)
                    runCatching { CameraHost.startPreview(preview.surfaceTexture!!) }
                        .onFailure { android.util.Log.e("PocketHLE", "Camera preview failed", it) }
                } else {
                    preview.surfaceTextureListener = object : android.view.TextureView.SurfaceTextureListener {
                        override fun onSurfaceTextureAvailable(st: android.graphics.SurfaceTexture, w: Int, h: Int) {
                            adjustCameraRotation(preview)
                            runCatching { CameraHost.startPreview(st) }
                                .onFailure { android.util.Log.e("PocketHLE", "Camera preview failed", it) }
                        }
                        override fun onSurfaceTextureSizeChanged(st: android.graphics.SurfaceTexture, w: Int, h: Int) {
                            adjustCameraRotation(preview)
                        }
                        override fun onSurfaceTextureDestroyed(st: android.graphics.SurfaceTexture): Boolean {
                            CameraHost.stopPreview()
                            return true
                        }
                        override fun onSurfaceTextureUpdated(st: android.graphics.SurfaceTexture) {}
                    }
                }
            }
        }

        @JavascriptInterface
        fun stopCamera() {
            mainHandler.post {
                findViewById<android.view.TextureView>(R.id.camera_preview).visibility = View.GONE
                CameraHost.stopPreview()
            }
        }

        @JavascriptInterface
        fun takePicture() {
            mainHandler.post {
                if (ContextCompat.checkSelfPermission(this@GameActivity, android.Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                    android.widget.Toast.makeText(this@GameActivity, "Camera permission is required to take a picture", android.widget.Toast.LENGTH_SHORT).show()
                    return@post
                }

                runCatching {
                    val descriptor = assets.openFd("www/flash_disk/MyTones/camera.wav")
                    android.media.MediaPlayer().apply {
                        setDataSource(descriptor.fileDescriptor, descriptor.startOffset, descriptor.length)
                        descriptor.close()
                        prepare()
                        setOnCompletionListener { it.release() }
                        start()
                    }
                }.onFailure {
                    android.util.Log.e("PocketHLE", "Failed to play shutter sound from assets", it)
                }

                val preview = findViewById<android.view.TextureView>(R.id.camera_preview)
                val rawBitmap = preview.getBitmap(480, 640)

                if (rawBitmap != null) {
                    Thread {
                        try {
                            val displayRotation = (getSystemService(android.content.Context.WINDOW_SERVICE) as android.view.WindowManager).defaultDisplay.rotation
                            val fix = if (displayRotation == android.view.Surface.ROTATION_270) 90f else -90f

                            val matrix = android.graphics.Matrix()
                            matrix.postRotate(fix)

                            val finalBitmap = android.graphics.Bitmap.createBitmap(rawBitmap, 0, 0, rawBitmap.width, rawBitmap.height, matrix, true)

                            val timestamp = java.text.SimpleDateFormat("yyyyMMdd_HHmmss", java.util.Locale.US).format(java.util.Date())
                            val fileName = "IMG_$timestamp.jpg"

                            val picturesDir = java.io.File(rootDir, "MyPictures")
                            if (!picturesDir.exists()) picturesDir.mkdirs()
                            val photoFile = java.io.File(picturesDir, fileName)

                            java.io.FileOutputStream(photoFile).use { out ->
                                finalBitmap.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, out)
                            }

                            val contentValues = android.content.ContentValues().apply {
                                put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, fileName)
                                put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "image/jpeg")
                                if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                                    put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_PICTURES + "/PocketGiz")
                                    put(android.provider.MediaStore.MediaColumns.IS_PENDING, 1)
                                }
                            }

                            val resolver = contentResolver
                            val uri = resolver.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, contentValues)

                            if (uri != null) {
                                resolver.openOutputStream(uri)?.use { out ->
                                    finalBitmap.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, out)
                                }
                                if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                                    contentValues.clear()
                                    contentValues.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 0)
                                    resolver.update(uri, contentValues, null, null)
                                }
                            }

                            mainHandler.post {
                                android.widget.Toast.makeText(this@GameActivity, "Photo saved & exported to Gallery!", android.widget.Toast.LENGTH_SHORT).show()
                                findViewById<WebView>(R.id.shell_webview)?.evaluateJavascript(
                                    "if (window.onPicturesUpdatedFromNative) window.onPicturesUpdatedFromNative();",
                                    null
                                )
                            }
                        } catch (e: Exception) {
                            android.util.Log.e("PocketHLE", "Failed to save photo", e)
                        }
                    }.start()
                }
            }
        }

        @JavascriptInterface
        fun captureCameraBase64() {
            mainHandler.post {
                val webView = findViewById<WebView>(R.id.shell_webview)
                if (ContextCompat.checkSelfPermission(this@GameActivity, android.Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                    webView?.evaluateJavascript("if (window.onCameraFrameCaptured) window.onCameraFrameCaptured('');", null)
                    return@post
                }

                val preview = findViewById<android.view.TextureView>(R.id.camera_preview)
                val rawBitmap = preview?.getBitmap(240, 320)
                if (rawBitmap == null) {
                    webView?.evaluateJavascript("if (window.onCameraFrameCaptured) window.onCameraFrameCaptured('');", null)
                    return@post
                }

                Thread {
                    val dataUrl = runCatching {
                        val displayRotation = (getSystemService(android.content.Context.WINDOW_SERVICE) as android.view.WindowManager).defaultDisplay.rotation
                        val fix = if (displayRotation == android.view.Surface.ROTATION_270) 90f else -90f
                        val matrix = android.graphics.Matrix().apply { postRotate(fix) }
                        val rotated = android.graphics.Bitmap.createBitmap(rawBitmap, 0, 0, rawBitmap.width, rawBitmap.height, matrix, true)
                        val out = java.io.ByteArrayOutputStream()
                        rotated.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, out)
                        rawBitmap.recycle()
                        rotated.recycle()
                        "data:image/jpeg;base64," + android.util.Base64.encodeToString(out.toByteArray(), android.util.Base64.NO_WRAP)
                    }.getOrDefault("")

                    mainHandler.post {
                        webView?.evaluateJavascript("if (window.onCameraFrameCaptured) window.onCameraFrameCaptured('$dataUrl');", null)
                    }
                }.start()
            }
        }

        private var gpsSessionId = -1

        @JavascriptInterface
        fun startGps() {
            mainHandler.post {
                if (gpsSessionId == -1) {
                    try {
                        gpsSessionId = GpsHost.open()
                    } catch (e: SecurityException) {
                        android.util.Log.e("PocketHLE", "GPS Permission denied", e)
                    } catch (e: Exception) {
                        android.util.Log.e("PocketHLE", "Failed to start GPS", e)
                    }
                }
            }
        }

        @JavascriptInterface
        fun stopGps() {
            mainHandler.post {
                if (gpsSessionId != -1) {
                    GpsHost.close(gpsSessionId)
                    gpsSessionId = -1
                }
            }
        }

        @JavascriptInterface
        fun getGpsJson(): String {
            if (gpsSessionId == -1) return "{}"
            val bytes = GpsHost.read(gpsSessionId)
            if (bytes.size != 64) return "{}"

            val buffer = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
            val time = buffer.long
            val lat = buffer.double
            val lon = buffer.double
            val mslAlt = buffer.double
            val speed = buffer.double
            val bearing = buffer.double
            val accuracy = buffer.double
            val altAccuracy = buffer.double

            val safeLat = if (lat.isNaN() || lat.isInfinite()) 0.0 else lat
            val safeLon = if (lon.isNaN() || lon.isInfinite()) 0.0 else lon

            return JSONObject().apply {
                put("time", time)
                put("lat", safeLat)
                put("lon", safeLon)
                put("alt", if (mslAlt.isNaN()) 0.0 else mslAlt)
                put("speed", if (speed.isNaN()) 0.0 else speed)
                put("bearing", if (bearing.isNaN()) 0.0 else bearing)
                put("accuracy", if (accuracy.isNaN()) 0.0 else accuracy)
            }.toString()
        }
    }

    @SuppressLint("MissingInflatedId", "SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.decorView.setBackgroundColor(android.graphics.Color.parseColor("#131314"))

        val config = readLauncherConfig()
        bindings = InputBindings(config)
        displayScale = config.displayScale
        controlsOpacity = config.controlsOpacity
        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        setContentView(R.layout.activity_game)
        gameControls = findViewById(R.id.game_controls)
        gameControls.alpha = controlsOpacity
<<<<<<< HEAD
=======

        findViewById<View>(R.id.game_area)?.let { area ->
            (area.layoutParams as? ViewGroup.MarginLayoutParams)?.let { lp ->
                standardAreaMargins = intArrayOf(lp.leftMargin, lp.topMargin, lp.rightMargin, lp.bottomMargin)
            }
            area.addOnLayoutChangeListener { _, l, t, r, b, ol, ot, or_, ob ->
                val newW = r - l
                val newH = b - t
                if (newW != (or_ - ol) || newH != (ob - ot)) {
                    updateShellWebViewBounds(newW, newH)
                    applyScreenTransforms(animate = false)
                }
            }
        }

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        androidx.core.view.WindowCompat.setDecorFitsSystemWindows(window, false)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes.layoutInDisplayCutoutMode =
                android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
        hideSystemBars()

        title = intent.getStringExtra(EXTRA_GAME_NAME) ?: "PocketHLE"

        surface = findViewById(R.id.surface)
        glRenderer = AndroidFrameRenderer(this, config.upscaleFilter, displayScale)
        surface.setEGLContextClientVersion(3)
        surface.setRenderer(glRenderer)
        surface.renderMode = GLSurfaceView.RENDERMODE_WHEN_DIRTY
        progress = findViewById(R.id.progress)
        status = findViewById(R.id.status)

        findViewById<View>(R.id.btn_stop_emulation).apply {
            setOnTouchListener { view, event ->
                if (event.actionMasked == MotionEvent.ACTION_DOWN) {
                    controlHaptic(view)
                }
                false
            }
            setOnClickListener {
                it.isEnabled = false
<<<<<<< HEAD
                onBackPressed()
=======
                handleBackNavigation()
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                it.isEnabled = true
            }
        }
        status.visibility = View.GONE

        wireSurfaceTouchInput()
        wireVirtualGamepad()

<<<<<<< HEAD
=======
        fullscreenHudPill = findViewById(R.id.fullscreen_hud_pill)
        findViewById<View>(R.id.btn_hud_screen_mode).setOnClickListener { view ->
            controlHaptic(view)
            cycleScreenMode()
        }
        findViewById<View>(R.id.btn_hud_exit).setOnClickListener { view ->
            controlHaptic(view)
            hideFullscreenHud()
            handleBackNavigation()
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                handleBackNavigation()
            }
        })

        val uiPrefs = getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
        fullScopeStretch = uiPrefs.getBoolean("full_scope_stretch", false)
        val initialMode = uiPrefs.getInt("default_screen_mode", SCREEN_MODE_STANDARD)
            .coerceIn(SCREEN_MODE_STANDARD, SCREEN_MODE_FULL_SCOPE)
        if (initialMode != SCREEN_MODE_STANDARD) {
            findViewById<View>(R.id.game_root)?.post {
                applyScreenMode(initialMode, animate = false)
            }
        }

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        BluetoothHost.initialize(this)
        CameraHost.initialize(this)
        GpsHost.initialize(this)
        BatteryHost.initialize(this)
        VibrationHost.initialize(this)
        CameraHost.resume()

        val id = intent.getStringExtra(EXTRA_GAME_ID)
        if (id == null) {
            android.widget.Toast.makeText(this, getString(R.string.run_failed_no_id), android.widget.Toast.LENGTH_LONG).show()
            finish()
            return
        }

        val webView = findViewById<WebView>(R.id.shell_webview)
        val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)
        val rootDir = LibraryPaths.root(this)

        File(rootDir, "Music").apply { if (!exists()) mkdirs() }
        File(rootDir, "Movies").apply { if (!exists()) mkdirs() }
        File(rootDir, "MyPictures").apply { if (!exists()) mkdirs() }
        val wallpapersDir = File(File(rootDir, "MyPictures"), "Wallpapers").apply { if (!exists()) mkdirs() }
        seedBundledHomebrew(rootDir)

        val wpPrefs = getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
        if (!wpPrefs.getBoolean("stock_wallpapers_seeded_v1", false)) {
            runCatching {
                copyAssetFolder("www/flash_disk/MyPictures/Wallpapers", wallpapersDir)
                wpPrefs.edit().putBoolean("stock_wallpapers_seeded_v1", true).apply()
            }.onFailure {
                android.util.Log.e("PocketHLE", "Failed to seed stock wallpapers", it)
            }
        }

        val prefs = getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
        if (!prefs.getBoolean("demo_media_installed_v2", false)) {
            var allCopied = true
            listOf(
                Triple("Music", "PocketGiz_Theme.mp3", "PocketGiz.mp3"),
                Triple("Movies", "Gizmondo_Trailer.mp4", "Gizmondo Trailer.mp4")
            ).forEach { (folder, assetName, outName) ->
                val outFile = File(File(rootDir, folder), outName)
                if (!outFile.exists()) {
                    val result = runCatching {
                        assets.open("demo/$assetName").use { input ->
                            outFile.outputStream().use { output -> input.copyTo(output) }
                        }
                    }
                    if (result.isFailure) {
                        allCopied = false
                        android.util.Log.e("PocketHLE", "Failed to copy demo/$assetName", result.exceptionOrNull())
                    }
                }
            }
            if (allCopied) {
                prefs.edit().putBoolean("demo_media_installed_v2", true).apply()
            }
        }

        if (id == "GTSHELL") {
            LibraryPaths.ensureGtShellRegistered(rootDir)
        }
        val gameSettings = runCatching { GameSettings.fromJson(JSONObject(NativeBridge.readGameSettings(rootDir, id))) }.getOrDefault(GameSettings.default())

        dpadDeadzone = ControlDeadzone.from(gameSettings.dpadDeadzone)
        (gameControls as? GizmondoControls)?.dpad?.deadZoneRadius = dpadDeadzone.radius

        val fixedGps = config.gpsFixedEnabled
        rotationDegrees = if (id == "GTSHELL") 0 else readRotationDegrees(rootDir, id)
        glRenderer.setRotationDegrees(rotationDegrees)

        if (id == "GTSHELL") {
            surface.visibility = View.GONE
            webView.visibility = View.VISIBLE
            progress.visibility = View.GONE

            webView.setBackgroundColor(android.graphics.Color.TRANSPARENT)
            webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)

            webView.settings.javaScriptEnabled = true
            webView.settings.allowFileAccess = true
            webView.settings.allowFileAccessFromFileURLs = true
            webView.settings.allowUniversalAccessFromFileURLs = true
            webView.settings.domStorageEnabled = true
            webView.settings.mediaPlaybackRequiresUserGesture = false
            webView.settings.textZoom = 100

            webView.isVerticalScrollBarEnabled = false
            webView.isHorizontalScrollBarEnabled = false
            webView.settings.setSupportZoom(false)

            webView.addJavascriptInterface(LibraryPathsBridge(rootDir), "LibraryPaths")
            webView.addJavascriptInterface(NativeBridgeInterface(rootDir), "NativeBridge")

            WebView.setWebContentsDebuggingEnabled(true)
            webView.webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: android.webkit.WebResourceRequest?
                ): Boolean {
                    val url = request?.url?.toString() ?: return false
                    if (url.endsWith("/index.html") && !url.contains("Homebrew") && !url.startsWith("file:///android_asset/")) {
                        view?.loadUrl("file:///android_asset/www/index.html")
                        return true
                    }
                    return false
                }
<<<<<<< HEAD
=======

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    fitActiveWebViewContent(view)
                }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
            }

            webView.loadUrl("file:///android_asset/www/index.html")
            syncShellWebViewToGameViewport()

            if (nativeBrowserContainer != null) {
                nativeBrowserContainer.visibility = View.GONE
            }

            if (!prefs.getBoolean("shell_permissions_prompted", false)) {
                val shellPerms = (CameraHost.permissions().toList() + GpsHost.permissions().toList()).distinct()
                val missingShellPerms = shellPerms.filter {
                    ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
                }
                prefs.edit().putBoolean("shell_permissions_prompted", true).apply()
                if (missingShellPerms.isNotEmpty()) {
                    hardwareStart = null
                    hardwarePermissionRequest.launch(missingShellPerms.toTypedArray())
                }
            }

            return
        } else {
            webView.visibility = View.GONE
            if (nativeBrowserContainer != null) {
                nativeBrowserContainer.visibility = View.GONE
            }
            surface.visibility = View.VISIBLE
        }

        val permissions = (if (config.bluetoothEnabled) BluetoothHost.permissions().toList() else emptyList()) +
                (if (config.cameraEnabled) CameraHost.permissions().toList() else emptyList()) +
                (if (config.gpsEnabled && !fixedGps) GpsHost.permissions().toList() else emptyList())
        val missing = permissions.filter { ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED }
        if (missing.isNotEmpty()) {
            hardwareStart = { startSession(rootDir, id) }
            val requested = if (config.gpsEnabled && !fixedGps && missing.contains(android.Manifest.permission.ACCESS_FINE_LOCATION))
                (missing + GpsHost.permissions()).distinct() else missing
            hardwarePermissionRequest.launch(requested.toTypedArray())
        } else startSession(rootDir, id)
    }

    private fun sendWebViewKey(vk: Int, eventType: String) {
        val webView = findViewById<WebView>(R.id.shell_webview)
        val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)

        if (nativeBrowserContainer != null && nativeBrowserContainer.visibility == View.VISIBLE) {
            val nativeBrowserWebview = findViewById<WebView>(R.id.native_browser_webview)

            if (vk == 0x11 && eventType == "keydown") {
                val bridge = NativeBridgeInterface("")
                bridge.closeNativeBrowser()
                return
            }

            if (vk == 0x10 && eventType == "keydown") {
                if (nativeBrowserWebview.canGoBack()) nativeBrowserWebview.goBack()
                return
            }
            if (vk == 0x20 && eventType == "keydown") {
                if (nativeBrowserWebview.canGoForward()) nativeBrowserWebview.goForward()
                return
            }

            if (eventType == "keydown") {
                when (vk) {
                    0x26 -> nativeBrowserWebview.scrollBy(0, -50)
                    0x28 -> nativeBrowserWebview.scrollBy(0, 50)
                    0x25 -> nativeBrowserWebview.scrollBy(-50, 0)
                    0x27 -> nativeBrowserWebview.scrollBy(50, 0)
                }
            }
            return
        }

        if (webView.visibility != View.VISIBLE) return

        if (vk == 0x0D && eventType == "keydown") {
            val time = SystemClock.uptimeMillis()
            val down = MotionEvent.obtain(time, time, MotionEvent.ACTION_DOWN, 1f, 1f, 0)
            val up = MotionEvent.obtain(time, time + 10, MotionEvent.ACTION_UP, 1f, 1f, 0)
            webView.dispatchTouchEvent(down)
            webView.dispatchTouchEvent(up)
            down.recycle()
            up.recycle()
        }

        val keyName = when (vk) {
            0x26 -> "ArrowUp"
            0x28 -> "ArrowDown"
            0x25 -> "ArrowLeft"
            0x27 -> "ArrowRight"
            0x0D -> "Enter"
            0x11 -> "Escape"
            0x1B -> "F2"
            0x09 -> "F1"
            0x20 -> "PageDown"
            0x10 -> "PageUp"
            0x70 -> "Home"
            0x71 -> "Volume"
            0x72 -> "Brightness"
            0x73 -> "Geofence"
            else -> "Unidentified"
        }

        val script = """
            (function() {
                window.focus();
                var e = new KeyboardEvent('${eventType}', {
                    key: '${keyName}',
                    code: '${keyName}',
                    bubbles: true,
                    cancelable: true,
                    composed: true
                });
                Object.defineProperty(e, 'keyCode', { get: function() { return ${vk}; } });
                Object.defineProperty(e, 'which', { get: function() { return ${vk}; } });
                window.dispatchEvent(e);
            })();
        """.trimIndent()

        webView.post {
            webView.requestFocus()
            webView.evaluateJavascript(script, null)
        }
    }

    private fun startSession(rootDir: String, id: String) {
        if (isFinishing || isDestroyed) return

        val launchedFromShell = intent.getStringExtra(EXTRA_GAME_ID) == "GTSHELL"
        val deadzoneSourceId = if (launchedFromShell) "GTSHELL" else id
        val deadzoneSettings = runCatching {
            GameSettings.fromJson(JSONObject(NativeBridge.readGameSettings(rootDir, deadzoneSourceId)))
        }.getOrDefault(GameSettings.default())
        dpadDeadzone = ControlDeadzone.from(deadzoneSettings.dpadDeadzone)
        (gameControls as? GizmondoControls)?.dpad?.deadZoneRadius = dpadDeadzone.radius
        rotationDegrees = if (id == "GTSHELL") 0 else readRotationDegrees(rootDir, id)
        glRenderer.setRotationDegrees(rotationDegrees)

        val webView = findViewById<WebView>(R.id.shell_webview)
        val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)

        webView.visibility = View.GONE
        if (nativeBrowserContainer != null) {
            nativeBrowserContainer.visibility = View.GONE
        }
        surface.visibility = View.VISIBLE

        val handle = NativeBridge.nativeStartGame(rootDir, id)
        if (handle == 0L) {
            progress.visibility = View.GONE
            android.widget.Toast.makeText(this, "Could not start the game: see logcat", android.widget.Toast.LENGTH_LONG).show()
            if (intent.getStringExtra(EXTRA_GAME_ID) == "GTSHELL") {
                surface.visibility = View.GONE
                webView.visibility = View.VISIBLE
                syncShellWebViewToGameViewport()
            } else {
                finish()
            }
            return
        }
        session = handle
        startAudio(handle)
        status.text = "Backend: Unicorn (ARM)\nRunning…"
        mainHandler.postDelayed(pollTick, POLL_INTERVAL_MS)
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        hideSystemBars()
<<<<<<< HEAD
        syncShellWebViewToGameViewport()
        lastFrame?.let {
            glRenderer.submit(it)
            surface.requestRender()
=======
        findViewById<View>(R.id.game_root)?.post {
            applyScreenMode(screenMode, animate = false)
            lastFrame?.let {
                glRenderer.submit(it)
                surface.requestRender()
            }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        }
    }

    override fun onResume() {
        super.onResume()
        com.appydroid.pocketgiz.RemoteConsole.activeWindow = this.window
        if (::surface.isInitialized) {
            com.appydroid.pocketgiz.RemoteConsole.activeSurface = this.surface
            surface.onResume()
        }
<<<<<<< HEAD
=======
        fullScopeStretch = getSharedPreferences("PocketGizPrefs", MODE_PRIVATE)
            .getBoolean("full_scope_stretch", false)
        if (screenMode == SCREEN_MODE_FULL_SCOPE) {
            findViewById<View>(R.id.game_root)?.post {
                applyScreenMode(SCREEN_MODE_FULL_SCOPE, animate = false)
            }
        }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        CameraHost.resume()
        GpsHost.resume()
        VibrationHost.resume()
        val handle = session
        if (handle != 0L && !audioRunning) startAudio(handle)
    }

    override fun onPause() {
        com.appydroid.pocketgiz.RemoteConsole.activeSurface = null
        if (::surface.isInitialized) surface.onPause()
        CameraHost.stopPreview()
        CameraHost.pause()
        GpsHost.pause()
        VibrationHost.pause()
<<<<<<< HEAD
=======
        modeToast?.cancel()
        heldChordButtons.clear()
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        releaseHeldInput()
        stopAudio()
        super.onPause()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    override fun onSupportNavigateUp(): Boolean {
        finish()
        return true
    }

<<<<<<< HEAD
    @SuppressLint("GestureBackNavigation")
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
=======
    private fun handleBackNavigation() {
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        if (joiningSession) return

        if (session != 0L) {
            finishSession()
        } else {
            val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)

            if (nativeBrowserContainer != null && nativeBrowserContainer.visibility == View.VISIBLE) {
                val bridge = NativeBridgeInterface("")
                bridge.closeNativeBrowser()
                return
            }

            val webView = findViewById<WebView>(R.id.shell_webview)
            val originalId = intent.getStringExtra(EXTRA_GAME_ID)

            if (originalId == "GTSHELL" && webView != null && webView.visibility == View.VISIBLE) {
<<<<<<< HEAD
                if (webView.url?.contains("Homebrew") == true || webView.url?.contains("whereami.html") == true || webView.url?.contains("findnearest.html") == true) {
=======
                val url = webView.url.orEmpty()
                if (url.contains("Homebrew") || url.contains("whereami.html") || url.contains("findnearest.html")) {
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                    webView.loadUrl("file:///android_asset/www/index.html")
                    return
                }
            }

<<<<<<< HEAD
            super.onBackPressed()
=======
            finish()
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        }
    }

    override fun onDestroy() {
        BluetoothHost.closeAll()
        CameraHost.stopPreview()
        CameraHost.closeAll()
        GpsHost.closeAll()
        VibrationHost.closeAll()
<<<<<<< HEAD
=======
        modeToast?.cancel()
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        finishSession()
        mainHandler.removeCallbacksAndMessages(null)
        surface.onPause()
        super.onDestroy()
    }

    private fun finishSession() {
        val handle = session
        if (handle == 0L) return
        joiningSession = true
        CameraHost.stopPreview()
        CameraHost.closeAll()
        GpsHost.closeAll()
        VibrationHost.closeAll()
        releaseHeldInput()
        session = 0
        stopAudio()
        val audioToJoin = audioThreads.toList()
        progress.visibility = View.GONE
        Thread {
            NativeBridge.nativeRequestStop(handle)
            audioToJoin.forEach { it.join() }
            val summary = NativeBridge.nativeFinishGame(handle)
            mainHandler.post {
                joiningSession = false
                android.util.Log.i("PocketHLE", summary)
                if (!isFinishing && !isDestroyed) {
                    findViewById<View>(R.id.btn_stop_emulation).isEnabled = true
                    val originalId = intent.getStringExtra(EXTRA_GAME_ID)

                    if (originalId == "GTSHELL") {
                        val webView = findViewById<WebView>(R.id.shell_webview)
                        surface.visibility = View.GONE
                        webView.visibility = View.VISIBLE
                        syncShellWebViewToGameViewport()
                        surfacePointerDown = false
                        heldPhysicalKeys.clear()
                        heldVirtualKeys.clear()
                    } else {
                        finish()
                    }
                }
            }
        }.start()
    }

    private fun startAudio(handle: Long) {
        stopAudio()
        audioRunning = true
        val generation = audioGeneration
        audioThreads.removeAll { !it.isAlive }
        audioThread = Thread({
            var track: AudioTrack? = null
            try {
                android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO)
                while (audioRunning && generation == audioGeneration && session == handle) {
                    var packed = 0L
                    while (audioRunning && generation == audioGeneration && session == handle && packed == 0L) {
                        packed = NativeBridge.nativeAudioFormat(handle)
                        if (packed == 0L) Thread.sleep(20)
                    }
                    if (!audioRunning || generation != audioGeneration || session != handle || packed == 0L) {
                        android.util.Log.w("PocketHLE", "Audio format was not announced by the guest")
                        return@Thread
                    }
                    val rate = (packed ushr 16).toInt().coerceIn(8000, 48000)
                    val channels = (packed and 0xffff).toInt().coerceIn(1, 2)
                    val manager = getSystemService(android.content.Context.AUDIO_SERVICE) as AudioManager
                    val outputRate = manager.getProperty(AudioManager.PROPERTY_OUTPUT_SAMPLE_RATE)
                        ?.toIntOrNull()?.takeIf { it in 8000..192000 }
                        ?: AudioTrack.getNativeOutputSampleRate(AudioManager.STREAM_MUSIC)
                            .takeIf { it in 8000..192000 } ?: rate
                    val resampler = AudioResampler(rate, outputRate, channels)
                    val channelMask = if (channels == 2) AudioFormat.CHANNEL_OUT_STEREO else AudioFormat.CHANNEL_OUT_MONO
                    val minBuffer = AudioTrack.getMinBufferSize(outputRate, channelMask, AudioFormat.ENCODING_PCM_16BIT)
                    val pullSamples = maxOf(1, rate / 100) * channels
                    val targetFrames = maxOf(1, outputRate / 100) * 2
                    val bufferSize = maxOf(minBuffer.takeIf { it > 0 } ?: 0, targetFrames * channels * 2)
                    val trackBuilder = AudioTrack.Builder()
                        .setAudioAttributes(
                            AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_GAME)
                                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                                .build()
                        )
                        .setAudioFormat(
                            AudioFormat.Builder()
                                .setSampleRate(outputRate)
                                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                                .setChannelMask(channelMask)
                                .build()
                        )
                        .setBufferSizeInBytes(bufferSize)
                        .setTransferMode(AudioTrack.MODE_STREAM)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        trackBuilder.setPerformanceMode(AudioTrack.PERFORMANCE_MODE_LOW_LATENCY)
                    }
                    track = trackBuilder.build()
                    if (track?.state != AudioTrack.STATE_INITIALIZED) {
                        android.util.Log.e("PocketHLE", "AudioTrack was not initialized")
                        return@Thread
                    }
                    val selectedFrames = track.setBufferSizeInFrames(targetFrames)
                    val actualFrames = track.bufferSizeInFrames
                    val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) track.performanceMode else 0
                    audioTrack = track
                    track.play()
                    android.util.Log.i(
                        "PocketHLE",
                        "AudioTrack started: ${outputRate}Hz (guest=${rate}Hz), ${channels}ch, " +
                                "bufferFrames=$actualFrames (~${actualFrames * 1000 / outputRate}ms), " +
                                "requestedFrames=$targetFrames result=$selectedFrames performance=$mode"
                    )
                    while (audioRunning && generation == audioGeneration && session == handle) {
                        val currentFormat = NativeBridge.nativeAudioFormat(handle)
                        if (currentFormat != packed) {
                            android.util.Log.i("PocketHLE", "Audio guest format changed: $packed -> $currentFormat; rebuilding output")
                            break
                        }
                        val pcm = NativeBridge.nativePollAudio(handle, pullSamples)
                        if (NativeBridge.nativeAudioFormat(handle) != packed) break
                        if (pcm != null && pcm.isNotEmpty()) {
                            writeAudio(track, resampler.convert(pcm), generation)
                        } else {
                            writeSilence(track, maxOf(channels * outputRate / 200, 256), generation)
                            Thread.sleep(5)
                        }
                    }
                    track.pause()
                    track.flush()
                    track.release()
                    if (audioTrack === track) audioTrack = null
                    track = null
                }
            } catch (error: Throwable) {
                android.util.Log.e("PocketHLE", "AudioTrack playback failed", error)
            } finally {
                try { track?.pause() } catch (_: Throwable) {}
                try { track?.flush() } catch (_: Throwable) {}
                try { track?.release() } catch (_: Throwable) {}
                if (audioTrack === track) audioTrack = null
            }
        }, "pockethle-audio")
        audioThread?.let { audioThreads.add(it); it.start() }
    }

    private fun stopAudio() {
        audioRunning = false
        audioGeneration++
        runCatching { audioTrack?.pause() }
        runCatching { audioTrack?.flush() }
        val oldThread = audioThread
        audioThread = null
        audioTrack = null
        oldThread?.interrupt()
        if (oldThread !== Thread.currentThread()) {
            try { oldThread?.join(250) } catch (_: InterruptedException) { Thread.currentThread().interrupt() }
        }
    }

    private fun writeAudio(track: AudioTrack, pcm: ShortArray, generation: Long) {
        var offset = 0
        while (offset < pcm.size && audioRunning && generation == audioGeneration) {
            val written = track.write(pcm, offset, pcm.size - offset, AudioTrack.WRITE_BLOCKING)
            if (written <= 0) return
            offset += written
        }
    }

    private fun writeSilence(track: AudioTrack, samples: Int, generation: Long) {
        writeAudio(track, ShortArray(samples), generation)
    }

    private fun decodeFrame(raw: ByteArray): FrameSnapshot? {
        if (raw.size < 8) return null
        val buf = ByteBuffer.wrap(raw).order(ByteOrder.LITTLE_ENDIAN)
        val w = buf.int
        val h = buf.int
        if (w <= 0 || h <= 0) return null
        val pixelBytes = w * h * 4
        if (raw.size < 8 + pixelBytes) return null
        return FrameSnapshot(w, h, raw, 8)
    }

    private fun paintFrame(frame: FrameSnapshot) {
        progress.visibility = View.GONE
        glRenderer.submit(frame)
        surface.requestRender()
    }

    private fun readRotationDegrees(rootDir: String, id: String): Int {
        val raw = NativeBridge.readGameSettings(rootDir, id)
        val settings = runCatching {
            val obj = JSONObject(raw)
            if (obj.has("ok") && !obj.optBoolean("ok", true)) GameSettings.default()
            else GameSettings.fromJson(obj)
        }.getOrDefault(GameSettings.default())
        return when (settings.rotation) {
            "cw90" -> 90
            "half" -> 180
            "ccw90" -> 270
            else -> 0
        }
    }

    private fun hideSystemBars() {
        androidx.core.view.WindowInsetsControllerCompat(window, window.decorView).apply {
            systemBarsBehavior = androidx.core.view.WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(androidx.core.view.WindowInsetsCompat.Type.systemBars())
        }
    }

    private fun readLauncherConfig(): LauncherConfig {
        val raw = NativeBridge.readConfig(LibraryPaths.root(this))
        return runCatching {
            val obj = JSONObject(raw)
            if (obj.has("ok") && !obj.optBoolean("ok", true)) LauncherConfig.default()
            else LauncherConfig.fromJson(obj)
        }.getOrDefault(LauncherConfig.default())
    }

<<<<<<< HEAD
=======
    override fun dispatchTouchEvent(ev: MotionEvent): Boolean {
        if (screenMode == SCREEN_MODE_FULL_SCOPE && ev.actionMasked == MotionEvent.ACTION_DOWN) {
            revealFullscreenHudTemporarily()
        }
        return super.dispatchTouchEvent(ev)
    }

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.keyCode == KeyEvent.KEYCODE_F10) {
            if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) {
                glRenderer.requestScreenshot()
                surface.requestRender()
            }
            return true
        }
<<<<<<< HEAD
=======

        // Handheld out-of-the-box chords (work even if Select is unassigned):
        //   Select + Start -> Cycle Screen Mode (Standard / Enlarged / Full Scope)
        //   Select + B     -> Exit / Back (returns from native games & Homebrew to GTShell)
        if (event.keyCode == KeyEvent.KEYCODE_BUTTON_SELECT ||
            event.keyCode == KeyEvent.KEYCODE_BUTTON_START ||
            event.keyCode == KeyEvent.KEYCODE_BUTTON_B
        ) {
            if (event.action == KeyEvent.ACTION_DOWN) {
                heldChordButtons.add(event.keyCode)
                if (event.repeatCount == 0 && heldChordButtons.contains(KeyEvent.KEYCODE_BUTTON_SELECT)) {
                    if (heldChordButtons.contains(KeyEvent.KEYCODE_BUTTON_START)) {
                        releaseHeldInput()
                        cycleScreenMode()
                        return true
                    }
                    if (heldChordButtons.contains(KeyEvent.KEYCODE_BUTTON_B)) {
                        releaseHeldInput()
                        handleBackNavigation()
                        return true
                    }
                }
            } else if (event.action == KeyEvent.ACTION_UP) {
                heldChordButtons.remove(event.keyCode)
            }
        }

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        val sources = event.device?.sources ?: event.source
        val isController = sources and InputDevice.SOURCE_GAMEPAD == InputDevice.SOURCE_GAMEPAD || sources and InputDevice.SOURCE_JOYSTICK == InputDevice.SOURCE_JOYSTICK
        val vk = (if (isController) InputBindings.controllerName(event.keyCode)?.let { bindings.controllerKey(it) }
        else if (InputBindings.keyName(event) != null) bindings.keyboardKey(event) else virtualKeyFor(event.keyCode)) ?: return super.dispatchKeyEvent(event)

<<<<<<< HEAD
=======
        // Mapped Screen Mode / Fullscreen key or controller button (giz_piano5 -> VK_F11)
        if (vk == VK_F11) {
            if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) {
                cycleScreenMode()
            }
            return true
        }

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        val handle = session
        val webView = findViewById<WebView>(R.id.shell_webview)
        val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)

        if (handle == 0L && webView.visibility != View.VISIBLE && (nativeBrowserContainer == null || nativeBrowserContainer.visibility != View.VISIBLE)) {
            return super.dispatchKeyEvent(event)
        }

        when (event.action) {
            KeyEvent.ACTION_DOWN -> {
                if (event.repeatCount == 0 && heldPhysicalKeys.putIfAbsent(event.keyCode, vk) == null) {
                    acquireGuestKey(handle, vk)
                }
            }
            KeyEvent.ACTION_UP -> {
                heldPhysicalKeys.remove(event.keyCode)?.let { releaseGuestKey(handle, it) }
            }
        }
        return true
    }

    private fun virtualKeyFor(keyCode: Int): Int? = when (keyCode) {
        KeyEvent.KEYCODE_DPAD_UP -> VK_UP
        KeyEvent.KEYCODE_DPAD_DOWN -> VK_DOWN
        KeyEvent.KEYCODE_DPAD_LEFT -> VK_LEFT
        KeyEvent.KEYCODE_DPAD_RIGHT -> VK_RIGHT
        KeyEvent.KEYCODE_ENTER -> VK_RETURN
        KeyEvent.KEYCODE_SPACE -> VK_SPACE
        KeyEvent.KEYCODE_TAB -> VK_TAB
        KeyEvent.KEYCODE_ESCAPE -> VK_ESCAPE
        KeyEvent.KEYCODE_SHIFT_LEFT, KeyEvent.KEYCODE_SHIFT_RIGHT -> VK_SHIFT
        KeyEvent.KEYCODE_CTRL_LEFT, KeyEvent.KEYCODE_CTRL_RIGHT -> VK_CTRL
        KeyEvent.KEYCODE_BUTTON_A -> VK_RETURN
        KeyEvent.KEYCODE_BUTTON_B -> VK_SPACE
        KeyEvent.KEYCODE_BUTTON_X -> VK_SHIFT
        KeyEvent.KEYCODE_BUTTON_Y -> VK_CTRL
        KeyEvent.KEYCODE_BUTTON_START -> VK_ESCAPE
        KeyEvent.KEYCODE_BUTTON_SELECT -> VK_TAB
        KeyEvent.KEYCODE_BUTTON_L1, KeyEvent.KEYCODE_BUTTON_L2 -> VK_TAB
        KeyEvent.KEYCODE_BUTTON_R1, KeyEvent.KEYCODE_BUTTON_R2 -> VK_ESCAPE
        KeyEvent.KEYCODE_F1 -> VK_F1
        KeyEvent.KEYCODE_F2 -> VK_F2
        KeyEvent.KEYCODE_F3 -> VK_F3
        KeyEvent.KEYCODE_F4 -> 0x73
        KeyEvent.KEYCODE_F11 -> VK_F11
        else -> null
    }

<<<<<<< HEAD
    override fun onGenericMotionEvent(event: MotionEvent): Boolean {
        val joystick = event.source and InputDevice.SOURCE_JOYSTICK == InputDevice.SOURCE_JOYSTICK ||
                event.source and InputDevice.SOURCE_GAMEPAD == InputDevice.SOURCE_GAMEPAD
        val handle = session
        if (!joystick || handle == 0L || event.action != MotionEvent.ACTION_MOVE) {
            return super.onGenericMotionEvent(event)
=======
    override fun dispatchGenericMotionEvent(event: MotionEvent): Boolean {
        val joystick = event.source and InputDevice.SOURCE_JOYSTICK == InputDevice.SOURCE_JOYSTICK ||
                event.source and InputDevice.SOURCE_GAMEPAD == InputDevice.SOURCE_GAMEPAD
        val handle = session
        val webView = findViewById<WebView>(R.id.shell_webview)
        val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)
        val shellActive = (webView != null && webView.visibility == View.VISIBLE) ||
                (nativeBrowserContainer != null && nativeBrowserContainer.visibility == View.VISIBLE)

        if (!joystick || (handle == 0L && !shellActive) || event.action != MotionEvent.ACTION_MOVE) {
            return super.dispatchGenericMotionEvent(event)
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        }
        val desired = linkedMapOf<String, Int>()
        fun axis(name: String, value: Float, negative: String, positive: String) {
            fun active(v: Float, control: String) = if (name == "DPad") v >= 0.5f
            else dpadDeadzone.active(v, heldAxisKeys.containsKey(control))
            if (active(-value, name + negative)) bindings.controllerKey(name + negative)?.let { desired[name + negative] = it }
            if (active(value, name + positive)) bindings.controllerKey(name + positive)?.let { desired[name + positive] = it }
        }
        axis("DPad", event.getAxisValue(MotionEvent.AXIS_HAT_X), "Left", "Right")
        axis("DPad", event.getAxisValue(MotionEvent.AXIS_HAT_Y), "Up", "Down")
        axis("LeftStick", event.getAxisValue(MotionEvent.AXIS_X), "Left", "Right")
        axis("LeftStick", event.getAxisValue(MotionEvent.AXIS_Y), "Up", "Down")
        axis("RightStick", event.getAxisValue(MotionEvent.AXIS_Z), "Left", "Right")
        axis("RightStick", event.getAxisValue(MotionEvent.AXIS_RZ), "Up", "Down")
        listOf("LeftTrigger2" to MotionEvent.AXIS_LTRIGGER, "RightTrigger2" to MotionEvent.AXIS_RTRIGGER).forEach { (name, axis) ->
            if (event.getAxisValue(axis) > .60f) bindings.controllerKey(name)?.let { desired[name] = it }
        }
<<<<<<< HEAD
        heldAxisKeys.keys.toList().filter { it !in desired }.forEach { name -> heldAxisKeys.remove(name)?.let { releaseGuestKey(handle, it) } }
        desired.forEach { (name, vk) -> if (heldAxisKeys.putIfAbsent(name, vk) == null) acquireGuestKey(handle, vk) }
=======
        heldAxisKeys.keys.toList().filter { it !in desired }.forEach { name ->
            heldAxisKeys.remove(name)?.let { vk ->
                if (vk != VK_F11) releaseGuestKey(handle, vk)
            }
        }
        desired.forEach { (name, vk) ->
            if (heldAxisKeys.putIfAbsent(name, vk) == null) {
                if (vk == VK_F11) {
                    cycleScreenMode()
                } else {
                    acquireGuestKey(handle, vk)
                }
            }
        }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        return true
    }

    private fun acquireGuestKey(handle: Long, vk: Int) {
        val count = heldGuestKeys[vk] ?: 0
        heldGuestKeys[vk] = count + 1
        if (count == 0) {
            if (handle != 0L) {
                NativeBridge.nativeSendInput(handle, NativeBridge.INPUT_KEY_DOWN, vk, 0)
            } else {
                sendWebViewKey(vk, "keydown")
            }
        }
    }

    private fun releaseGuestKey(handle: Long, vk: Int) {
        val count = heldGuestKeys[vk] ?: return
        if (count <= 1) {
            heldGuestKeys.remove(vk)
            if (handle != 0L) {
                NativeBridge.nativeSendInput(handle, NativeBridge.INPUT_KEY_UP, vk, 0)
            } else {
                sendWebViewKey(vk, "keyup")
            }
        } else {
            heldGuestKeys[vk] = count - 1
        }
    }

    private fun releaseHeldInput() {
        val handle = session
        if (handle != 0L) {
            for (vk in heldGuestKeys.keys.toList()) {
                NativeBridge.nativeSendInput(handle, NativeBridge.INPUT_KEY_UP, vk, 0)
            }
            if (surfacePointerDown) {
                NativeBridge.nativeSendInput(handle, NativeBridge.INPUT_POINTER_UP, lastPointerX, lastPointerY)
            }
        }
        heldPhysicalKeys.clear()
        heldGuestKeys.clear()
        (gameControls as? GizmondoControls)?.clearPressedControls()
        heldVirtualKeys.clear()
        heldAxisKeys.clear()
        surfacePointerDown = false
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun wireSurfaceTouchInput() {
        surface.setOnTouchListener { v, event ->
            val handle = session
            if (handle == 0L) return@setOnTouchListener false
            val frame = lastFrame
            val mapped = frame?.let { mapTouchToGame(v, event, it) }
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    val (gx, gy) = mapped ?: return@setOnTouchListener true
                    NativeBridge.nativeSendInput(handle, NativeBridge.INPUT_POINTER_DOWN, gx, gy)
                    surfacePointerDown = true
                    lastPointerX = gx
                    lastPointerY = gy
                }
                MotionEvent.ACTION_MOVE -> {
                    if (surfacePointerDown && mapped != null) {
                        val (gx, gy) = mapped
                        NativeBridge.nativeSendInput(handle, NativeBridge.INPUT_POINTER_MOVE, gx, gy)
                        lastPointerX = gx
                        lastPointerY = gy
                    }
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    if (surfacePointerDown) {
                        val (gx, gy) = mapped ?: (lastPointerX to lastPointerY)
                        NativeBridge.nativeSendInput(handle, NativeBridge.INPUT_POINTER_UP, gx, gy)
                        surfacePointerDown = false
                        lastPointerX = gx
                        lastPointerY = gy
                        if (event.actionMasked == MotionEvent.ACTION_UP) v.performClick()
                    }
                }
            }
            true
        }
    }

    private fun wireVirtualGamepad() {
        (gameControls as? GizmondoControls)?.dpad?.onDirectionsChanged = { view, mask ->
            val handle = session
            var newlyPressed = false
            val directions = listOf(
                DpadDirections.UP to VK_UP, DpadDirections.DOWN to VK_DOWN,
                DpadDirections.LEFT to VK_LEFT, DpadDirections.RIGHT to VK_RIGHT
            )

            directions.forEach { (bit, vk) ->
                if (mask and bit == 0 && heldVirtualKeys.remove(vk)) releaseGuestKey(handle, vk)
            }
            directions.forEach { (bit, vk) ->
                if (mask and bit != 0 && heldVirtualKeys.add(vk)) {
                    acquireGuestKey(handle, vk)
                    newlyPressed = true
                }
            }
            if (newlyPressed) controlHaptic(view)
        }

        bindVk(R.id.btn_action, VK_RETURN)
        bindVk(R.id.btn_piano1, 0x70)
        bindVk(R.id.btn_piano2, 0x71)
        bindVk(R.id.btn_piano3, 0x72)
        bindVk(R.id.btn_piano4, 0x73)
        bindVk(R.id.btn_a, VK_CTRL)
        bindVk(R.id.btn_b, VK_SPACE)
        bindVk(R.id.btn_c, VK_SHIFT)
        bindVk(R.id.btn_soft1, VK_TAB)
        bindVk(R.id.btn_soft2, VK_ESCAPE)

        val btnLayoutToggle = findViewById<View>(R.id.btn_piano5)
        btnLayoutToggle?.setOnClickListener { view ->
<<<<<<< HEAD
            val controls = gameControls as? GizmondoControls
            if (controls != null) {
                controls.isLargeLayout = !controls.isLargeLayout
                controls.requestLayout()

                val rootView = findViewById<View>(R.id.game_root)
                val shellWebView = findViewById<View>(R.id.shell_webview)
                val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)
                val cameraPreview = findViewById<android.view.TextureView>(R.id.camera_preview)

                val screenViews = listOfNotNull(surface, shellWebView, nativeBrowserContainer, cameraPreview)
                screenViews.forEach { (it.parent as? android.view.ViewGroup)?.clipChildren = false }

                val refView = findViewById<View>(R.id.game_area) ?: surface
                val (targetScale, targetTranslationY) = if (controls.isLargeLayout && refView.height > 0 && rootView.height > 0) {
                    val scaleH = rootView.height.toFloat() / refView.height.toFloat()
                    val scaleW = if (refView.width > 0) rootView.width.toFloat() / refView.width.toFloat() else scaleH
=======
            cycleScreenMode()
            controlHaptic(view)
        }
    }

    private fun cycleScreenMode() {
        val nextMode = (screenMode + 1) % 3
        applyScreenMode(nextMode, animate = true)
    }

    private fun effectiveDisplayScale(): Int = when {
        screenMode != SCREEN_MODE_FULL_SCOPE -> displayScale
        fullScopeStretch -> DISPLAY_SCALE_FULL_STRETCH
        else -> DISPLAY_SCALE_FULL_ASPECT
    }

    private fun applyScreenMode(mode: Int, animate: Boolean) {
        screenMode = mode
        if (::glRenderer.isInitialized) {
            glRenderer.setDisplayScale(effectiveDisplayScale())
        }

        val controls = gameControls as? GizmondoControls
        if (controls != null) {
            controls.isLargeLayout = (mode == SCREEN_MODE_ENLARGED)
            controls.requestLayout()

            if (mode == SCREEN_MODE_FULL_SCOPE) {
                controls.clearPressedControls()
                controls.animate().cancel()
                if (animate) {
                    controls.animate()
                        .alpha(0f)
                        .setDuration(200)
                        .withEndAction {
                            if (screenMode == SCREEN_MODE_FULL_SCOPE) {
                                controls.visibility = View.GONE
                            }
                        }
                        .start()
                } else {
                    controls.alpha = 0f
                    controls.visibility = View.GONE
                }
                revealFullscreenHudTemporarily()
            } else {
                hideFullscreenHud()
                controls.animate().cancel()
                controls.visibility = View.VISIBLE
                if (animate) {
                    controls.animate()
                        .alpha(controlsOpacity)
                        .setDuration(200)
                        .start()
                } else {
                    controls.alpha = controlsOpacity
                }
            }
        }

        val gameArea = findViewById<View>(R.id.game_area) ?: return
        val rootView = findViewById<View>(R.id.game_root)

        // Expand game_area margins to 0 in Full Scope so GLSurfaceView & WebView fill the full panel resolution
        var marginsChanged = false
        (gameArea.layoutParams as? ViewGroup.MarginLayoutParams)?.let { lp ->
            val targetMargins = if (mode == SCREEN_MODE_FULL_SCOPE) {
                intArrayOf(0, 0, 0, 0)
            } else {
                standardAreaMargins ?: intArrayOf(lp.leftMargin, lp.topMargin, lp.rightMargin, lp.bottomMargin)
            }
            if (lp.leftMargin != targetMargins[0] ||
                lp.topMargin != targetMargins[1] ||
                lp.rightMargin != targetMargins[2] ||
                lp.bottomMargin != targetMargins[3]
            ) {
                marginsChanged = true
                lp.setMargins(targetMargins[0], targetMargins[1], targetMargins[2], targetMargins[3])
                gameArea.layoutParams = lp

                // Pre-size shell_webview synchronously to the target area to eliminate any 1-frame crop flash
                if (rootView != null && rootView.width > 0 && rootView.height > 0) {
                    val estW = (rootView.width - targetMargins[0] - targetMargins[2]).coerceAtLeast(1)
                    val estH = (rootView.height - targetMargins[1] - targetMargins[3]).coerceAtLeast(1)
                    updateShellWebViewBounds(estW, estH)
                }
            }
        }

        if (marginsChanged) {
            // Reset transforms cleanly when entering/leaving Full Scope; OnLayoutChangeListener finalizes exact bounds
            applyScreenTransforms(animate = false)
        } else {
            gameArea.post {
                syncShellWebViewToGameViewport()
                applyScreenTransforms(animate = animate && mode != SCREEN_MODE_FULL_SCOPE)
            }
        }

        if (animate) {
            val label = when (mode) {
                SCREEN_MODE_ENLARGED -> "Screen: Enlarged"
                SCREEN_MODE_FULL_SCOPE -> "Screen: Full Scope (Select+Start: Resize | Select+B: Back)"
                else -> "Screen: Standard"
            }
            showModeToast(label)
        }
    }

    private fun applyScreenTransforms(animate: Boolean) {
        val rootView = findViewById<View>(R.id.game_root) ?: return
        val gameArea = findViewById<View>(R.id.game_area) ?: return
        val shellWebView = findViewById<View>(R.id.shell_webview)
        val nativeBrowserContainer = findViewById<View>(R.id.native_browser_container)
        val cameraPreview = findViewById<android.view.TextureView>(R.id.camera_preview)

        val overlayViews = listOfNotNull(shellWebView, nativeBrowserContainer, cameraPreview)
        val allScreenViews = listOfNotNull(surface, shellWebView, nativeBrowserContainer, cameraPreview)
        allScreenViews.forEach { (it.parent as? ViewGroup)?.clipChildren = false }

        val duration = if (animate) 300L else 0L

        fun applyTo(target: View, sx: Float, sy: Float, ty: Float) {
            target.animate().cancel()
            if (duration > 0L) {
                target.animate()
                    .scaleX(sx)
                    .scaleY(sy)
                    .translationY(ty)
                    .setDuration(duration)
                    .start()
            } else {
                target.scaleX = sx
                target.scaleY = sy
                target.translationY = ty
            }
        }

        when (screenMode) {
            SCREEN_MODE_ENLARGED -> {
                val (scale, offsetY) = if (gameArea.height > 0 && rootView.height > 0) {
                    val scaleH = rootView.height.toFloat() / gameArea.height.toFloat()
                    val scaleW = if (gameArea.width > 0) rootView.width.toFloat() / gameArea.width.toFloat() else scaleH
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                    val bestScale = minOf(scaleH, scaleW)

                    val rootLoc = IntArray(2)
                    val refLoc = IntArray(2)
                    rootView.getLocationInWindow(rootLoc)
<<<<<<< HEAD
                    refView.getLocationInWindow(refLoc)

                    val rootCenterY = rootLoc[1] + rootView.height / 2f
                    val refNaturalCenterY = (refLoc[1] - refView.translationY) + refView.height / 2f
=======
                    gameArea.getLocationInWindow(refLoc)
                    val rootCenterY = rootLoc[1] + rootView.height / 2f
                    val refNaturalCenterY = (refLoc[1] - gameArea.translationY) + gameArea.height / 2f
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                    bestScale to (rootCenterY - refNaturalCenterY)
                } else {
                    1.0f to 0f
                }
<<<<<<< HEAD

                screenViews.forEach { target ->
                    target.animate()
                        .scaleX(targetScale)
                        .scaleY(targetScale)
                        .translationY(targetTranslationY)
                        .setDuration(300)
                        .start()
                }

                controlHaptic(view)
            }
=======
                allScreenViews.forEach { applyTo(it, scale, scale, offsetY) }
            }
            SCREEN_MODE_FULL_SCOPE -> {
                // GLSurfaceView renders directly at full aspect-fit or stretched resolution via glViewport
                applyTo(surface, 1.0f, 1.0f, 0f)
                val availW = gameArea.width.toFloat().coerceAtLeast(1f)
                val availH = gameArea.height.toFloat().coerceAtLeast(1f)
                val (ox, oy) = if (fullScopeStretch) {
                    val rect = displayRect(availW.toInt(), availH.toInt(), 320, 240, DISPLAY_SCALE_FULL_ASPECT)
                    (availW / rect.width.coerceAtLeast(1)) to (availH / rect.height.coerceAtLeast(1))
                } else {
                    1.0f to 1.0f
                }
                overlayViews.forEach { applyTo(it, ox, oy, 0f) }
            }
            else -> {
                allScreenViews.forEach { applyTo(it, 1.0f, 1.0f, 0f) }
            }
        }

        if (::surface.isInitialized && surface.visibility == View.VISIBLE) {
            surface.requestRender()
        }
    }

    private fun revealFullscreenHudTemporarily() {
        if (!::fullscreenHudPill.isInitialized || screenMode != SCREEN_MODE_FULL_SCOPE) return
        mainHandler.removeCallbacks(hideHudRunnable)
        fullscreenHudPill.animate().cancel()
        if (fullscreenHudPill.visibility != View.VISIBLE) {
            fullscreenHudPill.alpha = 0f
            fullscreenHudPill.visibility = View.VISIBLE
        }
        fullscreenHudPill.animate()
            .alpha(0.92f)
            .setDuration(180)
            .start()
        mainHandler.postDelayed(hideHudRunnable, HUD_AUTO_HIDE_MS)
    }

    private fun hideFullscreenHud() {
        if (!::fullscreenHudPill.isInitialized) return
        mainHandler.removeCallbacks(hideHudRunnable)
        fullscreenHudPill.animate().cancel()
        if (fullscreenHudPill.visibility == View.VISIBLE) {
            fullscreenHudPill.animate()
                .alpha(0f)
                .setDuration(180)
                .withEndAction { fullscreenHudPill.visibility = View.GONE }
                .start()
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        }
    }

    @Suppress("DEPRECATION")
    private fun controlHaptic(view: View) {
        if (VibrationHost.isGameVibrating()) return
        if (!view.isHapticFeedbackEnabled || android.provider.Settings.System.getInt(
                contentResolver, android.provider.Settings.System.HAPTIC_FEEDBACK_ENABLED, 1
            ) == 0
        ) return
        val vibrator = getSystemService(android.content.Context.VIBRATOR_SERVICE) as? android.os.Vibrator
        val applied = runCatching {
            if (vibrator == null || !vibrator.hasVibrator()) false
            else {
                if (android.os.Build.VERSION.SDK_INT >= 26) {
                    val amplitude = if (vibrator.hasAmplitudeControl()) 180 else android.os.VibrationEffect.DEFAULT_AMPLITUDE
                    vibrator.vibrate(android.os.VibrationEffect.createOneShot(30L, amplitude))
                } else vibrator.vibrate(30L)
                true
            }
        }.getOrDefault(false)
        if (!applied) view.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS)
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun bindVk(viewId: Int, vk: Int) {
        val btn = findViewById<View?>(viewId) ?: return
        btn.setOnTouchListener { v, event ->
            val handle = session
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    if (heldVirtualKeys.add(vk)) {
                        acquireGuestKey(handle, vk)
                        controlHaptic(v)
                    }
                    v.isPressed = true
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    if (heldVirtualKeys.remove(vk)) releaseGuestKey(handle, vk)
                    v.isPressed = false
                    if (event.actionMasked == MotionEvent.ACTION_UP) v.performClick()
                }
            }
            true
        }
    }

    private fun mapTouchToGame(v: View, event: MotionEvent, frame: FrameSnapshot): Pair<Int, Int>? {
<<<<<<< HEAD
        return displayPointToGuest(event.x, event.y, v.width, v.height, frame.width, frame.height, rotationDegrees, displayScale)
=======
        return displayPointToGuest(event.x, event.y, v.width, v.height, frame.width, frame.height, rotationDegrees, effectiveDisplayScale())
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    }

    data class FrameSnapshot(val width: Int, val height: Int, val rgba: ByteArray, val rgbaOffset: Int)

    companion object {
        const val EXTRA_GAME_ID = "com.pockethle.app.EXTRA_GAME_ID"
        const val EXTRA_GAME_NAME = "com.pockethle.app.EXTRA_GAME_NAME"

<<<<<<< HEAD
=======
        private const val SCREEN_MODE_STANDARD = 0
        private const val SCREEN_MODE_ENLARGED = 1
        private const val SCREEN_MODE_FULL_SCOPE = 2
        private const val HUD_AUTO_HIDE_MS = 3500L

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        private const val VK_UP = 0x26
        private const val VK_DOWN = 0x28
        private const val VK_LEFT = 0x25
        private const val VK_RIGHT = 0x27
        private const val VK_RETURN = 0x0D
        private const val VK_SPACE = 0x20
        private const val VK_TAB = 0x09
        private const val VK_SHIFT = 0x10
        private const val VK_CTRL = 0x11
        private const val VK_ESCAPE = 0x1B
        private const val VK_F1 = 0x70
        private const val VK_F2 = 0x71
        private const val VK_F3 = 0x72
        private const val VK_F11 = 0x7A
        private const val POLL_INTERVAL_MS = 16L
    }
<<<<<<< HEAD
}
=======
}
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
