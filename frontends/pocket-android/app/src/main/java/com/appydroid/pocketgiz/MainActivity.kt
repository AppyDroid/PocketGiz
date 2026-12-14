package com.appydroid.pocketgiz

import android.content.Intent
import android.net.Uri
import android.os.Bundle
<<<<<<< HEAD
import android.provider.OpenableColumns
import android.view.Menu
import android.view.MenuItem
=======
import android.os.SystemClock
import android.provider.OpenableColumns
import android.view.InputDevice
import android.view.KeyEvent
import android.view.Menu
import android.view.MenuItem
import android.view.MotionEvent
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
import android.view.View
import android.widget.ScrollView
import android.widget.TextView
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.widget.Toolbar
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.updateLayoutParams
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.GridLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.floatingactionbutton.FloatingActionButton
import com.google.android.material.snackbar.Snackbar
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

/**
 * Library screen — heavily inspired by
 * [j2me-loader](https://github.com/nikita36078/j2me-loader): a
 * RecyclerView of game cards, a "+" floating action button to import a
<<<<<<< HEAD
 * new `.CAB`, and per-card overflow menu (Run / Settings / Remove).
=======
 * new `.CAB`, per-card overflow menu (Run / Settings / Remove), and
 * full D-pad/analog-stick navigation for Android gaming handhelds.
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
 */
class MainActivity : AppCompatActivity() {

    private lateinit var adapter: GameAdapter
    private lateinit var recycler: RecyclerView
    private lateinit var emptyState: TextView
<<<<<<< HEAD
=======
    private lateinit var fabImport: FloatingActionButton
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    private lateinit var rootDir: String

    private var isServerRunning = false
    private var serverSocket: java.net.ServerSocket? = null
    private var hidingForShellBoot = false

<<<<<<< HEAD
=======
    private var lastStickNavDir = 0
    private var lastStickNavTime = 0L

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    private val prefs by lazy { getSharedPreferences("PocketGizPrefs", android.content.Context.MODE_PRIVATE) }

    private val importGame = registerForActivityResult(
        ActivityResultContracts.OpenDocument(),
    ) { uri ->
        if (uri != null) handleImport(uri)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.decorView.setBackgroundColor(android.graphics.Color.parseColor("#131314"))
        rootDir = LibraryPaths.root(this)
        LibraryPaths.ensureGtShellRegistered(rootDir)

        // --- AUTO-BOOT TO GTSHELL (ON BY DEFAULT) ---
        // Only trigger on fresh boot (savedInstanceState == null) so backing out of the shell doesn't loop you back in
        val bootToShell = prefs.getBoolean("boot_to_shell", true)
        if (bootToShell && savedInstanceState == null) {
            hidingForShellBoot = true
            startActivity(
                Intent(this, GameActivity::class.java)
                    .putExtra(GameActivity.EXTRA_GAME_ID, "GTSHELL")
                    .putExtra(GameActivity.EXTRA_GAME_NAME, "Gizmondo GTShell")
            )
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }

        setContentView(R.layout.activity_main)

        // Keep Main UI invisible during the initial handoff to GTShell so it never blinks on screen
        if (hidingForShellBoot) {
            findViewById<View>(android.R.id.content).visibility = View.INVISIBLE
        }

        // Fire up the local webhost in the background deactivated for manual turn on
        //startLocalWebHost()

        setSupportActionBar(findViewById<Toolbar>(R.id.toolbar))

        android.webkit.WebView.setWebContentsDebuggingEnabled(true)

        androidx.core.view.WindowCompat.setDecorFitsSystemWindows(window, false)
        androidx.core.view.WindowInsetsControllerCompat(window, window.decorView).let { controller ->
            controller.hide(androidx.core.view.WindowInsetsCompat.Type.systemBars())
            controller.systemBarsBehavior = androidx.core.view.WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }

        rootDir = LibraryPaths.root(this)
        emptyState = findViewById(R.id.empty_state)
        recycler = findViewById(R.id.recycler)
<<<<<<< HEAD

        val fab = findViewById<FloatingActionButton>(R.id.fab_import)
=======
        fabImport = findViewById(R.id.fab_import)

        val baseRecyclerBottomPadding = recycler.paddingBottom
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(android.R.id.content)) { _, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            recycler.setPadding(
                recycler.paddingLeft,
                recycler.paddingTop,
                recycler.paddingRight,
<<<<<<< HEAD
                recycler.paddingBottom + systemBars.bottom
            )
            fab.updateLayoutParams<androidx.coordinatorlayout.widget.CoordinatorLayout.LayoutParams> {
=======
                baseRecyclerBottomPadding + systemBars.bottom
            )
            fabImport.updateLayoutParams<androidx.coordinatorlayout.widget.CoordinatorLayout.LayoutParams> {
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                bottomMargin = systemBars.bottom + 16
                rightMargin = systemBars.right + 16
            }
            insets
        }

