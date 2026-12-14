package com.appydroid.pocketgiz

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.widget.Toolbar
import androidx.core.net.toUri
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.preference.ListPreference
import androidx.preference.Preference
import androidx.preference.PreferenceFragmentCompat
import androidx.preference.SeekBarPreference
import androidx.preference.SwitchPreferenceCompat
import org.json.JSONObject

/** Global launcher settings (default backend, log verbosity). */
class SettingsActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_settings)
        setSupportActionBar(findViewById(R.id.toolbar))
        supportActionBar?.setDisplayHomeAsUpEnabled(true)

        // Hides the Android OS status bar (clock/battery) and bottom navigation keys
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).let { controller ->
            controller.hide(WindowInsetsCompat.Type.systemBars())
            controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }

        if (savedInstanceState == null) {
            supportFragmentManager.beginTransaction()
                .replace(R.id.preferences_container, GlobalPreferencesFragment())
                .commit()
        }
    }

    override fun onSupportNavigateUp(): Boolean {
        if (supportFragmentManager.backStackEntryCount > 0) {
            supportFragmentManager.popBackStack()
        } else {
            finish()
        }
        return true
    }

    class GlobalPreferencesFragment : PreferenceFragmentCompat() {
        private lateinit var rootDir: String
        private var current: LauncherConfig = LauncherConfig.default()
        private var positionRequest: DevicePositionRequest? = null
        private var positionPreference: Preference? = null
        private val locationPermissionRequest = registerForActivityResult(
            androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions()
        ) { grants ->
            if (isAdded && lifecycle.currentState.isAtLeast(androidx.lifecycle.Lifecycle.State.STARTED)) {
                if (grants.values.any { it }) {
                    fillDevicePosition()
                } else {
                    android.widget.Toast.makeText(context, "Location permission denied", android.widget.Toast.LENGTH_LONG).show()
                }
            }
        }

        override fun onCreatePreferences(savedInstanceState: Bundle?, rootKey: String?) {
            rootDir = LibraryPaths.root(requireContext())
            current = readConfig() ?: LauncherConfig.default()
            preferenceManager.preferenceDataStore = null
            setPreferencesFromResource(R.xml.preferences_global, null)

            val giz = preferenceManager.createPreferenceScreen(requireContext()).apply {
                key = "gizmondo_options"
                title = "Gizmondo options"
            }
            preferenceScreen.addPreference(giz)

            fun toggle(keyName: String, label: String, checked: Boolean, update: (Boolean) -> Unit) {
                giz.addPreference(SwitchPreferenceCompat(requireContext()).apply {
                    key = keyName
                    title = label
                    isPersistent = false
                    isChecked = checked
                    setOnPreferenceChangeListener { _, value ->
                        update(value as Boolean)
                        writeConfig()
                        true
                    }
                })
            }

            toggle("gprs_enabled", "GPRS/data", current.gprsEnabled) { current = current.copy(gprsEnabled = it) }
<<<<<<< HEAD
           // toggle("gps_fixed_enabled", "Fixed GPS position", current.gpsFixedEnabled) { current = current.copy(gpsFixedEnabled = it) }
=======
            // toggle("gps_fixed_enabled", "Fixed GPS position", current.gpsFixedEnabled) { current = current.copy(gpsFixedEnabled = it) }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)

            giz.addPreference(ListPreference(requireContext()).apply {
                key = "dpad_deadzone"
                title = "D-pad dead zone"
                isPersistent = false
                entries = arrayOf("Small", "Medium", "Large")
                entryValues = arrayOf("small", "medium", "large")

<<<<<<< HEAD
// Read the global string value (defaulting to "small" if missing or unparseable)
=======
                // Read the global string value (defaulting to "small" if missing or unparseable)
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
                value = runCatching { JSONObject(current.originalJson).optString("dpad_deadzone", "small") }.getOrDefault("large")

                summaryProvider = ListPreference.SimpleSummaryProvider.getInstance()
                setOnPreferenceChangeListener { _, v ->
                    // Inject the new value back into the global config JSON
                    val nextJson = current.toJson().put("dpad_deadzone", v.toString())
                    current = current.copy(originalJson = nextJson.toString())
                    writeConfig()
                    true
                }
            })

<<<<<<< HEAD


=======
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
            // Only ONE declaration of 'display' here:
            val display = findPreference<androidx.preference.PreferenceScreen>("display_options")!!
            display.addPreference(ListPreference(requireContext()).apply {
                key = "upscale_filter"
                title = "Upscale filters"
                isPersistent = false
                entries = arrayOf("Reconstruction", "SMAA", "SMAA Soft", "xBRZ", "Bicubic", "Lanczos", "Bilinear", "Nearest")
                entryValues = arrayOf("reconstruction", "smaa", "smaa_soft", "xbrz", "bicubic", "lanczos", "bilinear", "nearest")
                value = current.upscaleFilter
                summaryProvider = ListPreference.SimpleSummaryProvider.getInstance()
                setOnPreferenceChangeListener { _, v ->
                    current = current.copy(upscaleFilter = v.toString())
                    writeConfig()
                    true
                }
            })

            display.addPreference(ListPreference(requireContext()).apply {
                key = "android_display_scale"
                title = "Display scale"
                isPersistent = false
                entries = arrayOf("Auto scale", "×1", "×2", "×3", "×4")
                entryValues = arrayOf("0", "1", "2", "3", "4")
                value = current.displayScale.toString()
                summary = "Auto scale to fit screen or Native x1 x2 x3 x4 presets"
                setOnPreferenceChangeListener { _, v ->
                    current = current.copy(displayScale = v.toString().toInt())
                    writeConfig()
                    true
                }
            })

<<<<<<< HEAD
=======
            val handheldPrefs = requireContext().getSharedPreferences("PocketGizPrefs", android.content.Context.MODE_PRIVATE)

            display.addPreference(ListPreference(requireContext()).apply {
                key = "default_screen_mode"
                title = "Default screen mode"
                isPersistent = false
                entries = arrayOf("Standard (with controls)", "Enlarged (split toolbar)", "Full Scope (handheld fullscreen)")
                entryValues = arrayOf("0", "1", "2")
                value = handheldPrefs.getInt("default_screen_mode", 0).toString()
                summaryProvider = ListPreference.SimpleSummaryProvider.getInstance()
                setOnPreferenceChangeListener { _, v ->
                    handheldPrefs.edit().putInt("default_screen_mode", v.toString().toInt()).apply()
                    true
                }
            })

            display.addPreference(SwitchPreferenceCompat(requireContext()).apply {
                key = "full_scope_stretch"
                title = "Stretch Full Scope to widescreen"
                summary = "Off = crisp 4:3 fit (fills 4:3 handhelds edge-to-edge). On = stretch across 16:9/20:9 panels."
                isPersistent = false
                isChecked = handheldPrefs.getBoolean("full_scope_stretch", false)
                setOnPreferenceChangeListener { _, value ->
                    handheldPrefs.edit().putBoolean("full_scope_stretch", value as Boolean).apply()
                    true
                }
            })

>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
            giz.addPreference(SwitchPreferenceCompat(requireContext()).apply {
                key = "bluetooth_enabled"
                title = "Bluetooth hardware (Classic / RFCOMM)"
                summary = "Use the device Bluetooth for Gizmondo Bluetooth enabled games"
                isPersistent = false
                isChecked = current.bluetoothEnabled
                setOnPreferenceChangeListener { _, value ->
                    current = current.copy(bluetoothEnabled = value as Boolean)
                    writeConfig()
                    true
                }
            })

            giz.addPreference(SwitchPreferenceCompat(requireContext()).apply {
                key = "camera_enabled"
                title = "Camera hardware"
                summary = "Allow games to use the rear android camera"
                isPersistent = false
                isChecked = current.cameraEnabled
                setOnPreferenceChangeListener { _, value ->
                    current = current.copy(cameraEnabled = value as Boolean)
                    writeConfig()
                    true
                }
            })

            giz.addPreference(SwitchPreferenceCompat(requireContext()).apply {
                key = "gps_enabled"
                title = "GPS / device location (GPS1)"
                summary = "Real android device location services"
                isPersistent = false
                isChecked = current.gpsEnabled
                setOnPreferenceChangeListener { _, value ->
                    current = current.copy(gpsEnabled = value as Boolean)
                    writeConfig()
                    true
                }
            })

<<<<<<< HEAD


=======
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
            val input = preferenceManager.createPreferenceScreen(requireContext()).apply {
                key = "input_options"
                title = "Keyboard and controllers"
            }
            preferenceScreen.addPreference(input)

            val keyboard = preferenceManager.createPreferenceScreen(requireContext()).apply {
                key = "keyboard_options"
                title = "Physical keyboard"
            }
            val gamepad = preferenceManager.createPreferenceScreen(requireContext()).apply {
                key = "gamepad_options"
                title = "Physical controller"
            }
            input.addPreference(keyboard)
            input.addPreference(gamepad)

            InputBindings.buttons.forEach { (button, info) ->
                keyboard.addPreference(Preference(requireContext()).apply {
                    key = "keyboard_$button"
                    title = info.first
                    isPersistent = false
                    val snapshot = InputBindings(current)
                    val existing = (0 until snapshot.keyboard.length()).map { snapshot.keyboard.getJSONObject(it) }.find { it.optString("button") == button }?.optJSONArray("keys")
                    summary = existing?.let { (0 until it.length()).joinToString(", ") { i -> it.getString(i) } }?.ifEmpty { "Unassigned" } ?: "Unassigned"
                    setOnPreferenceClickListener {
                        val dialog = androidx.appcompat.app.AlertDialog.Builder(requireContext())
                            .setTitle(info.first)
                            .setMessage("Press a keyboard key (F10 is reserved for screenshots).")
                            .setNegativeButton("Cancel", null)
                            .setNeutralButton("Clear") { _, _ ->
                                saveKeyboardBinding(button, null)
                                summary = "Unassigned"
                            }.create()

                        dialog.setOnKeyListener { _, code, event ->
                            val name = InputBindings.keyName(event)
                            if (code == android.view.KeyEvent.KEYCODE_BACK) {
                                false
                            } else if (event.action == android.view.KeyEvent.ACTION_DOWN && name != null && name != "F10") {
                                saveKeyboardBinding(button, name)
                                summary = name
                                dialog.dismiss()
                                true
                            } else {
                                false
                            }
                        }
                        dialog.show()
                        true
                    }
                })

                gamepad.addPreference(ListPreference(requireContext()).apply {
                    key = "gamepad_$button"
                    title = info.first
                    isPersistent = false
                    entries = (listOf("Unassigned") + InputBindings.controls).toTypedArray()
                    entryValues = (listOf("") + InputBindings.controls).toTypedArray()
                    val map = InputBindings(current).controller
                    value = map.keys().asSequence().firstOrNull { map.optString(it) == button } ?: ""
                    summaryProvider = ListPreference.SimpleSummaryProvider.getInstance()
                    setOnPreferenceChangeListener { _, v ->
                        val next = InputBindings(current).controller
                        next.keys().asSequence().toList().filter { next.optString(it) == button }.forEach { next.remove(it) }
                        if (v.toString().isNotEmpty()) next.put(v.toString(), button)
                        current = current.copy(originalJson = current.toJson().put("gamepad_bindings", next).toString())
                        writeConfig()
                        true
                    }
                })
            }

            findPreference<androidx.preference.PreferenceScreen>("emulator_options")!!.addPreference(SwitchPreferenceCompat(requireContext()).apply {
                key = "log_unimplemented_apis"
                title = "Unimplemented API report"
                isPersistent = false
                isChecked = current.logUnimplementedApis
                summary = "Writes PocketGiz.txt log in the library folder."
                setOnPreferenceChangeListener { _, v ->
                    current = current.copy(logUnimplementedApis = v as Boolean)
                    writeConfig()
                    true
                }
            })

            findPreference<SeekBarPreference>("verbosity")?.apply {
                value = current.verbosity
                setOnPreferenceChangeListener { _, newValue ->
                    current = current.copy(verbosity = (newValue as Int))
                    writeConfig()
                    true
                }
            }

            findPreference<SeekBarPreference>("controls_opacity")?.apply {
                value = (current.controlsOpacity * 100f).toInt().coerceIn(10, 100)
                setOnPreferenceChangeListener { _, newValue ->
                    val percent = (newValue as Int).coerceIn(10, 100)
                    current = current.copy(controlsOpacity = percent / 100f)
                    writeConfig()
                    true
                }
            }

            findPreference<Preference>("library_root")?.summary = rootDir

            if (rootKey != null) {
                preferenceScreen = findPreference<androidx.preference.PreferenceScreen>(rootKey)!!
            }
        }

        override fun onResume() {
            super.onResume()
            current = readConfig() ?: current
        }

        override fun onPreferenceTreeClick(preference: Preference): Boolean {
            if (preference is androidx.preference.PreferenceScreen) {
                parentFragmentManager.beginTransaction()
                    .replace(R.id.preferences_container, GlobalPreferencesFragment().apply { arguments = Bundle().apply { putString(PreferenceFragmentCompat.ARG_PREFERENCE_ROOT, preference.key) } })
                    .addToBackStack(null).commit()
                return true
            }
            return super.onPreferenceTreeClick(preference)
        }

        private fun fillDevicePosition() {
            if (positionRequest != null || !isAdded) return
            val permissions = GpsHost.permissions()
            val granted = permissions.any {
                androidx.core.content.ContextCompat.checkSelfPermission(requireContext(), it) == android.content.pm.PackageManager.PERMISSION_GRANTED
            }
            if (!granted) {
                locationPermissionRequest.launch(permissions)
                return
            }
            positionPreference?.isEnabled = false
            positionPreference?.summary = "Waiting for device position…"
            positionRequest = DevicePositionRequest(requireContext()) { location, message ->
                positionRequest = null
                positionPreference?.isEnabled = true
                if (location != null) {
                    current = readConfig() ?: current
                    current = current.copy(gpsFixedLatitude = location.latitude, gpsFixedLongitude = location.longitude)
                    findPreference<androidx.preference.EditTextPreference>("gps_fixed_latitude")?.text = location.latitude.toString()
                    findPreference<androidx.preference.EditTextPreference>("gps_fixed_longitude")?.text = location.longitude.toString()
                    writeConfig()
                    val timestamp = java.text.DateFormat.getDateTimeInstance().format(java.util.Date(location.time))
                    positionPreference?.summary = "Coordinates copied (position: $timestamp)"
                } else {
                    positionPreference?.summary = message
                    android.widget.Toast.makeText(context, message, android.widget.Toast.LENGTH_LONG).show()
                }
            }
            positionRequest?.start()
        }

        override fun onStop() {
            if (positionRequest != null) {
                positionRequest?.close()
                positionRequest = null
                positionPreference?.isEnabled = true
                positionPreference?.summary = "Position request canceled. Tap Fill to try again."
            }
            super.onStop()
        }

        private fun saveKeyboardBinding(button: String, name: String?) {
            val old = InputBindings(current).keyboard
            val next = org.json.JSONArray()
            var found = false
            for(i in 0 until old.length()) {
                val entry = old.getJSONObject(i)
                if(entry.optString("button") == button) {
                    entry.put("keys", org.json.JSONArray().apply { if(name != null) put(name) })
                    found = true
                }
                else if(name != null) {
                    val keys = entry.optJSONArray("keys") ?: org.json.JSONArray()
                    entry.put("keys", org.json.JSONArray().apply {
                        for(j in 0 until keys.length()) {
                            if(!InputBindings.canonical(keys.getString(j)).equals(InputBindings.canonical(name), true)) {
                                put(keys.getString(j))
                            }
                        }
                    })
                }
                next.put(entry)
            }
            if(!found) {
                next.put(JSONObject().put("button", button).put("keys", org.json.JSONArray().apply { if(name != null) put(name) }))
            }
            current = current.copy(keybindingsJson = next.toString())
            writeConfig()
        }

        private fun readConfig(): LauncherConfig? {
            val raw = NativeBridge.readConfig(rootDir)
            return runCatching {
                val obj = JSONObject(raw)
                if (obj.has("ok") && !obj.optBoolean("ok", true)) null
                else LauncherConfig.fromJson(obj)
            }.getOrNull()
        }

        private fun writeConfig() {
            val result = runCatching { JSONObject(NativeBridge.writeConfig(rootDir, current.toJson().toString())) }.getOrNull()
            if(result?.optBoolean("ok", false) != true) {
                android.widget.Toast.makeText(context, result?.optString("error") ?: "Could not save settings", android.widget.Toast.LENGTH_LONG).show()
            }
        }
    }
<<<<<<< HEAD
}
=======
}
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
