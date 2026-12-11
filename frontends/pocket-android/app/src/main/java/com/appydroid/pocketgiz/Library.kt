package com.appydroid.pocketgiz

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * Helpers to compute the on-device library root and copy ContentResolver
 * URIs to a real file on disk that the native crate can open with `fs`.
 */
object LibraryPaths {
    /**
     * Root directory of the local PocketHLE library. Sits under
     * the app's external files dir so users can browse/back-up
     * `library.json`, `config.json`, and the per-game `extracted/`
     * folders without root.
     */
    fun root(ctx: Context): String {
        val dir = ctx.getExternalFilesDir(null) ?: ctx.filesDir
        val library = File(dir, "library")
        if (!library.exists()) library.mkdirs()
        return library.absolutePath
    }

    /**
     * Ensures `GTSHELL` is registered as a system entry in `library.json` and
     * `games/GTSHELL/game.json` so `GameSettingsActivity` can read and persist
     * GTShell's universal D-pad dead zone and display preferences.
     *
     * Runs only on startup / settings open (never inside `onResume()`), so it
     * never races with background game imports.
     */
    @Synchronized
    fun ensureGtShellRegistered(rootDir: String) {
        runCatching {
            // Remove any leftover `GTSHELL-2` test entry if present
            val dupDir = File(rootDir, "games/GTSHELL-2")
            if (dupDir.exists()) {
                runCatching { NativeBridge.removeGame(rootDir, "GTSHELL-2") }
                dupDir.deleteRecursively()
            }

            val shellDir = File(rootDir, "games/GTSHELL")
            if (!shellDir.exists()) shellDir.mkdirs()

            val gameJsonFile = File(shellDir, "game.json")
            val libFile = File(rootDir, "library.json")

            val libJson = if (libFile.exists()) {
                runCatching { JSONObject(libFile.readText()) }.getOrElse { JSONObject().put("games", JSONArray()) }
            } else {
                JSONObject().put("games", JSONArray())
            }

            val gamesArray = libJson.optJSONArray("games") ?: JSONArray()
            var shellExistsInLib = false
            for (i in 0 until gamesArray.length()) {
                if (gamesArray.optJSONObject(i)?.optString("id")?.equals("GTSHELL", ignoreCase = true) == true) {
                    shellExistsInLib = true
                    break
                }
            }

            if (shellExistsInLib && gameJsonFile.exists()) {
                return
            }

            // Preserve any existing settings if game.json already exists
            val existingSettings = if (gameJsonFile.exists()) {
                runCatching { JSONObject(gameJsonFile.readText()).optJSONObject("settings") }.getOrNull()
            } else {
                null
            }

            val shellObj = JSONObject().apply {
                put("id", "GTSHELL")
                put("display_name", "Gizmondo GTShell")
                put("provider", "System")
                put("executable", "")
                put("source_cab", "")
                put("install_dir", JSONObject.NULL)
                put("install_dirs", JSONArray())
                put("save_prefix", JSONObject.NULL)
                put("registry", JSONArray())
                put("imported_at", System.currentTimeMillis() / 1000)
                put("icon", JSONObject.NULL)
                put("settings", existingSettings ?: JSONObject().apply {
                    put("cpu_backend", "unicorn")
                    put("max_slices", 0)
                    put("instructions_per_slice", 1000000)
                    put("halt_on_unimplemented", false)
                    put("screen", "landscape")
                    put("rotation", "none")
                    put("dpad_deadzone", "large")
                })
                put("companions", JSONArray())
            }

            if (!gameJsonFile.exists()) {
                gameJsonFile.writeText(shellObj.toString(2))
            }

            if (!shellExistsInLib) {
                gamesArray.put(shellObj)
                libJson.put("games", gamesArray)
                val tmpFile = File(rootDir, "library.json.tmp")
                tmpFile.writeText(libJson.toString(2))
                if (!tmpFile.renameTo(libFile)) {
                    libFile.writeText(libJson.toString(2))
                    tmpFile.delete()
                }
            }
        }.onFailure {
            android.util.Log.e("PocketHLE", "Failed to register GTSHELL in library.json", it)
        }
    }

    /**
     * Copy a `content://` URI (e.g. from the system file picker) to a
     * temp file under `cacheDir/imports/` so the Rust side can `open()`
     * it normally. Returns the absolute path.
     */
    fun copyUriToCache(ctx: Context, uri: android.net.Uri, suggestedName: String): File {
        val cacheRoot = File(ctx.cacheDir, "imports").also { it.mkdirs() }
        val safe = suggestedName
            .lowercase()
            .replace(Regex("[^a-z0-9._-]"), "_")
            .replace(Regex("_+"), "_")
            .trim('_')
            .ifEmpty { "import.cab" }
        val dest = File(cacheRoot, safe)
        ctx.contentResolver.openInputStream(uri)?.use { input ->
            dest.outputStream().use { output ->
                input.copyTo(output)
            }
        } ?: throw java.io.IOException("could not open input stream for $uri")
        return dest
    }
}