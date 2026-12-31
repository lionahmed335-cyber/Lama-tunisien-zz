package com.example

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color as AndroidColor
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.speech.tts.TextToSpeech
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import java.util.Locale
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.viewinterop.AndroidView

private const val LOCAL_APP_URL = "file:///android_asset/www/index.html"
private const val PEARL_HEX = 0xFFFAF5EA.toInt()
private const val OBSIDIAN_HEX = 0xFF120E0C.toInt()

class MainActivity : ComponentActivity() {

  private var partyWebView: WebView? = null
  private var tts: TextToSpeech? = null
  @Volatile private var ttsReady: Boolean = false
  private var isDarkUi by mutableStateOf(false)

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT),
      navigationBarStyle = SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT),
    )
    super.onCreate(savedInstanceState)

    initOfflineTts()

    onBackPressedDispatcher.addCallback(
      this,
      object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
          val wv = partyWebView
          if (wv == null) {
            isEnabled = false
            onBackPressedDispatcher.onBackPressed()
            return
          }
          wv.evaluateJavascript(
            "(function(){ return (window.LammaApp && window.LammaApp.handleBack) ? window.LammaApp.handleBack() : false; })()"
          ) { result ->
            if (result != "true") {
              runOnUiThread {
                isEnabled = false
                onBackPressedDispatcher.onBackPressed()
                isEnabled = true
              }
            }
          }
        }
      },
    )

    setContent {
      Surface(
        modifier = Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing),
        color = Color(if (isDarkUi) OBSIDIAN_HEX else PEARL_HEX),
      ) {
        OfflinePartyWebView(
          onCreated = { partyWebView = it },
          onHaptic = { ms -> triggerHaptic(this@MainActivity, ms) },
          onSpeak = { text, pitch, rate -> speakOffline(text, pitch, rate) },
          onStopSpeak = { stopOfflineSpeech() },
          isTtsAvailable = { ttsReady },
          onSetSystemBars = { dark -> applySystemBars(dark) },
        )
      }
    }
  }

  private fun applySystemBars(dark: Boolean) {
    runOnUiThread {
      isDarkUi = dark
      val barStyle =
        if (dark) {
          SystemBarStyle.dark(AndroidColor.TRANSPARENT)
        } else {
          SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT)
        }
      enableEdgeToEdge(statusBarStyle = barStyle, navigationBarStyle = barStyle)
      partyWebView?.setBackgroundColor(if (dark) OBSIDIAN_HEX else PEARL_HEX)
    }
  }

  private fun initOfflineTts() {
    try {
      tts = TextToSpeech(this) { status ->
        if (status == TextToSpeech.SUCCESS) {
          val engine = tts ?: return@TextToSpeech
          val locales = listOf(
            Locale.forLanguageTag("ar-TN"),
            Locale.forLanguageTag("ar-SA"),
            Locale.forLanguageTag("ar-EG"),
            Locale.forLanguageTag("ar"),
          )
          var selected = false
          for (loc in locales) {
            val res = engine.setLanguage(loc)
            if (res != TextToSpeech.LANG_MISSING_DATA && res != TextToSpeech.LANG_NOT_SUPPORTED) {
              selected = true
              break
            }
          }
          ttsReady = selected
        } else {
          ttsReady = false
        }
      }
    } catch (_: Exception) {
      ttsReady = false
    }
  }

  private fun speakOffline(text: String, pitch: Float, rate: Float) {
    val clean = text.trim()
    if (clean.isEmpty() || !ttsReady) return
    val safePitch = pitch.coerceIn(0.6f, 1.65f)
    val safeRate = rate.coerceIn(0.7f, 1.45f)
    runOnUiThread {
      try {
        tts?.apply {
          setPitch(safePitch)
          setSpeechRate(safeRate)
          speak(clean, TextToSpeech.QUEUE_FLUSH, null, "lamma_tut_${System.currentTimeMillis()}")
        }
      } catch (_: Exception) {
        // Ignore TTS playback failure
      }
    }
  }

  private fun stopOfflineSpeech() {
    runOnUiThread {
      try {
        tts?.stop()
      } catch (_: Exception) {}
    }
  }

  override fun onPause() {
    stopOfflineSpeech()
    partyWebView?.evaluateJavascript(
      "(function(){ if (window.LammaApp && window.LammaApp.onAppPause) window.LammaApp.onAppPause(); })()",
      null,
    )
    partyWebView?.onPause()
    super.onPause()
  }

  override fun onResume() {
    super.onResume()
    partyWebView?.onResume()
  }

  override fun onDestroy() {
    try {
      tts?.stop()
      tts?.shutdown()
    } catch (_: Exception) {}
    tts = null
    ttsReady = false
    partyWebView?.apply {
      stopLoading()
      destroy()
    }
    partyWebView = null
    super.onDestroy()
  }

  private fun triggerHaptic(context: Context, durationMs: Long) {
    val safeMs = durationMs.coerceIn(10L, 120L)
    try {
      val vibrator =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
          context.getSystemService(VibratorManager::class.java)?.defaultVibrator
        } else {
          @Suppress("DEPRECATION")
          context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
      if (vibrator?.hasVibrator() == true) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          vibrator.vibrate(
            VibrationEffect.createOneShot(safeMs, VibrationEffect.DEFAULT_AMPLITUDE)
          )
        } else {
          @Suppress("DEPRECATION")
          vibrator.vibrate(safeMs)
        }
      }
    } catch (_: Exception) {
      // Ignore if device lacks vibrator hardware
    }
  }
}

