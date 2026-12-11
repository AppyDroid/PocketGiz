package com.appydroid.pocketgiz

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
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
 * with a top-right settings cog, full-bleed sticker support, thin edge-to-edge
 * BMP preview banners nestled below the settings cog, and a bottom title capsule.
 */
class GameAdapter(
    private val onRun: (GameEntry) -> Unit,
    private val onSettings: (GameEntry) -> Unit,
    private val onRemove: (GameEntry) -> Unit,
    private val onRename: (GameEntry) -> Unit,
    private val onInformation: (GameEntry) -> Unit,
    private val libraryRoot: String,
) : RecyclerView.Adapter<GameAdapter.ViewHolder>() {

    private var items: List<GameEntry> = emptyList()

    private enum class ArtworkStyle {
        STICKER,
        BANNER,
        SMALL_ICON,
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

        // 2. Extracted cartridge label art renders as a clean wide banner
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

        // 4. Fallback to extracted Windows PE icon
        candidates.add(File(gameDir, "icon.png") to ArtworkStyle.SMALL_ICON)

        for ((file, hintedStyle) in candidates) {
            if (!file.isFile) continue
            val cacheKey = "${file.absolutePath}:${file.lastModified()}"
            artworkCache.get(cacheKey)?.let { return it }

            val bmp = decodeSampledBitmap(file, maxDim = 640) ?: continue
            val style = if (bmp.width <= 64 && bmp.height <= 64) {
                ArtworkStyle.SMALL_ICON
            } else {
                hintedStyle
            }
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

        private val density = view.resources.displayMetrics.density
        private val bannerTopPx = (42 * density).toInt()
        private val bannerBottomPx = (8 * density).toInt()
        private val smallIconSizePx = (44 * density).toInt()
        private val smallIconTopPx = (46 * density).toInt()

        fun bind(entry: GameEntry) {
            title.text = entry.displayName

            val artwork = resolveArtwork(itemView.context, entry)
            val lp = previewImage.layoutParams as FrameLayout.LayoutParams
            previewImage.setPadding(0, 0, 0, 0)

            when (artwork?.style) {
                ArtworkStyle.STICKER -> {
                    lp.width = ViewGroup.LayoutParams.MATCH_PARENT
                    lp.height = ViewGroup.LayoutParams.MATCH_PARENT
                    lp.gravity = Gravity.CENTER
                    lp.topMargin = 0
                    lp.bottomMargin = 0
                    previewImage.layoutParams = lp
                    previewImage.scaleType = ImageView.ScaleType.CENTER_CROP
                    previewImage.setImageBitmap(artwork.bitmap)
                    previewImage.visibility = View.VISIBLE
                    previewFallback.visibility = View.GONE
                }

                ArtworkStyle.BANNER -> {
                    lp.width = ViewGroup.LayoutParams.MATCH_PARENT
                    lp.height = ViewGroup.LayoutParams.MATCH_PARENT
                    lp.gravity = Gravity.CENTER
                    lp.topMargin = bannerTopPx
                    lp.bottomMargin = bannerBottomPx
                    previewImage.layoutParams = lp
                    previewImage.scaleType = ImageView.ScaleType.FIT_CENTER
                    previewImage.setImageBitmap(artwork.bitmap)
                    previewImage.visibility = View.VISIBLE
                    previewFallback.visibility = View.GONE
                }

                ArtworkStyle.SMALL_ICON -> {
                    lp.width = smallIconSizePx
                    lp.height = smallIconSizePx
                    lp.gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
                    lp.topMargin = smallIconTopPx
                    lp.bottomMargin = 0
                    previewImage.layoutParams = lp
                    previewImage.scaleType = ImageView.ScaleType.FIT_CENTER
                    previewImage.setImageBitmap(artwork.bitmap)
                    previewImage.visibility = View.VISIBLE
                    previewFallback.visibility = View.VISIBLE
                    fallbackGlyph?.visibility = View.GONE
                }

                null -> {
                    previewImage.setImageBitmap(null)
                    previewImage.visibility = View.GONE
                    previewFallback.visibility = View.VISIBLE
                    fallbackGlyph?.visibility = View.VISIBLE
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