package com.radhanaamjap.counter

import android.content.Context
import android.media.AudioAttributes
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class DirectVibratorModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "DirectVibrator"

    private fun getVibrator(): Vibrator? {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val manager =
                reactApplicationContext.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
            manager?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            reactApplicationContext.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
    }

    @ReactMethod
    fun pulse(durationMs: Int) {
        val vibrator = getVibrator() ?: return
        if (!vibrator.hasVibrator()) return
        val safeMs = durationMs.coerceIn(20, 500).toLong()

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val effect = VibrationEffect.createOneShot(
                    safeMs,
                    VibrationEffect.DEFAULT_AMPLITUDE,
                )
                @Suppress("DEPRECATION")
                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .build()
                @Suppress("DEPRECATION")
                vibrator.vibrate(effect, attrs)
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(safeMs)
            }
        } catch (_: Exception) {
            // Ignore hardware/OS vibration errors
        }
    }

    @ReactMethod
    fun cancel() {
        try {
            getVibrator()?.cancel()
        } catch (_: Exception) {
            // Ignore cancel errors
        }
    }
}