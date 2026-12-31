# LenseWave

**LenseWave** is a premium, standalone camera and visual-creation platform with a first-class integrated experience inside TIKORA.

It combines professional photo/video capture, real-time beauty and AR effects, AI-assisted editing, creator tools, and production workflows in one extensible product.

## Product targets

1. **Standalone LenseWave** — independently developed and deployable application.
2. **TIKORA-integrated LenseWave** — a native-feeling feature inside TIKORA, reusing TIKORA identity, profile, administration, and approved shared services.

Both targets must use shared product packages and contracts. Do not fork feature implementations or create a second identity system.

## Product pillars

- **Camera Studio:** photo, video, portrait, night, panorama, macro and device-capability-aware capture.
- **Pro Controls:** exposure, ISO, shutter speed, focus, white balance, zoom, RAW/DNG and capture metadata when supported by hardware and OS.
- **Beauty Studio:** real-time, adjustable retouching and virtual makeup with natural-detail preservation.
- **AR & Effects Studio:** face tracking, masks, 3D accessories, animated effects, backgrounds and original effect packs.
- **Photo Lab:** enhancement, restoration, retouching, background tools, object removal, generative expansion and batch workflows.
- **Video Studio:** stabilization, colour tools, keyframes, transitions, speed controls, captions, audio tools and export presets.
- **Creator Studio:** teleprompter, shot planning, product photography, templates, multi-camera workflows and social formats.
- **Live Camera:** optional real-time camera/effect output for TIKORA live experiences, subject to performance and integration testing.

## Reference research

The user's YouCam repository is retained as a separate reference/archive source. Its contents must be reviewed for ownership and licensing before any reuse. It is not an open-source SDK merely because it is hosted in GitHub.

Official public feature references:
- [YouCam Makeup](https://www.perfectcorp.com/consumer/apps/ymk)
- [YouCam Perfect](https://www.perfectcorp.com/consumer/apps/ycp)
- [YouCam Video](https://www.perfectcorp.com/consumer/apps/ycv)

Use these products for capability research and product benchmarking. Build original LenseWave code, interface, brand, effects, and assets. Do not copy proprietary source, binaries, licensed models, or branded assets without explicit rights.

## Engineering principles

- Capability detection before exposing hardware-dependent controls.
- Native camera pipelines on mobile; browser camera APIs on supported web clients.
- Shared domain models, effect metadata, export profiles, and integration contracts.
- GPU-accelerated preview/rendering where supported, with graceful fallbacks.
- Non-destructive editing and reversible adjustments.
- Clear permission prompts and visible recording/camera state.
- Local-first capture; cloud processing is opt-in and policy-controlled.
- No credentials committed to source control. Use environment examples and secret managers.
- Accessibility, privacy, performance budgets, and device compatibility are release requirements.

## Current status

The premium browser camera studio includes device-aware camera capture, processed photo/video recording, original looks, capability-gated hardware controls, creator teleprompter, a basic non-destructive Photo Lab and an in-session media library. The native Android target adds CameraX preview, photo/video capture, front/rear switching, zoom, tap-to-focus, exposure compensation, flash and torch where supported. See docs/IMPLEMENTATION_STATUS.md and docs/FEATURE_MATRIX_AND_RECOMMENDATIONS.md for the exact implemented scope and remaining native/AI/integration requirements.

## Web camera preview

The repository includes a Vite/React browser studio and a native Android CameraX application target. Run `npm install` and `npm run dev` to start the web studio locally. The Android target can be built with `gradle -p android assembleDebug` using JDK 17 and Android SDK Platform 35. These are foundational capture implementations, not the finished premium product: full Camera2 manual sensor controls, RAW/DNG, iOS AVFoundation, AI beauty/AR, advanced editing and integrated live effects remain unimplemented. See [implementation status](docs/IMPLEMENTATION_STATUS.md) before treating any capability as complete.

See:
- [YouCam source inventory](docs/YOUCAM_SOURCE_INVENTORY.md)
- [Delivery roadmap](docs/ROADMAP.md)
- [Product blueprint](docs/PRODUCT_BLUEPRINT.md)
- [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [TIKORA integration](docs/TIKORA_INTEGRATION.md)
- [Reference and licensing policy](docs/REFERENCE_AND_LICENSING.md)
