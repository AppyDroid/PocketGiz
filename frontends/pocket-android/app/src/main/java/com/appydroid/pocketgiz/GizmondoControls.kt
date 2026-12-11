package com.appydroid.pocketgiz

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.util.AttributeSet
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView.ScaleType
import androidx.appcompat.widget.AppCompatImageButton

/** Fifteen SDK controls using authentic hardware texture assets. */
class GizmondoControls(context: Context, attrs: AttributeSet? = null) : FrameLayout(context, attrs) {
    private val dp = resources.displayMetrics.density
    private val keys = mutableMapOf<Int, View>()
    val dpad = TouchDpad(context)

    var isLargeLayout = false

    init {
        layoutDirection = View.LAYOUT_DIRECTION_LTR
        isMotionEventSplittingEnabled = true

        fun imageButton(id: Int, drawableRes: Int, label: String): View = AppCompatImageButton(context).apply {
            this.id = id
            contentDescription = label
            setImageResource(drawableRes)
            background = null
            scaleType = ScaleType.FIT_CENTER
            setPadding(0, 0, 0, 0)
            stateListAnimator = null
            keys[id] = this
            addView(this)
        }

        imageButton(R.id.btn_soft1, R.drawable.leftshoulder, "L")
        imageButton(R.id.btn_soft2, R.drawable.rightshoulder, "R")
        imageButton(R.id.btn_a, R.drawable.stopbtn, "Stop")
        imageButton(R.id.btn_c, R.drawable.rewindbtn, "Rewind")
        imageButton(R.id.btn_b, R.drawable.fastforwardbtn, "Forward")
        imageButton(R.id.btn_action, R.drawable.playbtn, "Play")

        addView(dpad)

        val icons = listOf(R.id.btn_piano1, R.id.btn_piano2, R.id.btn_piano3, R.id.btn_piano4, R.id.btn_piano5, R.id.btn_stop_emulation)
        val names = listOf("Home", "Volume", "Brightness", "Geofence", "Fullscreen", "Exit")

        icons.forEachIndexed { index, id ->
            val icon = FunctionButton(context, index).apply {
                this.id = id
                contentDescription = names[index]
                setImageResource(R.drawable.pianokeybtn)
                background = null
                // FIT_XY ensures the graphic stretches vertically to fill the new taller button
                scaleType = ScaleType.FIT_XY
                setPadding(0, 0, 0, 0)
                stateListAnimator = null
            }
            keys[id] = icon
            addView(icon)
        }
    }

    fun clearPressedControls() {
        keys.values.forEach { it.isPressed = false }
        dpad.clearInput()
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val w = MeasureSpec.getSize(widthMeasureSpec)
        val h = MeasureSpec.getSize(heightMeasureSpec)
        setMeasuredDimension(w, h)

        val padSize = (140 * dp).toInt()
        dpad.measure(MeasureSpec.makeMeasureSpec(padSize, MeasureSpec.EXACTLY),
            MeasureSpec.makeMeasureSpec(padSize, MeasureSpec.EXACTLY))

        keys.forEach { (id, v) ->
            val shoulder = id == R.id.btn_soft1 || id == R.id.btn_soft2
            val toolbarScale = ((w / dp - 296f) / 304f).coerceIn(0.1f, 1f)
            val function = id in listOf(R.id.btn_piano1, R.id.btn_piano2, R.id.btn_piano3,
                R.id.btn_piano4, R.id.btn_piano5, R.id.btn_stop_emulation)

            // Make piano keys 36f wide, keep action buttons at 44f, shoulders at 124f
            val bw = if (shoulder) 124f else if (function) 36f else 44f
            val bh = if (shoulder) 74f else if (function) 54f else 44f

            val scale = if (function) toolbarScale else 1f
            v.measure(MeasureSpec.makeMeasureSpec((bw * dp * scale).toInt(), MeasureSpec.EXACTLY),
                MeasureSpec.makeMeasureSpec((bh * dp * scale).toInt(), MeasureSpec.EXACTLY))
        }
    }

    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
        fun place(id: Int, x: Float, y: Float) {
            val v = keys.getValue(id)
            val left = (x - v.measuredWidth / 2).toInt()
            val top = (y - v.measuredHeight / 2).toInt()
            v.layout(left, top, left + v.measuredWidth, top + v.measuredHeight)
        }

        // Lock the D-pad and Action buttons at 74dp to prevent them sliding off screen
        val dpadCenter = 74 * dp
        val actionPadCenter = width - 74 * dp
        val middle = (height / 2f) + 32 * dp
        val shoulderY = middle - 120 * dp

        place(R.id.btn_soft1, dpadCenter, shoulderY)
        place(R.id.btn_soft2, actionPadCenter, shoulderY)

        listOf(R.id.btn_a, R.id.btn_c, R.id.btn_b, R.id.btn_action).forEachIndexed { i, id ->
            val offsets = listOf(0f to -46f, -46f to 0f, 46f to 0f, 0f to 46f)
            place(id, actionPadCenter + offsets[i].first * dp, middle + offsets[i].second * dp)
        }

        val padLeft = (dpadCenter - dpad.measuredWidth / 2f).toInt()
        val padTop = (middle - dpad.measuredHeight / 2f).toInt()
        dpad.layout(padLeft, padTop, padLeft + dpad.measuredWidth, padTop + dpad.measuredHeight)