        adapter = GameAdapter(
            onRun = { entry -> launchGame(entry) },
            onSettings = { entry ->
                if (entry.id == "GTSHELL") {
                    LibraryPaths.ensureGtShellRegistered(rootDir)
                }
                startActivity(
                    Intent(this, GameSettingsActivity::class.java)
                        .putExtra(GameSettingsActivity.EXTRA_GAME_ID, entry.id)
                        .putExtra(GameSettingsActivity.EXTRA_GAME_NAME, entry.displayName),
                )
            },
            onRemove = { entry -> confirmRemove(entry) },
            onRename = { entry -> renameGame(entry) },
            onInformation = { entry -> showInformation(entry) },
            libraryRoot = rootDir,
        )
        recycler.layoutManager = GridLayoutManager(this, gridSpanCount())
        recycler.adapter = adapter
        val tabs = findViewById<com.google.android.material.tabs.TabLayout>(R.id.platform_tabs)
        tabs.addTab(tabs.newTab().setText("Gizmondo Games Library"), true)

<<<<<<< HEAD
        fab.setOnClickListener {
=======
        fabImport.setOnClickListener {
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
            importGame.launch(arrayOf("application/vnd.ms-cab-compressed", "application/x-rar-compressed", "application/zip", "application/octet-stream", "*/*"))
        }
    }

    override fun onResume() {
        super.onResume()
        if (!hidingForShellBoot) {
            findViewById<View>(android.R.id.content).visibility = View.VISIBLE
        }
        // Claim the stream tracker for the Main Menu
        RemoteConsole.activeWindow = this.window
        refreshLibrary()
    }

