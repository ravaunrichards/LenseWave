# LenseWave — YouCam Research & Premium Product Specification

Last reviewed: 2026-12-31

## Product direction

LenseWave is a premium camera, photo, video and creator-production platform. It has two targets:
1. A standalone product that can be developed and deployed independently.
2. A first-class TIKORA module using the existing TIKORA identity, profile, administration and approved streaming infrastructure.

The integrated product remains named **LenseWave**. Do not create a separate login, profile or avatar store for the integrated experience.

## YouCam research

The YouCam reference set spans two related product families:

### CyberLink YouCam — webcam and broadcast workflow
Official product material describes:
- Virtual camera integration with popular meeting and broadcasting applications.
- Real-time skin enhancement and makeup.
- AR effects, face-tracking accessories, animated characters, filters, frames, scenes, stickers and particles.
- Background replacement/blur and picture-in-picture overlays.
- Dual-camera input, presentation layouts, desktop recording and presentation sharing.
- Webcam photo snapshots, burst capture, video capture, photo presets and editing.
- Lighting, sharpness and denoise improvements.

Sources:
- https://www.cyberlink.com/downloads/trials/youcam/download_en_US.html
- https://support.cyberlink.com/faq/main-functions-of-youcam
- https://support.cyberlink.com/faq/youcam-10-feature-differences-between-editions

### Perfect Corp YouCam Makeup / YouCam Video — beauty and AI creator workflow
Official product material describes:
- Face retouch, skin smoothing, blemish and dark-circle correction.
- Face shaping and virtual makeup that tracks through video.
- Hair/beauty looks and body editing.
- Video trim, merge, speed changes, transitions, music, voice enhancement and captions.
- Video stabilization, noise reduction, colour correction, quality enhancement and canvas expansion.
- Background editing and object removal.
- AI image-to-video and text-to-video, style transfer and prompt-directed video transformation.

Sources:
- https://www.perfectcorp.com/consumer/apps/ycv/
- https://www.perfectcorp.com/business/news/ViduQ4

These are product research references, not a claim that LenseWave has already implemented these capabilities.

## Recommended LenseWave product suites

### 1. Pro Camera
- Front/rear camera and available physical lens selection.
- Manual focus, ISO, shutter speed, exposure compensation, white balance and focus lock where hardware permits.
- RAW/DNG, HDR, burst, timer, interval capture, panorama, macro and high-frame-rate capture where supported.
- Resolution/frame-rate selection based on actual device capabilities.
- Histograms, clipping warnings, focus peaking, zebra guides, level/horizon, grids and exposure meters.
- Stabilization and lens-specific zoom controls where supported.

### 2. Beauty & Makeup Studio
- Natural skin retouch with adjustable intensity and texture preservation.
- Blemish, shine, under-eye and teeth adjustments.
- Face-shape and feature refinements with subtlety controls.
- Makeup layers: foundation, blush, contour, lipstick, brows, eyeliner, lashes and eye shadow.
- Saved custom looks and per-look strength.
- Multi-face tracking with consent-aware processing.

### 3. AR & Effects Studio
- Original 2D/3D masks, face accessories, animated characters and props.
- Face landmarks, head pose, expression and stable attachment tracking.
- Particle effects, stickers, frames, scenes, animated overlays and transitions.
- Background blur, segmentation and replacement.
- Original LenseWave effect packs, previews, metadata, versions and moderation.

### 4. Photo Lab
- Non-destructive edits and project history.
- Crop, rotate, perspective, curves, levels, HSL, tone curves, white balance, selective adjustments and sharpening.
- Retouch, background removal, object cleanup and portrait tools.
- AI enhancement, denoise, restoration, upscaling and generative expansion through approved provider adapters.
- Batch edits and export presets.

### 5. Video Creator Studio
- Multi-track timeline, trim, split, merge, speed ramps and transitions.
- Keyframes, text, animated titles, stickers, overlays and captions.
- Audio tracks, voice cleanup, ducking and basic mixing.
- Stabilization, denoise, colour grading, LUTs and aspect-ratio reframing.
- AI clip generation and video-to-video tools via provider adapters.
- Export profiles for social video, creator work and archive masters.

### 6. Live & Broadcast Studio
- Low-latency processed camera output.
- Scenes, overlays, titles, logos, lower thirds and picture-in-picture.
- Multiple camera and screen sources where platform APIs permit.
- Microphone selection, audio meters, noise suppression and echo handling.
- Camera effects can be disabled instantly and raw camera fallback remains available.
- OBS/virtual-camera support as a desktop/native capability, not a browser-only promise.

### 7. Creator Tools
- Teleprompter, shot lists, framing guides and countdowns.
- Product/photo studio scenes and controlled lighting presets.
- Media library, albums, project folders, metadata and export queue.
- Presets, reusable looks, effect packs and creator templates.

## Architecture recommendations

- Keep capture, image processing, effects, editing, media storage and TIKORA integration as separate packages with explicit contracts.
- Use platform-native capture adapters: Android CameraX with Camera2 interop; iOS AVFoundation; browser capture as a fallback and desktop/web target.
- Use GPU-accelerated processing with quality tiers and graceful fallbacks.
- Run AI jobs behind server-side provider adapters; never expose provider secrets in clients.
- Make AI processing opt-in, disclose upload/retention, support deletion, and apply quotas and moderation.
- Use local-first media handling where practical; make cloud sync optional and encrypted.
- Record asset/model provenance, license, version, attribution and allowed use.
- Use feature flags and server-authoritative entitlements for premium features.

## TIKORA integration contract

- Reuse TIKORA SSO, user identity, profile name, avatar and global sign-out.
- Reuse the approved TIKORA Supabase and LiveKit infrastructure; do not create a second LiveKit project or duplicate auth.
- Add LenseWave feature entitlements and operational controls to the existing Admin Centre without affecting unrelated modules.
- Integrate with TIKORA Live through a documented camera/effect output interface and raw-camera fallback.
- Integrate MeetWave only after independent compatibility and regression testing.
- Open LenseWave as a full-featured module, not a small embedded preview.
- Keep standalone and integrated builds on the same tested shared packages.

## Licensing and source-material policy

The YouCam repository is treated as a research and reference package. Its packaged binaries, proprietary models, artwork, textures, effect packs, icons and other resources must not be copied into LenseWave distributions unless an explicit license grants that use. Build original LenseWave assets and code, or use properly licensed third-party assets and models. Keep a provenance and license record for every imported dependency and asset.

## Acceptance policy

A UI control is not proof that a feature works. Every feature must record:
- implementation status and supported platforms;
- actual engine/provider and license;
- automated tests and device/browser evidence;
- performance and fallback behaviour;
- privacy and security implications.

Do not claim full YouCam parity until the relevant feature has been implemented and independently verified.