private class AndroidHapticBridge(
  private val onVibrate: (Long) -> Unit,
  private val onSpeak: (String, Float, Float) -> Unit,
  private val onStopSpeak: () -> Unit,
  private val isTtsAvailable: () -> Boolean,
  private val onSetSystemBars: (Boolean) -> Unit,
) {
  @JavascriptInterface
  fun vibrate(ms: Long) {
    onVibrate(ms)
  }

  @JavascriptInterface
  fun speak(text: String, pitch: Double, rate: Double) {
    onSpeak(text, pitch.toFloat(), rate.toFloat())
  }

  @JavascriptInterface
  fun stopSpeech() {
    onStopSpeak()
  }

  @JavascriptInterface
  fun isTtsReady(): Boolean {
    return isTtsAvailable()
  }

  @JavascriptInterface
  fun setSystemBars(isDark: Boolean) {
    onSetSystemBars(isDark)
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun OfflinePartyWebView(
  onCreated: (WebView) -> Unit,
  onHaptic: (Long) -> Unit,
  onSpeak: (String, Float, Float) -> Unit,
  onStopSpeak: () -> Unit,
  isTtsAvailable: () -> Boolean,
  onSetSystemBars: (Boolean) -> Unit,
) {
  AndroidView(
    modifier = Modifier.fillMaxSize(),
    factory = { context ->
      WebView(context).apply {
        layoutParams =
          ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT,
          )
        setBackgroundColor(PEARL_HEX)
        overScrollMode = WebView.OVER_SCROLL_NEVER
        isVerticalScrollBarEnabled = false
        isHorizontalScrollBarEnabled = false

        settings.apply {
          javaScriptEnabled = true
          domStorageEnabled = true
          databaseEnabled = true
          allowFileAccess = true
          allowContentAccess = false
          @Suppress("DEPRECATION")
          allowFileAccessFromFileURLs = false
          @Suppress("DEPRECATION")
          allowUniversalAccessFromFileURLs = false
          mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
          mediaPlaybackRequiresUserGesture = false
          setSupportZoom(false)
          builtInZoomControls = false
          displayZoomControls = false
          textZoom = 100
          cacheMode = WebSettings.LOAD_NO_CACHE
        }

        webChromeClient = WebChromeClient()
        webViewClient =
          object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
              view: WebView?,
              request: WebResourceRequest?,
            ): Boolean {
              val url = request?.url?.toString() ?: return true
              return !url.startsWith("file:///android_asset/")
            }
          }

        addJavascriptInterface(
          AndroidHapticBridge(onHaptic, onSpeak, onStopSpeak, isTtsAvailable, onSetSystemBars),
          "AndroidBridge",
        )
        loadUrl(LOCAL_APP_URL)
        onCreated(this)
      }
    },
  )
}