    override fun onPause() {
        super.onPause()
        if (hidingForShellBoot) {
            hidingForShellBoot = false
        }
    }

<<<<<<< HEAD
=======
    private fun ensureLibraryCardFocused(): Boolean {
        if (!::recycler.isInitialized || adapter.itemCount == 0 || recycler.visibility != View.VISIBLE) return false
        val focused = currentFocus
        if (focused != null && recycler.findContainingItemView(focused) != null) return true
        val firstHolder = recycler.findViewHolderForAdapterPosition(0)
        if (firstHolder != null) {
            firstHolder.itemView.requestFocus()
            return true
        }
        recycler.scrollToPosition(0)
        recycler.post {
            recycler.findViewHolderForAdapterPosition(0)?.itemView?.requestFocus()
        }
        return true
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) {
            when (event.keyCode) {
                KeyEvent.KEYCODE_BUTTON_START -> {
                    startActivity(Intent(this, SettingsActivity::class.java))
                    return true
                }
                KeyEvent.KEYCODE_BUTTON_SELECT -> {
                    fabImport.performClick()
                    return true
                }
                KeyEvent.KEYCODE_DPAD_UP,
                KeyEvent.KEYCODE_DPAD_DOWN,
                KeyEvent.KEYCODE_DPAD_LEFT,
                KeyEvent.KEYCODE_DPAD_RIGHT -> {
                    val focused = currentFocus
                    if (focused == null || recycler.findContainingItemView(focused) == null) {
                        if (ensureLibraryCardFocused()) return true
                    }
                }
                KeyEvent.KEYCODE_BUTTON_A -> {
                    val focused = currentFocus
                    if (focused != null && recycler.findContainingItemView(focused) != null) {
                        focused.performClick()
                        return true
                    }
                    if (ensureLibraryCardFocused()) return true
                }
            }
        }
        return super.dispatchKeyEvent(event)
    }

    override fun dispatchGenericMotionEvent(event: MotionEvent): Boolean {
        val isJoystick = (event.source and InputDevice.SOURCE_JOYSTICK == InputDevice.SOURCE_JOYSTICK) ||
                (event.source and InputDevice.SOURCE_GAMEPAD == InputDevice.SOURCE_GAMEPAD)
        if (isJoystick && event.action == MotionEvent.ACTION_MOVE) {
            val axisX = listOf(
                event.getAxisValue(MotionEvent.AXIS_HAT_X),
                event.getAxisValue(MotionEvent.AXIS_X)
            ).maxByOrNull { kotlin.math.abs(it) } ?: 0f
            val axisY = listOf(
                event.getAxisValue(MotionEvent.AXIS_HAT_Y),
                event.getAxisValue(MotionEvent.AXIS_Y)
            ).maxByOrNull { kotlin.math.abs(it) } ?: 0f

            val dirKey = when {
                kotlin.math.abs(axisX) >= kotlin.math.abs(axisY) && axisX <= -0.55f -> KeyEvent.KEYCODE_DPAD_LEFT
                kotlin.math.abs(axisX) >= kotlin.math.abs(axisY) && axisX >= 0.55f -> KeyEvent.KEYCODE_DPAD_RIGHT
                axisY <= -0.55f -> KeyEvent.KEYCODE_DPAD_UP
                axisY >= 0.55f -> KeyEvent.KEYCODE_DPAD_DOWN
                else -> 0
            }

            if (dirKey == 0) {
                lastStickNavDir = 0
                return true
            }

            val now = SystemClock.uptimeMillis()
            if (dirKey != lastStickNavDir || now - lastStickNavTime >= 180L) {
                lastStickNavDir = dirKey
                lastStickNavTime = now
                val focused = currentFocus
                if (focused == null || recycler.findContainingItemView(focused) == null) {
                    ensureLibraryCardFocused()
                } else {
                    dispatchKeyEvent(KeyEvent(now, now, KeyEvent.ACTION_DOWN, dirKey, 0))
                    dispatchKeyEvent(KeyEvent(now, now, KeyEvent.ACTION_UP, dirKey, 0))
                }
            }
            return true
        }
        return super.dispatchGenericMotionEvent(event)
    }

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    override fun onCreateOptionsMenu(menu: Menu): Boolean {
        menuInflater.inflate(R.menu.main_menu, menu)

        // Dynamically inject the Boot to Shell toggle
        val bootState = prefs.getBoolean("boot_to_shell", true)
        val shellToggle = menu.add(Menu.NONE, 9998, 0, if (bootState) "Boot GTShell: ON" else "Boot GTShell: OFF")
        shellToggle.setShowAsAction(MenuItem.SHOW_AS_ACTION_ALWAYS)

        // Dynamically inject the Cast toggle next to the 3-dots menu
        val castToggle = menu.add(Menu.NONE, 9999, 1, if (isServerRunning) "WebCast: ON" else "WebCast: OFF")
        castToggle.setShowAsAction(MenuItem.SHOW_AS_ACTION_ALWAYS)

        return true
    }

    override fun onOptionsItemSelected(item: MenuItem): Boolean {
        return when (item.itemId) {
            9998 -> {
                val currentState = prefs.getBoolean("boot_to_shell", true)
                val newState = !currentState
                prefs.edit().putBoolean("boot_to_shell", newState).apply()
                item.title = if (newState) "Boot GTShell: ON" else "Boot GTShell: OFF"
                android.widget.Toast.makeText(this, "Auto Booting to GTShell interface " + if (newState) "Enabled" else "Disabled", android.widget.Toast.LENGTH_SHORT).show()
                true
            }
            9999 -> {
                if (isServerRunning) {
                    stopLocalWebHost()
                    item.title = "WebCast: OFF"
                } else {
                    startLocalWebHost()
                    item.title = "WebCast: ON"
                }
                true
            }
            R.id.action_settings -> {
                startActivity(Intent(this, SettingsActivity::class.java))
                true
            }
            R.id.action_about -> {
                val aboutText = """
                    POCKETGIZ BY APPYDROID
                    Powered by a heavily modified fork of the PocketHLE core emulator.
                    
                    Original PocketHLE code is dual-licensed under MIT and Apache 2.0.
                    
                    PocketGiz is a dedicated Gizmondo emulator for Android. Experimental/untested Pocket PC (.cab / .exe) titles also appear in Games and can be adjusted via per-game Screen and Rotation settings.
                    
                    New functions added, Boot to GTshell mode on startup toggle, WEBCAST Toggle.
                    When Boot to GTshell is enabled the App will boot the GTshell UI Automatically.
                    WEBCAST Feature allows you to see and control the emulator on another screen over Wifi
                    Connect your other device to the IP Host address that pops up on the screen.

                    Our Youtube:
                    https://www.youtube.com/@Appy_Dev
                    
                    Our Facebook:
                    https://www.facebook.com/AppyDroid
                    
                    Our TikTok:
                    https://www.tiktok.com/@appy_dev
                    
                    PocketGIZ Help Join our Project Gizmondo reddit:
                    https://www.reddit.com/r/ProjectGizmondo/
                """.trimIndent()

                val messageView = TextView(this).apply {
                    text = aboutText
                    textSize = 16f
                    setPadding(64, 48, 64, 0)
                    autoLinkMask = android.text.util.Linkify.WEB_URLS
                    movementMethod = android.text.method.LinkMovementMethod.getInstance()
                }

                AlertDialog.Builder(this)
                    .setTitle(R.string.about_title)
                    .setView(messageView)
                    .setPositiveButton(android.R.string.ok, null)
                    .setNeutralButton("MIT License") { _, _ ->
                        showLicenseDialog("MIT License", getString(R.string.mit_license_text))
                    }
                    .setNegativeButton("Apache 2.0") { _, _ ->
                        showLicenseDialog("Apache 2.0 License", getString(R.string.apache_license_text))
                    }
                    .show()
                true
            }
            else -> super.onOptionsItemSelected(item)
        }
    }

    private fun showLicenseDialog(title: String, licenseText: String) {
        val scrollView = ScrollView(this)
        val textView = TextView(this).apply {
            text = licenseText
            textSize = 12f
            setPadding(48, 48, 48, 48)
        }
        scrollView.addView(textView)

        AlertDialog.Builder(this)
            .setTitle(title)
            .setView(scrollView)
            .setPositiveButton("Close", null)
            .show()
    }

    private fun gridSpanCount(): Int {
        val widthDp = resources.configuration.screenWidthDp
        return (widthDp / 164).coerceAtLeast(2)
    }

    private fun showInformation(entry: GameEntry) {
        lifecycleScope.launch {
            val result = withContext(Dispatchers.IO) {
                runCatching { JSONObject(NativeBridge.analyzeGame(rootDir, entry.id)) }
            }
            val metadata = result.getOrNull()
            if (metadata == null || !metadata.optBoolean("ok", true)) {
                Snackbar.make(recycler, metadata?.optString("error") ?: "Could not read game information", Snackbar.LENGTH_LONG).show()
            } else GameInformation.show(this@MainActivity, entry.displayName, metadata)
        }
    }

    private fun renameGame(entry: GameEntry) {
        editGameName(entry.id, entry.displayName, "Rename game")
    }

    private fun editGameName(id: String, detectedName: String, title: String) {
        val input = android.widget.EditText(this).apply { setText(detectedName); selectAll(); isSingleLine = true }
        val dialog = AlertDialog.Builder(this).setTitle(title).setView(input)
            .setNegativeButton(android.R.string.cancel, null).setPositiveButton("Accept", null).create()
        dialog.setOnShowListener {
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                val name = input.text.toString().trim()
                if (name.isBlank()) { input.error = "Game name is required"; return@setOnClickListener }
                val result = runCatching { JSONObject(NativeBridge.renameGame(rootDir, id, name)) }.getOrNull()
                if (result?.optBoolean("ok", false) == true) { dialog.dismiss(); refreshLibrary() }
                else input.error = result?.optString("error") ?: "Could not save settings"
            }
        }
        dialog.show()
    }

    private fun refreshLibrary() {
        val raw = NativeBridge.listGames(rootDir)
        val parsed = parseGamesOrToast(raw).toMutableList()

        // Ensure GTSHELL folder exists and always pin it as the first (top-left) entry,
        // even on existing installs where library.json already has GTSHELL sorted alphabetically.
        val shellDir = java.io.File(rootDir, "games/GTSHELL")
        if (!shellDir.exists()) shellDir.mkdirs()

        val shellEntry = GameEntry(
            id = "GTSHELL",
            displayName = "Gizmondo GTShell",
            provider = "System",
            executable = "",
            sourceCab = "",
            importedAt = 0,
            icon = null,
            settings = GameSettings.default()
        )
        val existingShell = parsed.firstOrNull { it.id.equals("GTSHELL", ignoreCase = true) }
        parsed.removeAll { it.id.equals("GTSHELL", ignoreCase = true) }
        parsed.add(0, existingShell ?: shellEntry)

        adapter.submit(parsed)
        if (parsed.isEmpty()) {
            recycler.visibility = View.GONE
            emptyState.visibility = View.VISIBLE
        } else {
            recycler.visibility = View.VISIBLE
            emptyState.visibility = View.GONE
<<<<<<< HEAD
=======
            if (!recycler.isInTouchMode) {
                recycler.post { ensureLibraryCardFocused() }
            }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
        }
    }

    private fun parseGamesOrToast(raw: String): List<GameEntry> {
        return try {
            if (raw.startsWith("{")) {
                val obj = JSONObject(raw)
                if (!obj.optBoolean("ok", true)) {
                    Snackbar.make(
                        recycler,
                        getString(R.string.error_listing_games, obj.optString("error")),
                        Snackbar.LENGTH_LONG,
                    ).show()
                }
                emptyList()
            } else {
                JSONArray(raw)
                GameEntry.listFromJson(raw)
            }
        } catch (e: Exception) {
            Snackbar.make(recycler, "Library parse failed: ${e.message}", Snackbar.LENGTH_LONG).show()
            emptyList()
        }
    }

    private fun handleImport(uri: Uri) {
        val name = queryDisplayName(uri) ?: "import.cab"
        val snack = Snackbar.make(recycler, R.string.import_in_progress, Snackbar.LENGTH_INDEFINITE)
        snack.show()
        lifecycleScope.launch {
            val result = withContext(Dispatchers.IO) {
                runCatching {
                    val cabFile = LibraryPaths.copyUriToCache(this@MainActivity, uri, name)
                    try {
                        importArchiveOrExe(cabFile)
                    } finally {
                        cabFile.delete()
                    }
                }
            }
            snack.dismiss()
            result.fold(
                onSuccess = { raw ->
                    handleImportResult(raw)
                    refreshLibrary()
                },
                onFailure = { err ->
                    Snackbar.make(
                        recycler,
                        getString(R.string.import_failed, err.message ?: "unknown"),
                        Snackbar.LENGTH_LONG,
                    ).show()
                },
            )
        }
    }

    private fun importArchiveOrExe(file: java.io.File): String {
        val signature = file.inputStream().use { input ->
            ByteArray(4).also { buffer ->
                var offset = 0
                while (offset < buffer.size) {
                    val count = input.read(buffer, offset, buffer.size - offset)
                    if (count < 0) break
                    offset += count
                }
            }
        }
        val isZip = signature[0] == 'P'.code.toByte() &&
                signature[1] == 'K'.code.toByte() &&
                (signature[2] == 3.toByte() || signature[2] == 5.toByte() || signature[2] == 7.toByte())
        val isCab = signature.contentEquals(byteArrayOf(
            'M'.code.toByte(),
            'S'.code.toByte(),
            'C'.code.toByte(),
            'F'.code.toByte(),
        ))
        val isExe = signature[0] == 'M'.code.toByte() && signature[1] == 'Z'.code.toByte()

        return when {
            isZip -> NativeBridge.importZip(rootDir, file.absolutePath)
            isCab -> NativeBridge.importCab(rootDir, file.absolutePath)
            isExe -> NativeBridge.importExe(rootDir, file.absolutePath)
            file.extension.equals("rar", ignoreCase = true) ->
                NativeBridge.importRar(rootDir, file.absolutePath)
            file.extension.equals("zip", ignoreCase = true) -> NativeBridge.importZip(rootDir, file.absolutePath)
            file.extension.equals("cab", ignoreCase = true) -> NativeBridge.importCab(rootDir, file.absolutePath)
            file.extension.equals("exe", ignoreCase = true) -> NativeBridge.importExe(rootDir, file.absolutePath)
            else -> error("Unsupported file: choose a RAR, ZIP, CAB, or ARM EXE, or a Windows installer")
        }
    }

    private fun handleImportResult(raw: String) {
        try {
            val obj = JSONObject(raw)
            if (!obj.optBoolean("ok", true)) {
                Snackbar.make(
                    recycler,
                    getString(R.string.import_failed, obj.optString("error")),
                    Snackbar.LENGTH_LONG,
                ).show()
                return
            }
            val name = obj.optString("display_name", obj.optString("id", "?"))
            val id = obj.getString("id")
            val isCollection = obj.optString("source_cab").startsWith("gzga-collection:")
            if (!isCollection) {
                editGameName(id, name, "Confirm game name")
            }
            Snackbar.make(
                recycler,
                "Installed successfully",
                Snackbar.LENGTH_SHORT,
            ).show()
        } catch (e: Exception) {
            Snackbar.make(recycler, raw, Snackbar.LENGTH_LONG).show()
        }
    }

    private fun queryDisplayName(uri: Uri): String? {
        return contentResolver.query(uri, null, null, null, null)?.use { c ->
            val ix = c.getColumnIndex(OpenableColumns.DISPLAY_NAME)
            if (ix >= 0 && c.moveToFirst()) c.getString(ix) else null
        }
    }

    private fun confirmRemove(entry: GameEntry) {
        AlertDialog.Builder(this)
            .setTitle(R.string.remove_title)
            .setMessage(getString(R.string.remove_message, entry.displayName))
            .setPositiveButton(R.string.remove) { _, _ ->
                val raw = NativeBridge.removeGame(rootDir, entry.id)
                val obj = runCatching { JSONObject(raw) }.getOrNull()
                if (obj?.optBoolean("ok") == true) {
                    refreshLibrary()
                } else {
                    Snackbar.make(
                        recycler,
                        obj?.optString("error") ?: raw,
                        Snackbar.LENGTH_LONG,
                    ).show()
                }
            }
            .setNegativeButton(android.R.string.cancel, null)
            .show()
    }

    private fun launchGame(entry: GameEntry) {
        startActivity(
            Intent(this, GameActivity::class.java)
                .putExtra(GameActivity.EXTRA_GAME_ID, entry.id)
                .putExtra(GameActivity.EXTRA_GAME_NAME, entry.displayName),
        )
    }

    // --- POCKETGIZ REMOTE CONSOLE SERVER ---

    @OptIn(kotlinx.coroutines.DelicateCoroutinesApi::class)
    private fun startLocalWebHost() {
        if (isServerRunning) return
        isServerRunning = true

        kotlinx.coroutines.GlobalScope.launch(kotlinx.coroutines.Dispatchers.IO) {
            try {
                serverSocket = java.net.ServerSocket(8080)

                withContext(kotlinx.coroutines.Dispatchers.Main) {
                    val ip = getLocalIpAddress()
                    android.widget.Toast.makeText(
                        this@MainActivity,
                        "WebHost running at http://$ip:8080",
                        android.widget.Toast.LENGTH_LONG
                    ).show()
                }

                while (isServerRunning) {
                    val client = serverSocket?.accept() ?: break
                    launch(kotlinx.coroutines.Dispatchers.IO) { handleClientRequest(client) }
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    private fun stopLocalWebHost() {
        if (!isServerRunning) return
        isServerRunning = false
        try {
            serverSocket?.close()
            serverSocket = null
        } catch (e: Exception) {
            e.printStackTrace()
        }
        android.widget.Toast.makeText(this, "Remote Console Stopped", android.widget.Toast.LENGTH_SHORT).show()
    }

    private fun handleClientRequest(client: java.net.Socket) {
        try {
            val reader = java.io.BufferedReader(java.io.InputStreamReader(client.inputStream))
            val writer = java.io.OutputStreamWriter(client.outputStream)
            val requestLine = reader.readLine()

            if (requestLine != null) {
                if (requestLine.startsWith("GET /stream")) {
                    serveVideoStream(client, writer)
                    return
                } else if (requestLine.startsWith("GET /touch")) {
                    try {
                        val uriString = requestLine.split(" ")[1]

                        @OptIn(kotlinx.coroutines.DelicateCoroutinesApi::class)
                        kotlinx.coroutines.GlobalScope.launch(kotlinx.coroutines.Dispatchers.Main) {
                            try {
                                val uri = android.net.Uri.parse("http://localhost$uriString")
                                val px = uri.getQueryParameter("px")?.toFloatOrNull() ?: 0f
                                val py = uri.getQueryParameter("py")?.toFloatOrNull() ?: 0f
                                val action = uri.getQueryParameter("action")?.toIntOrNull() ?: 0

                                val targetWindow = RemoteConsole.activeWindow ?: return@launch
                                val decor = targetWindow.decorView
                                val x = px * decor.width.toFloat()
                                val y = py * decor.height.toFloat()
                                val time = android.os.SystemClock.uptimeMillis()

                                val event = android.view.MotionEvent.obtain(time, time, action, x, y, 0)
                                decor.dispatchTouchEvent(event)
                                event.recycle()
                            } catch (e: Exception) {
                                e.printStackTrace()
                            }
                        }
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }

                    writer.write("HTTP/1.1 200 OK\r\nConnection: close\r\n\r\nOK")
                    writer.flush()

                } else {
                    val htmlBody = """
                        <!DOCTYPE html>
                        <html>
                        <head>
                            <title>PocketGiz</title>
                            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
                            <meta name="apple-mobile-web-app-capable" content="yes">
                            <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
                            <style>
                                body, html { margin: 0; padding: 0; width: 100vw; height: 100vh; background: #000; overflow: hidden; }
                                #screen { width: 100%; height: 100%; object-fit: contain; display: block; }
                            </style>
                        </head>
                        <body>
                            <img id="screen" src="/stream" draggable="false" onerror="this.src=''" alt="Connecting to PocketGiz..." />
                            
                            <script>
                                const img = document.getElementById('screen');
                                
                                function sendTouch(clientX, clientY, action) {
                                    const rect = img.getBoundingClientRect();
                                    const px = (clientX - rect.left) / rect.width;
                                    const py = (clientY - rect.top) / rect.height;
                                    fetch('/touch?px=' + px + '&py=' + py + '&action=' + action);
                                }

                                img.addEventListener('mousedown', e => { e.preventDefault(); sendTouch(e.clientX, e.clientY, 0); });
                                img.addEventListener('mouseup', e => { e.preventDefault(); sendTouch(e.clientX, e.clientY, 1); });
                                
                                img.addEventListener('touchstart', e => { 
                                    e.preventDefault(); 
                                    sendTouch(e.touches[0].clientX, e.touches[0].clientY, 0); 
                                }, {passive: false});
                                
                                img.addEventListener('touchend', e => { 
                                    e.preventDefault(); 
                                    sendTouch(e.changedTouches[0].clientX, e.changedTouches[0].clientY, 1); 
                                }, {passive: false});
                            </script>
                        </body>
                        </html>
                    """.trimIndent()

                    writer.write("HTTP/1.1 200 OK\r\n")
                    writer.write("Content-Type: text/html\r\n")
                    writer.write("Connection: close\r\n\r\n")
                    writer.write(htmlBody)
                    writer.flush()
                }
            }
            client.close()
        } catch (_: Exception) {}
    }

    private fun serveVideoStream(client: java.net.Socket, writer: java.io.OutputStreamWriter) {
        try {
            val out = client.outputStream
            writer.write("HTTP/1.1 200 OK\r\n")
            writer.write("Content-Type: multipart/x-mixed-replace; boundary=--PocketGizFrame\r\n")
            writer.write("Connection: keep-alive\r\n\r\n")
            writer.flush()

            val handlerThread = android.os.HandlerThread("PixelCopyThread").apply { start() }
            val handler = android.os.Handler(handlerThread.looper)

            var windowBitmap: android.graphics.Bitmap? = null
            var surfaceBitmap: android.graphics.Bitmap? = null
            var compositeBitmap: android.graphics.Bitmap? = null
            val stream = java.io.ByteArrayOutputStream()

            while (isServerRunning && !client.isClosed) {
                val targetWindow = RemoteConsole.activeWindow
                val targetSurface = RemoteConsole.activeSurface

                if (targetWindow == null || targetWindow.decorView.width <= 0 || targetWindow.decorView.height <= 0) {
                    Thread.sleep(33)
                    continue
                }

                val winWidth = targetWindow.decorView.width
                val winHeight = targetWindow.decorView.height

                val useSurface = targetSurface != null && targetSurface.holder.surface.isValid
                val surfWidth = if (useSurface) targetSurface!!.width else 0
                val surfHeight = if (useSurface) targetSurface!!.height else 0

                // Ensure reusable bitmaps match dimensions
                if (windowBitmap == null || windowBitmap!!.width != winWidth || windowBitmap!!.height != winHeight) {
                    windowBitmap?.recycle()
                    windowBitmap = android.graphics.Bitmap.createBitmap(winWidth, winHeight, android.graphics.Bitmap.Config.ARGB_8888)
                }
                if (useSurface && surfWidth > 0 && surfHeight > 0) {
                    if (surfaceBitmap == null || surfaceBitmap!!.width != surfWidth || surfaceBitmap!!.height != surfHeight) {
                        surfaceBitmap?.recycle()
                        surfaceBitmap = android.graphics.Bitmap.createBitmap(surfWidth, surfHeight, android.graphics.Bitmap.Config.ARGB_8888)
                    }
                }
                if (compositeBitmap == null || compositeBitmap!!.width != winWidth || compositeBitmap!!.height != winHeight) {
                    compositeBitmap?.recycle()
                    compositeBitmap = android.graphics.Bitmap.createBitmap(winWidth, winHeight, android.graphics.Bitmap.Config.ARGB_8888)
                }

                val latch = java.util.concurrent.CountDownLatch(if (useSurface) 2 else 1)
                var windowSuccess = false
                var surfaceSuccess = false

                // 1. Capture the Window (UI, buttons, overlays)
                android.view.PixelCopy.request(targetWindow, windowBitmap!!, { result ->
                    if (result == android.view.PixelCopy.SUCCESS) windowSuccess = true
                    latch.countDown()
                }, handler)

                // 2. Capture the Game Surface
                if (useSurface) {
                    android.view.PixelCopy.request(targetSurface!!, surfaceBitmap!!, { result ->
                        if (result == android.view.PixelCopy.SUCCESS) surfaceSuccess = true
                        latch.countDown()
                    }, handler)
                }

                latch.await(100, java.util.concurrent.TimeUnit.MILLISECONDS)

                // 3. Composite layers cleanly
                if (windowSuccess || surfaceSuccess) {
                    val canvas = android.graphics.Canvas(compositeBitmap!!)
                    canvas.drawColor(android.graphics.Color.BLACK)

                    // Draw the game surface first, constrained precisely to the SurfaceView's layout bounds
                    if (useSurface && surfaceSuccess && targetSurface != null) {
                        val location = IntArray(2)
                        targetSurface.getLocationInWindow(location)

                        val srcRect = android.graphics.Rect(0, 0, surfaceBitmap!!.width, surfaceBitmap!!.height)

                        // Respect the exact measured width and height of the SurfaceView view object
                        val dstRect = android.graphics.Rect(
                            location[0],
                            location[1],
                            location[0] + targetSurface.width,
                            location[1] + targetSurface.height
                        )
                        canvas.drawBitmap(surfaceBitmap!!, srcRect, dstRect, null)
                    }

                    // Draw the window UI/buttons on top
                    if (windowSuccess) {
                        canvas.drawBitmap(windowBitmap!!, 0f, 0f, null)
                    }

                    stream.reset()
                    compositeBitmap!!.compress(android.graphics.Bitmap.CompressFormat.JPEG, 40, stream)
                    val jpegBytes = stream.toByteArray()

                    writer.write("--PocketGizFrame\r\n")
                    writer.write("Content-Type: image/jpeg\r\n")
                    writer.write("Content-Length: ${jpegBytes.size}\r\n\r\n")
                    writer.flush()

                    out.write(jpegBytes)
                    out.write("\r\n".toByteArray())
                    out.flush()
                }

                Thread.sleep(33)
            }
            handlerThread.quitSafely()
            windowBitmap?.recycle()
            surfaceBitmap?.recycle()
            compositeBitmap?.recycle()
        } catch (_: Exception) {
        } finally {
            try { client.close() } catch (_: Exception) {}
        }
    }

    private fun getLocalIpAddress(): String {
        try {
            val interfaces = java.net.NetworkInterface.getNetworkInterfaces()
            for (intf in java.util.Collections.list(interfaces)) {
                val addrs = java.util.Collections.list(intf.inetAddresses)
                for (addr in addrs) {
                    if (!addr.isLoopbackAddress && addr is java.net.Inet4Address) {
                        return addr.hostAddress ?: "127.0.0.1"
                    }
                }
            }
        } catch (_: Exception) { }
        return "127.0.0.1"
    }

    override fun onDestroy() {
        super.onDestroy()
        isServerRunning = false
        serverSocket?.close()
    }
}

// Global scope tracker so the stream survives transitioning to the GameActivity
object RemoteConsole {
    var activeWindow: android.view.Window? = null
    var activeSurface: android.view.SurfaceView? = null // Add this!
<<<<<<< HEAD
}
=======
}
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
