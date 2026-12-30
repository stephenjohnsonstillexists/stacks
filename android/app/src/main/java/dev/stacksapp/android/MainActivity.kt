package dev.stacksapp.android

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import com.google.android.material.bottomnavigation.BottomNavigationView

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var swipeRefresh: SwipeRefreshLayout
    private lateinit var loadingBar: ProgressBar
    private lateinit var bottomNav: BottomNavigationView

    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null

    private val prefs by lazy { getSharedPreferences("stacks_prefs", MODE_PRIVATE) }

    private val defaultTailscaleUrl = "http://100.98.188.16:5173"
    private val defaultLanUrl = "http://192.168.8.203:5173"

    private val filePickerLauncher =
        registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
            val callback = fileUploadCallback
            fileUploadCallback = null
            if (callback != null) {
                callback.onReceiveValue(if (uri != null) arrayOf(uri) else null)
            }
        }

    private fun currentBaseUrl(): String {
        return (prefs.getString("server_url", defaultTailscaleUrl) ?: defaultTailscaleUrl)
            .trim()
            .trimEnd('/')
    }

    private fun setBaseUrl(url: String) {
        val normalized = url.trim().trimEnd('/')
        if (!normalized.startsWith("http://") && !normalized.startsWith("https://")) {
            Toast.makeText(this, "URL must start with http:// or https://", Toast.LENGTH_SHORT).show()
            return
        }
        prefs.edit().putString("server_url", normalized).apply()
        webView.loadUrl(normalized)
        Toast.makeText(this, "Connected to $normalized", Toast.LENGTH_SHORT).show()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        swipeRefresh = findViewById(R.id.swipeRefresh)
        loadingBar = findViewById(R.id.loadingBar)
        bottomNav = findViewById(R.id.bottomNav)

        setupWebView()
        setupSwipeRefresh()
        setupBottomNav()
        setupBackNavigation()

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            val sharedUrl = extractSharedUrl(intent)
            if (sharedUrl != null) {
                webView.loadUrl("${currentBaseUrl()}/submit?url=${Uri.encode(sharedUrl)}")
            } else {
                webView.loadUrl(currentBaseUrl())
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        val sharedUrl = extractSharedUrl(intent)
        if (sharedUrl != null) {
            webView.loadUrl("${currentBaseUrl()}/submit?url=${Uri.encode(sharedUrl)}")
        }
    }

    private fun extractSharedUrl(intent: Intent?): String? {
        if (intent?.action != Intent.ACTION_SEND || intent.type != "text/plain") return null
        val text = intent.getStringExtra(Intent.EXTRA_TEXT) ?: return null
        val match = Regex("https?://\\S+").find(text)
        return match?.value
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        webView.setBackgroundColor(Color.parseColor("#1d2021"))

        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, true)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            loadsImagesAutomatically = true
            allowFileAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            userAgentString = "$userAgentString StacksAndroid/0.3.0"
        }

        webView.setDownloadListener { url, _, _, _, _ ->
            if (url.startsWith("http://") || url.startsWith("https://")) {
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                } catch (_: Exception) {
                    Toast.makeText(this, "Could not start download", Toast.LENGTH_SHORT).show()
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val targetUri = request?.url ?: return false
                val targetHost = targetUri.host ?: return false
                val activeHost = Uri.parse(currentBaseUrl()).host

                // Stay inside the app for our own Stacks host
                if (targetHost.equals(activeHost, ignoreCase = true) ||
                    targetHost.equals("stacksapp.dev", ignoreCase = true)
                ) {
                    return false
                }

                // Open upstream source repos, GitHub Releases, F-Droid, and downloads externally
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, targetUri))
                } catch (_: Exception) {
                    Toast.makeText(this@MainActivity, "Could not open link", Toast.LENGTH_SHORT).show()
                }
                return true
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                swipeRefresh.isRefreshing = false
                loadingBar.visibility = View.GONE
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress in 1..99) {
                    loadingBar.visibility = View.VISIBLE
                    loadingBar.progress = newProgress
                } else {
                    loadingBar.visibility = View.GONE
                }
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                fileUploadCallback?.onReceiveValue(null)
                fileUploadCallback = filePathCallback
                filePickerLauncher.launch("image/*")
                return true
            }
        }

        webView.setOnScrollChangeListener { _, _, scrollY, _, _ ->
            swipeRefresh.isEnabled = scrollY == 0
        }
    }

    private fun setupSwipeRefresh() {
        swipeRefresh.setColorSchemeColors(Color.parseColor("#fe8019"))
        swipeRefresh.setProgressBackgroundColorSchemeColor(Color.parseColor("#282828"))
        swipeRefresh.setOnRefreshListener {
            webView.reload()
        }
    }

    private fun setupBottomNav() {
        bottomNav.setOnItemSelectedListener { item ->
            val base = currentBaseUrl()
            when (item.itemId) {
                R.id.nav_discover -> {
                    webView.loadUrl("$base/")
                    true
                }
                R.id.nav_alternatives -> {
                    webView.loadUrl("$base/alternatives")
                    true
                }
                R.id.nav_people -> {
                    webView.loadUrl("$base/people")
                    true
                }
                R.id.nav_mystack -> {
                    webView.loadUrl("$base/my-stack")
                    true
                }
                R.id.nav_submit -> {
                    webView.loadUrl("$base/submit")
                    true
                }
                else -> false
            }
        }

        // Long-press the My Stack tab anytime to open the Tailscale/LAN/Custom server switcher
        bottomNav.findViewById<View>(R.id.nav_mystack)?.setOnLongClickListener {
            showServerDialog()
            true
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    if (webView.canGoBack()) {
                        webView.goBack()
                    } else {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            }
        )
    }

    private fun showServerDialog() {
        val current = currentBaseUrl()
        val options = arrayOf(
            "Tailscale ($defaultTailscaleUrl)",
            "Home Wi-Fi LAN ($defaultLanUrl)",
            "Custom Server URL..."
        )

        AlertDialog.Builder(this)
            .setTitle("Stacks Server")
            .setItems(options) { _, which ->
                when (which) {
                    0 -> setBaseUrl(defaultTailscaleUrl)
                    1 -> setBaseUrl(defaultLanUrl)
                    2 -> showCustomUrlPrompt(current)
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun showCustomUrlPrompt(current: String) {
        val input = EditText(this).apply {
            setText(current)
            hint = "https://stacksapp.dev"
            setSingleLine(true)
        }
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            val pad = (20 * resources.displayMetrics.density).toInt()
            setPadding(pad, pad / 2, pad, 0)
            addView(input)
        }

        AlertDialog.Builder(this)
            .setTitle("Custom Stacks URL")
            .setView(container)
            .setPositiveButton("Connect") { _, _ ->
                setBaseUrl(input.text.toString())
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }
}
