# Android Camera Engine — Implementation Record

Last updated: 2026-12-31

## Delivered foundation

The repository contains a native Android app target under `android/`, built on CameraX 1.4.1. It provides lifecycle-bound camera preview, front/rear switching, still capture, FHD-targeted video recording with quality fallback, microphone permission on demand, flash/torch where available, and zoom using the active camera's reported range, tap-to-focus/metering, and exposure-compensation control when the device reports a supported range.

This is a genuine native capture foundation; it is not yet a complete professional manual camera or a YouCam-equivalent effects engine.

## Capability boundaries

| Capability | Status |
|---|---|
| CameraX preview | Implemented in Android app target |
| Still photo capture | Implemented; device validation pending |
| Video recording | Implemented; FHD target with quality fallback |
| Front/rear lens switch | Implemented when both selectors are available |
| Zoom | Implemented using reported CameraX zoom state |\n| Tap-to-focus / metering | Implemented using PreviewView metering and CameraX focus/metering action |\n| Exposure compensation | Implemented when the camera reports a non-zero compensation range |
| Photo flash / torch | Implemented when hardware supports it |
| Microphone audio | Optional; permission requested at recording time |
| Manual ISO / shutter / focus distance / white balance | Not implemented; Camera2 capability adapter required |
| RAW/DNG | Not implemented |
| HDR / night / portrait extensions | Not implemented; must query supported CameraX Extensions |
| Real-time GPU effects / beauty / AR | Not implemented |
| TIKORA SSO / profile / Admin Centre / Live output | Contract documented; remaining integration gates apply |

## Privacy

- Camera permission is requested before opening preview.
- Microphone permission is requested only when recording.
- Captures are saved locally to Android media collections.
- No cloud upload or AI processing is performed by this Android target.
- The app does not claim unsupported sensor or computational photography capabilities.

## Verification still required

A CI Android compile is necessary but does not replace physical-device verification. Validate front/back cameras, rotation, flash, torch, zoom, tap-to-focus, exposure compensation, microphone denial, silent recording, interrupted recording, low storage, thermal load and supported Android versions.
