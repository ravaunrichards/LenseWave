package com.tikora.lensewave

import android.Manifest
import android.content.ContentValues
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.provider.MediaStore
import android.view.Gravity
import android.view.MotionEvent
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.FocusMeteringAction
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.video.FallbackStrategy
import androidx.camera.video.MediaStoreOutputOptions
import androidx.camera.video.Quality
import androidx.camera.video.QualitySelector
import androidx.camera.video.Recorder
import androidx.camera.video.Recording
import androidx.camera.video.VideoCapture
import androidx.camera.video.VideoRecordEvent
import androidx.camera.view.PreviewView
import androidx.core.content.ContextCompat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/**
 * First native Android capture adapter for LenseWave.
 * Advanced Camera2 sensor controls and GPU effects are separate follow-on adapters.
 */
class MainActivity : ComponentActivity() {
    private lateinit var previewView: PreviewView
    private lateinit var statusView: TextView
    private lateinit var cameraExecutor: ExecutorService
    private var cameraProvider: ProcessCameraProvider? = null
    private var camera: Camera? = null
    private var imageCapture: ImageCapture? = null
    private var videoCapture: VideoCapture<Recorder>? = null
    private var activeRecording: Recording? = null
    private var lensFacing = CameraSelector.LENS_FACING_BACK
    private var torchEnabled = false
    private var flashEnabled = false
    private var zoomSeekBar: SeekBar? = null
    private var exposureSeekBar: SeekBar? = null
    private var exposureMinimum = 0

