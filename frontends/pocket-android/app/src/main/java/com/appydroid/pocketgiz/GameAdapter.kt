package com.appydroid.pocketgiz

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.util.LruCache
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.PopupMenu
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import java.io.File

/**
 * RecyclerView adapter for the library screen — curved dark-denim game cards
 * with a top-right settings cog, full-bleed sticker support, stock 265x160
 * game card template with overlaid BMP banners, and a bottom title capsule.
 */
class GameAdapter(
    private val onRun: (GameEntry) -> Unit,
    private val onSettings: (GameEntry) -> Unit,
    private val onRemove: (GameEntry) -> Unit,
    private val onRename: (GameEntry) -> Unit,
    private val onInformation: (GameEntry) -> Unit,
    private val libraryRoot: String,
) : RecyclerView.Adapter<GameAdapter.ViewHolder>() {

    companion object {
        // Fine-tune these 4 ratios (0.0f..1.0f of the 265x160 game card.bmp) to align the BMP banner:
        private const val BANNER_LEFT_RATIO = 0.012f    // ~3px inset from left edge
        private const val BANNER_RIGHT_RATIO = 0.012f   // ~3px inset from right edge
        private const val BANNER_TOP_RATIO = 0.462f     // ~74px from top (just below the chevrons)
        private const val BANNER_BOTTOM_RATIO = 0.015f  // ~2.5px from bottom edge
    }

    private var items: List<GameEntry> = emptyList()
    private var defaultCardBitmap: Bitmap? = null
    private var defaultCardChecked = false

    private enum class ArtworkStyle {
        STICKER,
        BANNER,
    }

    private data class CachedArtwork(
        val bitmap: Bitmap,
        val style: ArtworkStyle,
    )

    private val artworkCache = object : LruCache<String, CachedArtwork>(48) {}

    fun submit(newItems: List<GameEntry>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_game_grid, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    private fun getDefaultCardBitmap(context: Context): Bitmap? {
        if (defaultCardChecked) return defaultCardBitmap
        defaultCardChecked = true
        defaultCardBitmap = listOf("www/game card.bmp", "game card.bmp").firstNotNullOfOrNull { assetPath ->
            runCatching {
                context.assets.open(assetPath).use { BitmapFactory.decodeStream(it) }
            }.getOrNull()
        }
        return defaultCardBitmap
    }

    private fun resolveArtwork(context: Context, entry: GameEntry): CachedArtwork? {
        if (entry.id == "GTSHELL") {
            val cacheKey = "asset:www/sticker.png"
            artworkCache.get(cacheKey)?.let { return it }
            val bmp = runCatching {
                context.assets.open("www/sticker.png").use { BitmapFactory.decodeStream(it) }
            }.getOrNull() ?: return null
            return CachedArtwork(bmp, ArtworkStyle.STICKER).also {
                artworkCache.put(cacheKey, it)
            }
        }

        val gameDir = File(libraryRoot, "games/${entry.id}")
        val extractedDir = File(gameDir, "extracted")
        val candidates = ArrayList<Pair<File, ArtworkStyle>>()

        // 1. Custom sticker.png keeps full-bleed card presentation
        candidates.add(File(extractedDir, "sticker.png") to ArtworkStyle.STICKER)

        // 2. Extracted cartridge label art renders inside the lower banner slot
        candidates.add(File(gameDir, "cartridge.png") to ArtworkStyle.BANNER)

        // 3. Auto-discover .bmp artwork inside extracted/ (executable folder first, then root)
        if (extractedDir.isDirectory) {
            val exeFile = if (entry.executable.isNotBlank()) {
                val rel = File(gameDir, entry.executable)
                if (rel.exists()) rel else File(extractedDir, entry.executable)
            } else null
            val exeDir = exeFile?.parentFile?.takeIf { it.isDirectory }
            val exeBaseName = exeFile?.nameWithoutExtension

            val searchDirs = listOfNotNull(exeDir, extractedDir).distinctBy {
                runCatching { it.canonicalPath }.getOrDefault(it.absolutePath)
            }

            for (dir in searchDirs) {
                val bmps = dir.listFiles { file ->
                    file.isFile && file.extension.equals("bmp", ignoreCase = true)
                }?.sortedBy { it.name.lowercase() } ?: continue

                if (bmps.isNotEmpty()) {
                    val bestBmp = bmps.firstOrNull {
                        exeBaseName != null && it.nameWithoutExtension.equals(exeBaseName, ignoreCase = true)
                    } ?: bmps.firstOrNull {
                        it.name.equals("autorun.bmp", ignoreCase = true)
                    } ?: bmps.first()
                    candidates.add(bestBmp to ArtworkStyle.BANNER)
                    break
                }
            }
        }

        for ((file, style) in candidates) {
            if (!file.isFile) continue
            val cacheKey = "${file.absolutePath}:${file.lastModified()}"
            artworkCache.get(cacheKey)?.let { return it }

            val bmp = decodeSampledBitmap(file, maxDim = 640) ?: continue
            // Skip tiny 32x32 / 64x64 icons so they fall back to the clean NO PREVIEW.BMP card
            if (bmp.width <= 64 && bmp.height <= 64) continue

            return CachedArtwork(bmp, style).also {
                artworkCache.put(cacheKey, it)
            }
        }
        return null
    }

    private fun decodeSampledBitmap(file: File, maxDim: Int): Bitmap? {
        return runCatching {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeFile(file.absolutePath, bounds)
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null

            var sampleSize = 1
            while (bounds.outWidth / sampleSize > maxDim || bounds.outHeight / sampleSize > maxDim) {
                sampleSize *= 2
            }
            val opts = BitmapFactory.Options().apply { inSampleSize = sampleSize }
            BitmapFactory.decodeFile(file.absolutePath, opts)
        }.getOrNull()
    }

    inner class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        private val title: TextView = view.findViewById(R.id.game_title)
        private val moreBtn: ImageButton = view.findViewById(R.id.btn_more)
        private val previewFallback: View = view.findViewById(R.id.preview_fallback)
        private val previewImage: ImageView = view.findViewById(R.id.game_preview_image)
        private val fallbackGlyph: View? = (previewFallback as? ViewGroup)?.getChildAt(0)

        private val previewContainer = previewImage.parent as FrameLayout
        private val cardBackdropImage = ImageView(view.context).apply {
            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            scaleType = ImageView.ScaleType.FIT_XY
            visibility = View.GONE
        }

        private var currentStyle: ArtworkStyle? = null

        init {
            val previewIdx = previewContainer.indexOfChild(previewImage).coerceAtLeast(0)
            previewContainer.addView(cardBackdropImage, previewIdx)
            previewContainer.addOnLayoutChangeListener { _, left, top, right, bottom, oldLeft, oldTop, oldRight, oldBottom ->
                if ((right - left) != (oldRight - oldLeft) || (bottom - top) != (oldBottom - oldTop)) {
                    if (currentStyle == ArtworkStyle.BANNER) {
                        applyBannerLayout(right - left, bottom - top)
                    }
                }
            }
        }

        private fun applyBannerLayout(containerW: Int, containerH: Int) {
            if (containerW <= 0 || containerH <= 0) return
            val lp = previewImage.layoutParams as FrameLayout.LayoutParams
            lp.width = ViewGroup.LayoutParams.MATCH_PARENT
            lp.height = ViewGroup.LayoutParams.MATCH_PARENT
            lp.gravity = Gravity.TOP or Gravity.START
            lp.leftMargin = (containerW * BANNER_LEFT_RATIO).toInt()
            lp.rightMargin = (containerW * BANNER_RIGHT_RATIO).toInt()
            lp.topMargin = (containerH * BANNER_TOP_RATIO).toInt()
            lp.bottomMargin = (containerH * BANNER_BOTTOM_RATIO).toInt()
            previewImage.layoutParams = lp
        }

        fun bind(entry: GameEntry) {
            title.text = entry.displayName

            val artwork = resolveArtwork(itemView.context, entry)
            val stockCardBmp = getDefaultCardBitmap(itemView.context)
            currentStyle = artwork?.style

            val lp = previewImage.layoutParams as FrameLayout.LayoutParams
            previewImage.setPadding(0, 0, 0, 0)
            previewImage.setBackgroundColor(Color.TRANSPARENT)

            when (artwork?.style) {
                ArtworkStyle.STICKER -> {
                    cardBackdropImage.setImageBitmap(null)
                    cardBackdropImage.visibility = View.GONE

                    lp.width = ViewGroup.LayoutParams.MATCH_PARENT
                    lp.height = ViewGroup.LayoutParams.MATCH_PARENT
                    lp.gravity = Gravity.CENTER
                    lp.leftMargin = 0
                    lp.rightMargin = 0
                    lp.topMargin = 0
                    lp.bottomMargin = 0
                    previewImage.layoutParams = lp
                    previewImage.scaleType = ImageView.ScaleType.CENTER_CROP
                    previewImage.setImageBitmap(artwork.bitmap)
                    previewImage.visibility = View.VISIBLE
                    previewFallback.visibility = View.GONE
                }

                ArtworkStyle.BANNER -> {
                    if (stockCardBmp != null) {
                        cardBackdropImage.setImageBitmap(stockCardBmp)
                        cardBackdropImage.visibility = View.VISIBLE
                    } else {
                        cardBackdropImage.setImageBitmap(null)
                        cardBackdropImage.visibility = View.GONE
                    }

                    val isWideBanner = artwork.bitmap.width >= artwork.bitmap.height * 1.8f
                    previewImage.scaleType = if (isWideBanner) {
                        ImageView.ScaleType.FIT_XY
                    } else {
                        previewImage.setBackgroundColor(Color.parseColor("#DCDCDC"))
                        ImageView.ScaleType.FIT_CENTER
                    }
                    previewImage.setImageBitmap(artwork.bitmap)
                    previewImage.visibility = View.VISIBLE
                    previewFallback.visibility = View.GONE

                    if (previewContainer.width > 0 && previewContainer.height > 0) {
                        applyBannerLayout(previewContainer.width, previewContainer.height)
                    } else {
                        previewContainer.post {
                            applyBannerLayout(previewContainer.width, previewContainer.height)
                        }
                    }
                }

                null -> {
                    previewImage.setImageBitmap(null)
                    previewImage.visibility = View.GONE

                    if (stockCardBmp != null) {
                        cardBackdropImage.setImageBitmap(stockCardBmp)
                        cardBackdropImage.visibility = View.VISIBLE
                        previewFallback.visibility = View.GONE
                    } else {
                        cardBackdropImage.setImageBitmap(null)
                        cardBackdropImage.visibility = View.GONE
                        previewFallback.visibility = View.VISIBLE
                        fallbackGlyph?.visibility = View.VISIBLE
                    }
                }
            }

            itemView.setOnClickListener { onRun(entry) }
            moreBtn.setOnClickListener { anchor -> showOverflowMenu(anchor, entry) }
        }

        private fun showOverflowMenu(anchor: View, entry: GameEntry) {
            val popup = PopupMenu(anchor.context, anchor)
            popup.menu.add(0, 2, 0, R.string.action_play)
            popup.menu.add(0, 4, 1, R.string.action_information)
            popup.menu.add(0, 3, 2, "Rename")
            popup.menu.add(0, 0, 3, R.string.action_settings)
            popup.menu.add(0, 1, 4, R.string.action_remove)
            popup.setOnMenuItemClickListener { item ->
                when (item.itemId) {
                    2 -> onRun(entry)
                    3 -> onRename(entry)
                    4 -> onInformation(entry)
                    0 -> onSettings(entry)
                    1 -> onRemove(entry)
                }
                true
            }
            popup.show()
        }
    }
}