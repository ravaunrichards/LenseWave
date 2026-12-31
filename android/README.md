# LenseWave Android Camera Engine

This is the first native Android target for LenseWave, using AndroidX CameraX for lifecycle-aware preview, still capture and video recording.

## Build

Requirements: JDK 17, Android SDK Platform 35 and Gradle 8.9.

From the repository root:

```bash
gradle -p android assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

## Implemented foundation

- Runtime camera permission request.
- Rear/front camera switching when both lenses are available.
- CameraX live preview.
- High-quality still capture to Pictures/LenseWave.
- FHD-targeted video recording with CameraX quality fallback.
- Microphone permission requested only when recording; silent recording remains possible.
- Flash and torch controls when supported.
- Device-reported zoom range through CameraX.
- Lifecycle-bound camera session and background capture executor.

## Not implemented yet

Camera2 manual sensor controls (ISO, exposure time, focus distance and white balance), RAW/DNG, advanced multi-lens selection, GPU effect graph, face tracking, AR, background segmentation, stabilization controls, HDR/10-bit capture and native editor integration remain separate milestones. The application must query actual hardware capabilities before exposing these controls.

The app currently saves locally to Android media collections. It does not upload media, sync with TIKORA or request cloud permissions.

## Next engineering gates

1. Add Camera2 capability discovery and expose only supported manual controls.
2. Add CameraX Extensions and query supported HDR/night/portrait capabilities.
3. Introduce a GPU frame-processing interface with raw-camera fallback.
4. Add instrumented tests and a physical-device matrix for capture, rotation, audio, thermal behaviour and permission denial.
5. Connect the shared TIKORA session/profile bridge only after its existing auth contract is verified.
