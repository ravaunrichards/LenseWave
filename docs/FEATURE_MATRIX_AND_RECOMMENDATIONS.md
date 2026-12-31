# LenseWave Feature Matrix & Recommendations

Last updated: 2026-12-31

This matrix compares LenseWave's independent product scope with capability families found in the user's YouCam reference archive and current public YouCam products. It is not a promise of feature parity.

## Implemented browser capabilities

| Domain | Current implementation | Platform limitation |
|---|---|---|
| Camera capture | Camera permission, source selection, switching, photo capture | Browser getUserMedia; device dependent |
| Video capture | Canvas-composited recording and optional microphone audio | WebM/MediaRecorder codec support varies |
| Camera controls | Capability detection, digital zoom fallback, hardware zoom/exposure/torch attempts | No guarantee the browser exposes manual controls |
| Composition | Aspect ratio, timer, grid, horizon guide, mirror | Browser UI/preview features |
| Looks | Original LenseWave filters, brightness, contrast, saturation | Colour effects, not AI face effects |
| Photo Lab | Import, brightness/contrast/saturation and edited-copy export | No AI object removal or segmentation |
| Creator tools | Teleprompter, audio opt-in, framing presets | No virtual camera output |
| Media library | Recent session captures and imported files | In-memory session library; no durable storage |

## Implemented native Android foundation

The Android CameraX target now includes lifecycle-bound preview, rear/front switching, still photo capture, FHD-targeted video recording with quality fallback, microphone permission on demand, flash/torch and zoom where supported, tap-to-focus/metering and exposure compensation where the device reports a supported range. GitHub Actions verifies the Android debug build; physical-device validation is still required.

## Professional camera features to build next

### Native capture engine
- Extend Android CameraX with Camera2 interop and add the iOS AVFoundation capture adapter.
- Manual focus, focus lock, ISO, shutter, exposure compensation, white balance and metering where hardware supports them.
- RAW/DNG capture, HDR, night mode, burst, intervalometer, panorama and slow motion where supported.
- Lens selection (ultra-wide, wide, telephoto, macro), optical zoom, stabilization and high-frame-rate capture.
- Histogram, waveform, zebra, focus peaking, clipping alerts, horizon level and exposure warnings.
- Hardware capability matrix per device and clear unsupported-state UX.

### Beauty and virtual try-on
- Real-time face landmarks and temporal tracking.
- Texture-preserving skin refinement, blemish correction, under-eye controls, teeth whitening and natural face adjustments.
- Layered makeup: foundation, concealer, blush, contour, lipstick, eyeliner, eyeshadow and lashes.
- Hair style and hair-colour try-on.
- Outfit try-on and body retouch only as optional, consent-based edits with realistic defaults and reversible controls.
- Saved custom looks and before/after comparison.

### AR effects
- Original 2D/3D masks, face-anchored accessories, expression-aware animations and particle effects.
- Background blur, segmentation, replacement and virtual studio scenes.
- Original effect creator, signed effect packs, compatibility/performance tiers, provenance and moderation.
- No copying of YouCam/CyberLink effect assets, models or proprietary metadata.

### Photo Lab
- Non-destructive edit graph, history and versioning.
- Curves, HSL, selective colour, white balance, highlights/shadows, sharpening, denoise, perspective and lens correction.
- Subject selection, background removal, object removal, restoration, upscaling and generative expansion via approved providers.
- Batch edits, presets, collage/layout composition, text, stickers and export metadata.

### Video Studio
- Multi-track timeline for video, audio, text, captions, overlays and stickers.
- Trim, split, merge, transitions, keyframes, speed ramps, slow motion and time-lapse.
- Stabilization, colour grading/LUTs, background segmentation and tracked effects.
- Editable speech-to-text captions, audio denoise, voice enhancement and ducking.
- Export profiles for 9:16, 16:9, 1:1 and custom dimensions with codec/bitrate controls.

### Creator and desktop camera
- Teleprompter, shot lists, product-photo presets, timer and interval capture.
- Dual-camera and picture-in-picture layouts, custom overlays and branded lower thirds.
- Desktop virtual camera for supported meeting/streaming apps.
- TIKORA Live and MeetWave camera output through a documented, permission-checked media track adapter.
- Multi-camera capture and screen/presentation capture where platform permissions allow.

## Recommended product priorities

1. Native camera quality first: CameraX/AVFoundation and device-capability testing are the foundation for a genuinely professional camera.
2. One reusable effects pipeline: the same original look/effect should work in preview, photo export, video recording and supported TIKORA live sessions.
3. Beauty/AR after native frame pipeline: face tracking and GPU rendering must be performant and privacy-reviewed before shipping.
4. Non-destructive Photo Lab: keep originals untouched and store editable operations/history.
5. AI provider gateway: use server-side provider adapters, explicit consent, quotas, costs, retention and deletion; never ship provider keys in clients.
6. Creator virtual camera: dual camera, PiP, presentation overlays and desktop virtual-camera output distinguish LenseWave from a selfie filter app.
7. Asset governance: every model, effect, LUT, template and audio item needs a license/provenance record and moderation status.

## YouCam research sources

- CyberLink YouCam desktop webcam and creator capabilities: https://www.cyberlink.com/products/youcam/features_en_US.html
- Perfect Corp YouCam Perfect: https://www.perfectcorp.com/consumer/apps/ycp
- Perfect Corp YouCam Makeup: https://www.perfectcorp.com/consumer/apps/ymk
- Perfect Corp YouCam Video: https://www.perfectcorp.com/consumer/apps/ycv

The private YouCam archive is a capability/workflow reference only. No binaries, proprietary source, licensed effect packs, models or branded assets are transferred into LenseWave.
