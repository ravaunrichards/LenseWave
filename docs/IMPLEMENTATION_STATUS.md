# LenseWave Implementation Status

Last updated: 2026-12-31

## Implemented in the premium web camera studio branch

- Standalone React/Vite camera studio with a full-screen responsive capture workspace.
- Embedded component contract for TIKORA: embedded, onClose and canonical profile props.
- Browser camera permission handling and camera-device selection/switching.
- Device-aware capture requests for 720p, 1080p, 1440p and 4K target formats; actual negotiated quality remains hardware/browser dependent.
- Photo capture with aspect-ratio crop, mirror and composited colour adjustments.
- Video recording through a canvas-composited stream, so selected filters and image adjustments are included in recorded output.
- Optional microphone audio, requested only when recording with audio enabled.
- Original LenseWave colour-look catalog and live brightness/contrast/saturation controls.
- Photo timer, framing grid, horizon guide, mirror, torch attempt and camera switching.
- Capability detection for browser-exposed zoom, torch and exposure-related controls; unsupported controls are identified instead of being represented as hardware-supported.
- Creator teleprompter overlay with editable script.
- Photo Lab import, non-destructive brightness/contrast/saturation adjustments and edited-copy export.
- In-session media library for recent captures and imports.
- Original responsive premium visual system.

## Current branch limitations and release blockers

This branch is a substantially expanded browser camera implementation, not yet the complete cross-platform camera product.

- Native Android CameraX / Camera2 and iOS AVFoundation capture adapters are not implemented.
- RAW/DNG, true manual ISO/shutter/focus, focus peaking, zebra, histogram, optical lens switching and guaranteed 4K are not implemented.
- Browser device capabilities vary. 4K is a request target, not a guarantee.
- The current Portrait mode is a capture preset/entry point, not a depth-segmented portrait engine.
- Face landmarks, real-time face tracking, skin retouch, virtual makeup, hairstyle try-on, body retouch and tracked AR accessories need original licensed model/runtime integration.
- Background segmentation/replacement, AI object removal, restoration, upscaling, generative fill, text-to-image and image-to-video need licensed provider/model adapters and server-side credentials.
- Video Lab timeline editing, captions, transitions, keyframes, LUT import and advanced audio mixing are not implemented.
- The browser session library is in-memory only; persistent encrypted media library, cloud sync and project versioning are not implemented.
- Virtual-camera output, desktop capture, multi-camera composition and TIKORA Live/MeetWave camera-effect integration are not yet connected.
- TIKORA SSO route, shared profile, Admin Centre controls, entitlement checks and integrated release must pass the TIKORA CI and deployment gates before being called complete.
- Physical-device, thermal, battery, privacy, accessibility and cross-browser tests remain required.

## Acceptance policy

A UI control is not evidence that the underlying capability exists. Every hardware, AI, native and cloud feature must be marked by its actual implementation, provider/license, supported platform, automated tests and physical-device evidence. Do not claim parity with YouCam until each feature has been independently implemented and verified.
