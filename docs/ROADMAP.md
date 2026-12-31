# LenseWave Delivery Roadmap

## Milestone 0 — Foundation and browser camera MVP
- [x] Product architecture and feature blueprint.
- [x] YouCam research and source inventory.
- [x] Initial React/Vite/TypeScript web workspace.
- [x] Browser camera permission and preview.
- [x] Basic photo snapshot and browser video recording.
- [x] Initial filter, grid, mirror and device-source controls.
- [ ] Verify dependency installation, typecheck and production build.
- [ ] Add CI result evidence and real-device browser matrix.

## Milestone 1 — Native camera engines
- [ ] Android CameraX capture engine and Camera2 interop.
- [ ] iOS AVFoundation capture engine (separate platform target).
- [ ] Device capability discovery and settings matrix.
- [ ] Manual focus, ISO, shutter, exposure, white balance and lens switching where supported.
- [ ] RAW/DNG, HDR, burst, interval, panorama and high-frame-rate capture where supported.
- [ ] Camera/audio permissions, orientation, thermal and lifecycle handling.

## Milestone 2 — Real-time visual engine
- [ ] Select face-landmark/segmentation stack after license, privacy and performance review.
- [ ] Stable multi-face tracking and face-loss recovery.
- [ ] Beauty graph with skin-texture preservation and adjustable intensity.
- [ ] Makeup layers and saved looks.
- [ ] Hair/accessory/3D AR attachment contracts.
- [ ] GPU effect graph, quality tiers and fallback pipeline.
- [ ] Original effect pack tooling, previews, versioning and moderation.

## Milestone 3 — Photo and AI studio
- [ ] Non-destructive photo editor.
- [ ] Colour grading, curves, HSL, crop and perspective correction.
- [ ] Background/object tools and portrait enhancement.
- [ ] AI job orchestration, consent, quotas and provider adapters.
- [ ] Export presets, metadata and batch processing.

## Milestone 4 — Video and creator studio
- [ ] Multi-track timeline, trims, transitions and keyframes.
- [ ] Audio capture/mixing, external microphone and monitoring.
- [ ] Stabilization, captions, LUTs, noise reduction and export profiles.
- [ ] Teleprompter, shot list, product photography and studio scenes.
- [ ] Desktop virtual-camera output and OBS-compatible integration where supported.
- [ ] Dual/multi-camera and presentation layouts where supported.

## Milestone 5 — TIKORA integration
- [ ] Shared TIKORA authentication and session bridge.
- [ ] Shared profile name/avatar and sign-out propagation.
- [ ] Administrator feature controls and server-side authorization.
- [ ] TIKORA Live camera/effects bridge.
- [ ] MeetWave integration only after separate compatibility tests.
- [ ] Preserve existing LiveKit, Supabase and TIKORA module infrastructure.
- [ ] Full-page integrated experience and deep links.

## Milestone 6 — Release readiness
- [ ] Automated unit/integration/e2e tests.
- [ ] Android physical-device matrix and iOS matrix if supported.
- [ ] Browser and desktop compatibility matrix.
- [ ] Privacy, security, licensing and dependency audits.
- [ ] Performance, battery, thermal and accessibility tests.
- [ ] Standalone deployment and rollback verification.
- [ ] TIKORA integration release and regression sign-off.
- [ ] APK/AAB signing and Play Store release preparation.

A milestone is complete only when implementation, tests and evidence exist. A checked planning item must not be used as a substitute for a passing test or a released capability.
