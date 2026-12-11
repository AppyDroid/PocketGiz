package com.appydroid.pocketgiz

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.view.MotionEvent
import android.view.View

/** One continuous touch target: slide without lifting; diagonals hold two keys. */
class TouchDpad(context: Context) : androidx.appcompat.widget.AppCompatImageView(context) {
    var deadZoneRadius: Float = DpadDirections.DEAD_ZONE_RADIUS
        set(value) { field = value.coerceIn(0.16f, 0.45f); clearInput(); invalidate() }
    var onDirectionsChanged: ((View, Int) -> Unit)? = null
    private var pointerId = -1
    private var directions = 0
    private val ink = Paint(Paint.ANTI_ALIAS_FLAG)
    private val arm = RectF()

    init {
        contentDescription = "Directional pad"
        isClickable = true

        // Loads your authentic asset and scales it cleanly to the view bounds
        setImageResource(R.drawable.dpad)
        scaleType = ScaleType.FIT_CENTER
        background = null
    }

    private fun update(mask: Int) {
        if (mask == directions) return
        directions = mask
        invalidate()
        onDirectionsChanged?.invoke(this, mask)
    }

    fun clearInput() {
        pointerId = -1
        update(0)
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                pointerId = event.getPointerId(event.actionIndex)
                parent?.requestDisallowInterceptTouchEvent(true)
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                clearInput()
                parent?.requestDisallowInterceptTouchEvent(false)
                if (event.actionMasked == MotionEvent.ACTION_UP) performClick()
                return true
            }
            MotionEvent.ACTION_POINTER_UP -> {
                if (event.getPointerId(event.actionIndex) == pointerId) clearInput()
                return true
            }
        }
        // A second finger never steals the pad from the original thumb.
        val index = event.findPointerIndex(pointerId)
        if (index >= 0) update(DpadDirections.at(event.getX(index), event.getY(index),
            width.toFloat(), height.toFloat(), deadZoneRadius))
        return true
    }

    override fun performClick(): Boolean { super.performClick(); return true }

    override fun onDetachedFromWindow() { clearInput(); super.onDetachedFromWindow() }

    override fun onDraw(canvas: Canvas) {
        // This natively draws your dpad.png asset
        super.onDraw(canvas)

        // Draws a semi-transparent blue highlight over the pressed direction
        if (directions != 0) {
            canvas.save()
            canvas.scale(width / 140f, height / 140f)
            ink.style = Paint.Style.FILL
            val bits = intArrayOf(DpadDirections.UP, DpadDirections.RIGHT, DpadDirections.DOWN, DpadDirections.LEFT)

            bits.forEachIndexed { i, bit ->
                canvas.save()
                canvas.rotate(i * 90f, 70f, 70f)
                if (directions and bit != 0) {
                    // 0x66 alpha allows the dpad.png texture to show through the highlight
                    ink.color = 0x663288bf.toInt()
                    arm.set(50f, 8f, 90f, 49f)
                    canvas.drawRoundRect(arm, 5f, 5f, ink)
                }
                canvas.restore()
            }
            canvas.restore()
        }
    }
}