        val toolbarScale = ((width / dp - 296f) / 304f).coerceIn(0.1f, 1f)
        val unit = dp * toolbarScale
        val topCenter = (54 * unit) / 2f
        val pianoKeys = listOf(R.id.btn_piano1, R.id.btn_piano2, R.id.btn_piano3, R.id.btn_piano4, R.id.btn_piano5, R.id.btn_stop_emulation)

        if (!isLargeLayout) {
            // NORMAL STATE: Grouped together in the center
            val startX = (width / 2f) - (120 * unit)
            pianoKeys.forEachIndexed { i, id -> place(id, startX + (i * 48) * unit, topCenter) }
        } else {
            // LARGE STATE: Split 3 left, 3 right, centered cleanly over the D-pad and Action clusters
            val leftStartX = dpadCenter - (48 * unit)
            val rightStartX = actionPadCenter - (48 * unit)

            for (i in 0..2) place(pianoKeys[i], leftStartX + (i * 48) * unit, topCenter)
            for (i in 3..5) place(pianoKeys[i], rightStartX + ((i - 3) * 48) * unit, topCenter)
        }
    }

    /** Overlays black vector symbols onto the piano key texture. */
    private class FunctionButton(context: Context, private val kind: Int) : AppCompatImageButton(context) {
        private val ink = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.BLACK // Contrast against the PNG asset
            strokeWidth = 1.8f
            strokeCap = Paint.Cap.ROUND
            strokeJoin = Paint.Join.ROUND
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas) // Draws the pianokeybtn.png underneath
            canvas.save()
            // Height is dynamic, so this perfectly centers the vector icon even with the taller button bounds
            canvas.translate(
                width / 2f - 12 * resources.displayMetrics.density,
                height / 2f - 12 * resources.displayMetrics.density
            )
            canvas.scale(resources.displayMetrics.density, resources.displayMetrics.density)
            ink.style = Paint.Style.STROKE

            when (kind) {
                0 -> {
                    ink.style = Paint.Style.FILL; canvas.drawPath(Path().apply {
                        moveTo(2f, 11f); lineTo(5f, 8f); lineTo(5f, 3f); lineTo(8f, 3f); lineTo(8f, 5f)
                        lineTo(12f, 1f); lineTo(23f, 11f); lineTo(20f, 11f); lineTo(20f, 23f)
                        lineTo(14f, 23f); lineTo(14f, 15f); lineTo(10f, 15f); lineTo(10f, 23f)
                        lineTo(4f, 23f); lineTo(4f, 11f); close()
                    }, ink)
                }
                1 -> {
                    ink.style = Paint.Style.FILL; canvas.drawPath(Path().apply {
                        moveTo(2f, 8f); lineTo(6f, 8f); lineTo(12f, 3f); lineTo(12f, 21f)
                        lineTo(6f, 16f); lineTo(2f, 16f); close()
                    }, ink)
                    ink.style = Paint.Style.STROKE
                    canvas.drawArc(RectF(9f, 6f, 21f, 18f), -65f, 130f, false, ink)
                    canvas.drawArc(RectF(6f, 2f, 26f, 22f), -60f, 120f, false, ink)
                }
                2 -> {
                    canvas.drawCircle(12f, 12f, 5f, ink)
                    for (i in 0..7) {
                        val a = i * Math.PI / 4
                        canvas.drawLine(
                            12f + 8f * kotlin.math.cos(a).toFloat(),
                            12f + 8f * kotlin.math.sin(a).toFloat(),
                            12f + 11f * kotlin.math.cos(a).toFloat(),
                            12f + 11f * kotlin.math.sin(a).toFloat(),
                            ink
                        )
                    }
                }
                3 -> {
                    canvas.drawLine(12f, 10f, 12f, 22f, ink)
                    canvas.drawLine(12f, 13f, 6f, 22f, ink)
                    canvas.drawLine(12f, 13f, 18f, 22f, ink)
                    canvas.drawCircle(12f, 8f, 1f, ink)
                    canvas.drawArc(RectF(5f, 1f, 19f, 15f), -150f, 120f, false, ink)
                    canvas.drawArc(RectF(1f, -3f, 23f, 19f), -150f, 120f, false, ink)
                    canvas.drawArc(RectF(5f, 1f, 19f, 15f), 30f, 120f, false, ink)
                    canvas.drawArc(RectF(1f, -3f, 23f, 19f), 30f, 120f, false, ink)
                }
                4 -> {
                    // Fullscreen Expansion Icon [  ]
                    ink.style = Paint.Style.STROKE

                    // Top-Left corner
                    canvas.drawLine(4f, 9f, 4f, 4f, ink)
                    canvas.drawLine(4f, 4f, 9f, 4f, ink)

                    // Top-Right corner
                    canvas.drawLine(20f, 9f, 20f, 4f, ink)
                    canvas.drawLine(20f, 4f, 15f, 4f, ink)

                    // Bottom-Left corner
                    canvas.drawLine(4f, 15f, 4f, 20f, ink)
                    canvas.drawLine(4f, 20f, 9f, 20f, ink)

                    // Bottom-Right corner
                    canvas.drawLine(20f, 15f, 20f, 20f, ink)
                    canvas.drawLine(20f, 20f, 15f, 20f, ink)
                }
                5 -> {
                    canvas.drawLine(7f, 7f, 17f, 17f, ink)
                    canvas.drawLine(17f, 7f, 7f, 17f, ink)
                }
            }
            canvas.restore()
        }
    }
}