    private val cameraPermission = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) startCamera() else showStatus("Camera permission is required.")
    }

    private val audioPermission = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted -> beginRecording(includeAudio = granted) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        cameraExecutor = Executors.newSingleThreadExecutor()
        buildCaptureWorkspace()
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) ==
            PackageManager.PERMISSION_GRANTED
        ) startCamera() else cameraPermission.launch(Manifest.permission.CAMERA)
    }

    private fun buildCaptureWorkspace() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(0xFF080B12.toInt())
            setPadding(16, 18, 16, 18)
        }
        val heading = TextView(this).apply {
            text = "LenseWave  /  CAMERA STUDIO"
            textSize = 16f
            setTextColor(0xFFF4F7FF.toInt())
            letterSpacing = 0.12f
        }
        root.addView(heading, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ))

        previewView = PreviewView(this).apply {
            implementationMode = PreviewView.ImplementationMode.COMPATIBLE
            scaleType = PreviewView.ScaleType.FILL_CENTER
            setOnTouchListener { view, event ->
                if (event.action == MotionEvent.ACTION_UP) {
                    focusAt(event.x, event.y)
                    view.performClick()
                }
                true
            }
        }
        root.addView(previewView, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
        ).apply { topMargin = 14; bottomMargin = 12 })

        statusView = TextView(this).apply {
            text = "Preparing camera…"
            textSize = 12f
            setTextColor(0xFFB6C2D9.toInt())
        }
        root.addView(statusView)
        root.addView(TextView(this).apply {
            text = "ZOOM"
            textSize = 10f
            setTextColor(0xFF9BAAC5.toInt())
        })
        zoomSeekBar = SeekBar(this).apply {
            max = 100
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar?, progress: Int, fromUser: Boolean) {
                    if (!fromUser) return
                    val state = camera?.cameraInfo?.zoomState?.value ?: return
                    val range = state.maxZoomRatio - state.minZoomRatio
                    val ratio = state.minZoomRatio + range * progress / 100f
                    camera?.cameraControl?.setZoomRatio(ratio)
                }
                override fun onStartTrackingTouch(bar: SeekBar?) = Unit
                override fun onStopTrackingTouch(bar: SeekBar?) = Unit
            })
        }
        root.addView(zoomSeekBar, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ))
        root.addView(TextView(this).apply {
            text = "EXPOSURE COMPENSATION  ·  TAP PREVIEW TO FOCUS"
            textSize = 10f
            setTextColor(0xFF9BAAC5.toInt())
        })
        exposureSeekBar = SeekBar(this)
        root.addView(exposureSeekBar, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ))

        val primary = controlRow()
        primary.addView(actionButton("PHOTO") { takePhoto() }, weightedButton())
        primary.addView(actionButton("VIDEO") { toggleRecording() }, weightedButton())
        primary.addView(actionButton("FLIP") { switchCamera() }, weightedButton())
        root.addView(primary)

        val secondary = controlRow()
        secondary.addView(actionButton("TORCH") { toggleTorch() }, weightedButton())
        secondary.addView(actionButton("FLASH") { toggleFlash() }, weightedButton())
        root.addView(secondary)
        setContentView(root)
    }

    private fun controlRow() = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER
    }

    private fun weightedButton() = LinearLayout.LayoutParams(
        0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f
    ).apply { setMargins(4, 8, 4, 0) }

    private fun actionButton(label: String, action: () -> Unit) = Button(this).apply {
        text = label
        isAllCaps = false
        setOnClickListener { action() }
    }

    private fun startCamera() {
        val future = ProcessCameraProvider.getInstance(this)
        future.addListener({
            try {
                cameraProvider = future.get()
                bindCameraUseCases()
            } catch (error: Exception) {
                showStatus("Camera unavailable: " + error.message)
            }
        }, ContextCompat.getMainExecutor(this))
    }

    private fun bindCameraUseCases() {
        val provider = cameraProvider ?: return
        val selector = CameraSelector.Builder().requireLensFacing(lensFacing).build()
        if (!provider.hasCamera(selector)) {
            showStatus("Selected camera is not available on this device.")
            return
        }
        val preview = Preview.Builder().build().also {
            it.setSurfaceProvider(previewView.surfaceProvider)
        }
        imageCapture = ImageCapture.Builder()
            .setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY)
            .setFlashMode(if (flashEnabled) ImageCapture.FLASH_MODE_ON else ImageCapture.FLASH_MODE_OFF)
            .build()
        val recorder = Recorder.Builder()
            .setQualitySelector(QualitySelector.from(
                Quality.FHD,
                FallbackStrategy.lowerQualityOrHigherThan(Quality.SD)
            )).build()
        videoCapture = VideoCapture.withOutput(recorder)
        try {
            provider.unbindAll()
            camera = provider.bindToLifecycle(this, selector, preview, imageCapture, videoCapture)
            val exposureState = camera?.cameraInfo?.exposureState
            val exposureRange = exposureState?.exposureCompensationRange
            if (exposureRange != null) {
                exposureMinimum = exposureRange.lower
                val exposureMaximum = exposureRange.upper
                exposureSeekBar?.max = (exposureMaximum - exposureMinimum).coerceAtLeast(0)
                exposureSeekBar?.progress = (exposureState.exposureCompensationIndex - exposureMinimum)
                    .coerceIn(0, (exposureMaximum - exposureMinimum).coerceAtLeast(0))
                exposureSeekBar?.isEnabled = exposureMaximum > exposureMinimum
                exposureSeekBar?.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                    override fun onProgressChanged(bar: SeekBar?, progress: Int, fromUser: Boolean) {
                        if (!fromUser) return
                        val index = exposureMinimum + progress
                        val exposureFuture = camera?.cameraControl?.setExposureCompensationIndex(index) ?: return
                        exposureFuture.addListener({
                            try {
                                exposureFuture.get()
                                showStatus("Exposure compensation: " + index)
                            } catch (error: Exception) {
                                showStatus("Exposure adjustment unavailable: " + error.message)
                            }
                        }, ContextCompat.getMainExecutor(this@MainActivity))
                    }
                    override fun onStartTrackingTouch(bar: SeekBar?) = Unit
                    override fun onStopTrackingTouch(bar: SeekBar?) = Unit
                })
            } else {
                exposureSeekBar?.isEnabled = false
            }
            camera?.cameraInfo?.zoomState?.observe(this) { state ->
                val range = state.maxZoomRatio - state.minZoomRatio
                val progress = if (range <= 0f) 0 else
                    (((state.zoomRatio - state.minZoomRatio) / range) * 100f).toInt()
                zoomSeekBar?.progress = progress.coerceIn(0, 100)
            }
            showStatus(if (lensFacing == CameraSelector.LENS_FACING_BACK)
                "Rear camera ready · FHD video profile" else "Front camera ready · FHD video profile")
        } catch (error: Exception) {
            showStatus("Unable to start camera: " + error.message)
        }
    }

    private fun focusAt(x: Float, y: Float) {
        val activeCamera = camera ?: return
        val point = previewView.meteringPointFactory.createPoint(x, y)
        val action = FocusMeteringAction.Builder(point)
            .setAutoCancelDuration(3, TimeUnit.SECONDS)
            .build()
        if (!activeCamera.cameraInfo.isFocusMeteringSupported(action)) {
            showStatus("Tap-to-focus is not supported by this camera.")
            return
        }
        val focusFuture = activeCamera.cameraControl.startFocusAndMetering(action)
        focusFuture.addListener({
            try {
                val result = focusFuture.get()
                showStatus(if (result.isFocusSuccessful) "Focus locked." else "Focus did not lock; try another point.")
            } catch (error: Exception) {
                showStatus("Focus unavailable: " + error.message)
            }
        }, ContextCompat.getMainExecutor(this))
    }

    private fun takePhoto() {
        val capture = imageCapture ?: return showStatus("Camera is not ready.")
        val stamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
        val values = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, "LenseWave_" + stamp + ".jpg")
            put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q)
                put(MediaStore.MediaColumns.RELATIVE_PATH, "Pictures/LenseWave")
        }
        val options = ImageCapture.OutputFileOptions.Builder(
            contentResolver, MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values
        ).build()
        capture.takePicture(options, cameraExecutor, object : ImageCapture.OnImageSavedCallback {
            override fun onImageSaved(result: ImageCapture.OutputFileResults) {
                runOnUiThread { showStatus("Photo saved to Pictures/LenseWave.") }
            }
            override fun onError(error: ImageCaptureException) {
                runOnUiThread { showStatus("Photo failed: " + error.message) }
            }
        })
    }

    private fun toggleRecording() {
        if (activeRecording != null) {
            activeRecording?.stop()
            return
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) ==
            PackageManager.PERMISSION_GRANTED
        ) beginRecording(includeAudio = true)
        else audioPermission.launch(Manifest.permission.RECORD_AUDIO)
    }

    private fun beginRecording(includeAudio: Boolean) {
        val capture = videoCapture ?: return showStatus("Video capture is not ready.")
        val stamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
        val values = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, "LenseWave_" + stamp + ".mp4")
            put(MediaStore.MediaColumns.MIME_TYPE, "video/mp4")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.MediaColumns.RELATIVE_PATH, "Movies/LenseWave")
                put(MediaStore.MediaColumns.IS_PENDING, 1)
            }
        }
        val output = MediaStoreOutputOptions.Builder(
            contentResolver, MediaStore.Video.Media.EXTERNAL_CONTENT_URI
        ).setContentValues(values).build()
        try {
            var pending = capture.output.prepareRecording(this, output)
            if (includeAudio) pending = pending.withAudioEnabled()
            activeRecording = pending.start(ContextCompat.getMainExecutor(this)) { event ->
                when (event) {
                    is VideoRecordEvent.Start -> showStatus(
                        if (includeAudio) "Recording video with microphone audio…"
                        else "Recording silent video…"
                    )
                    is VideoRecordEvent.Finalize -> {
                        if (event.hasError()) showStatus("Video failed: " + event.error)
                        else {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                                val uri = event.outputResults.outputUri
                                if (uri != android.net.Uri.EMPTY) {
                                    val ready = ContentValues().apply {
                                        put(MediaStore.MediaColumns.IS_PENDING, 0)
                                    }
                                    contentResolver.update(uri, ready, null, null)
                                }
                            }
                            showStatus("Video saved to Movies/LenseWave.")
                        }
                        activeRecording = null
                    }
                }
            }
        } catch (error: Exception) {
            activeRecording = null
            showStatus("Unable to record: " + error.message)
        }
    }

    private fun switchCamera() {
        if (activeRecording != null) return showStatus("Stop recording before switching cameras.")
        lensFacing = if (lensFacing == CameraSelector.LENS_FACING_BACK)
            CameraSelector.LENS_FACING_FRONT else CameraSelector.LENS_FACING_BACK
        bindCameraUseCases()
    }

    private fun toggleTorch() {
        val activeCamera = camera ?: return
        if (!activeCamera.cameraInfo.hasFlashUnit()) {
            showStatus("Torch is not available on this camera.")
            return
        }
        torchEnabled = !torchEnabled
        activeCamera.cameraControl.enableTorch(torchEnabled)
        showStatus(if (torchEnabled) "Torch enabled." else "Torch disabled.")
    }

    private fun toggleFlash() {
        flashEnabled = !flashEnabled
        imageCapture?.flashMode = if (flashEnabled)
            ImageCapture.FLASH_MODE_ON else ImageCapture.FLASH_MODE_OFF
        showStatus(if (flashEnabled) "Photo flash enabled." else "Photo flash disabled.")
    }

    private fun showStatus(message: String) {
        if (::statusView.isInitialized) statusView.text = message
    }

    override fun onDestroy() {
        activeRecording?.stop()
        if (::cameraExecutor.isInitialized) cameraExecutor.shutdown()
        super.onDestroy()
    }
}
