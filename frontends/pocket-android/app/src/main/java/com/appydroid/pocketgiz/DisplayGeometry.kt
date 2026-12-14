package com.appydroid.pocketgiz

<<<<<<< HEAD
internal data class DisplayRect(val left: Int, val top: Int, val width: Int, val height: Int)

/** Pixel-exact rectangle, shared with inverse touch mapping and GL readback. */
internal fun displayRect(viewW: Int, viewH: Int, shownW: Int, shownH: Int, factor: Int): DisplayRect {
    require(shownW > 0 && shownH > 0)
=======
internal const val DISPLAY_SCALE_FULL_ASPECT = -1
internal const val DISPLAY_SCALE_FULL_STRETCH = -2

internal data class DisplayRect(val left: Int, val top: Int, val width: Int, val height: Int)

/** Pixel-exact rectangle (or exact aspect-fit / stretch in Full Scope), shared with inverse touch mapping and GL readback. */
internal fun displayRect(viewW: Int, viewH: Int, shownW: Int, shownH: Int, factor: Int): DisplayRect {
    require(shownW > 0 && shownH > 0)
    if (viewW <= 0 || viewH <= 0) return DisplayRect(0, 0, shownW, shownH)
    if (factor == DISPLAY_SCALE_FULL_STRETCH) {
        return DisplayRect(0, 0, viewW, viewH)
    }
    if (factor == DISPLAY_SCALE_FULL_ASPECT) {
        val scale = minOf(viewW.toFloat() / shownW.toFloat(), viewH.toFloat() / shownH.toFloat())
        val w = (shownW * scale).toInt().coerceIn(1, viewW)
        val h = (shownH * scale).toInt().coerceIn(1, viewH)
        return DisplayRect((viewW - w) / 2, (viewH - h) / 2, w, h)
    }
>>>>>>> a9d231c (Release v4.1: Universal Android handheld support, Full Scope display, and GTShell runtime pre-caching)
    // Auto uses the largest whole-pixel scale that fits. A viewport smaller
    // than the native screen clips at x1; it never introduces fractional scaling.
    val fit=minOf(viewW/shownW,viewH/shownH).coerceAtLeast(1)
    val scale=if(factor<=0) fit else minOf(fit,factor)
    val w=shownW*scale
    val h=shownH*scale
    return DisplayRect((viewW-w)/2,(viewH-h)/2,w,h)
}
internal fun displayPointToGuest(x: Float,y: Float,viewW: Int,viewH: Int,nativeW: Int,nativeH: Int,turn: Int,factor: Int): Pair<Int,Int>? {
    if(viewW<=0 || viewH<=0 || nativeW<=0 || nativeH<=0) return null
    val quarter=turn==90 || turn==270
    val w=if(quarter) nativeH else nativeW;val h=if(quarter) nativeW else nativeH
    val rect=displayRect(viewW,viewH,w,h,factor)
    val dx=x-rect.left;val dy=y-rect.top
    if(dx<0 || dy<0 || dx>=rect.width || dy>=rect.height) return null
    val px=(dx*w/rect.width).toInt().coerceIn(0,w-1);val py=(dy*h/rect.height).toInt().coerceIn(0,h-1)
    return when(turn) { 90 -> py to (w-1-px);180 -> (w-1-px) to (h-1-py);270 -> (h-1-py) to px;else -> px to py }
}
