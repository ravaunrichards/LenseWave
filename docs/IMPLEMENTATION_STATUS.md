# LenseWave Implementation Status

Last updated: 2026-12-31

## Implemented in the premium web camera studio

- Standalone React/Vite camera studio with responsive full-screen capture workspace.
- TIKORA embedding contract with embedded mode, close callback and canonical profile props.
- Browser camera permission handling and device selection/switching.
- Device-aware capture requests for 720p, 1080p, 1440p and 4K target formats; actual negotiated quality remains hardware/browser dependent.
- Photo capture with aspect-ratio crop, mirror and composited colour adjustments.
- Video recording through a canvas-composited stream, including selected filters and image adjustments.
- Optional microphone audio, requested only when recording with audio enabled.
- Original LenseWave colour looks and live brightness/contrast/saturation controls.
- Photo timer, framing grid, horizon guide, mirror, torch attempt and camera switching.
- Capability detection for browser-exposed zoom, torch and exposure-related controls.
- Creator teleprompter, basic non-destructive Photo Lab and in-session media library.
- Original responsive premium visual system.

## Implemented in the native Android foundation

- Native Android app target under `android/`, using CameraX 1.4.1.
- Lifecycle-bound live camera preview and front/rear camera switching.
- Still photo capture to Pictures/LenseWave.
- Video recording to Movies/LenseWave with FHD target and quality fallback.
- On-demand microphone permission, with silent recording fallback.
- Device-supported photo flash, torch and CameraX zoom controls.\n- Tap-to-focus/metering and exposure compensation when supported by the active camera.

## Remaining product and release gaps

- Android Camera2 interop for manual ISO, shutter speed, focus distance, white balance, exposure compensation and sensor capability discovery.
- RAW/DNG, validated multi-lens selection, high-frame-rate and device-supported HDR/night/portrait capture.
- Native GPU effects pipeline, face landmarks/tracking, beauty retouch, virtual makeup, AR accessories and background segmentation.
- iOS AVFoundation capture adapter.
- Video timeline editor, captions, transitions, keyframes, LUTs and advanced audio mixing.
- AI restoration, upscaling, object removal, generative fill and image/video generation through licensed server-side provider adapters.
- Persistent encrypted media library, cloud sync and project versioning.
- Virtual-camera output, desktop capture, multi-camera composition and TIKORA Live/MeetWave camera-effect integration.
- TIKORA SSO route, shared profile, Admin Centre controls and server-authoritative entitlements.
- Physical-device, thermal, battery, privacy, accessibility and cross-browser testing.

## Release policy

A UI control is not proof that a capability exists. Hardware features must be queried at runtime and verified on physical devices. AI features require provider/model licensing, user consent, quota and retention controls. TIKORA integration must reuse the approved shared identity and streaming infrastructure and pass the TIKORA release gates. Do not claim YouCam parity until every feature is implemented and independently verified.
