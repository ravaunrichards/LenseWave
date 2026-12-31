# LenseWave Technical Architecture

## 1. Architecture goals

Build one product with platform adapters, shared contracts and independently deployable targets. Do not force browser APIs to provide native-only camera capabilities.

## 2. Proposed workspace boundaries

The implementation should evolve toward this logical structure, adapting to the existing TIKORA stack rather than introducing conflicting infrastructure:

- `apps/mobile` — native Android/iOS camera experience.
- `apps/web` — browser-based LenseWave and TIKORA embedded experience.
- `apps/desktop` — optional desktop creator experience after core mobile/web milestones.
- `packages/domain` — shared capture, media, effect, project and export models.
- `packages/camera-contracts` — platform-neutral camera capability and session contracts.
- `packages/effects` — effect manifests, parameters, presets and compatibility rules.
- `packages/editor` — non-destructive edit graph and timeline contracts.
- `packages/ui` — shared design tokens and reusable UI primitives.
- `packages/tikora-bridge` — TIKORA SSO/profile/admin/live integration contracts.
- `services/media` — optional media processing jobs and secure upload orchestration.
- `services/ai` — provider adapters, consent, quotas and job status; no provider secret in clients.
- `docs` — architecture decisions, threat models, API contracts and release runbooks.

## 3. Platform capture adapters

### Android
Use CameraX as the default modern camera abstraction, with Camera2 interop for advanced device-specific controls when justified. Probe hardware capabilities at runtime. Use platform media codecs and supported GPU processing paths.

### iOS
Use AVFoundation for capture sessions, device formats, focus/exposure/white-balance controls and media recording. Probe device capabilities at runtime.

### Web
Use `getUserMedia`, `MediaDevices`, `MediaRecorder` and supported WebCodecs/WebGPU paths with feature detection. Browser permissions, codec support and hardware access vary; do not promise parity with native capture.

### Desktop
Treat desktop as a later target. Support webcams and supported external cameras through platform/browser adapters. Advanced device control is optional and hardware-specific.

## 4. Processing pipeline

Capture source -> frame normalization -> capability-aware processing graph -> preview compositor -> encoder/export.

The processing graph should support:
- Ordered, parameterized effects.
- GPU path where available and CPU fallback for lightweight operations.
- Frame timestamps and orientation metadata.
- Quality profiles for thermal/performance adaptation.
- Effect isolation and failure recovery.
- No destructive modification of source media.

## 5. Media and project model

- Store originals separately from derived previews and exports.
- Persist edit instructions/parameters rather than rewriting originals.
- Use stable media IDs, project IDs and effect IDs.
- Record dimensions, orientation, duration, codec, colour space and capture metadata.
- Use resumable uploads and explicit retention policies for cloud processing.
- Keep user media private by default and authorize every access.

## 6. AI provider boundary

AI services must be accessed through server-side provider adapters. Each operation declares:
- Input media type and size limits.
- Consent and data-processing disclosure.
- Provider and model version.
- Estimated/actual quota or credit use.
- Job state, timeout and retry policy.
- Output retention and deletion policy.

Do not bind the application to a single AI vendor. Do not put API keys in mobile/web bundles.

## 7. Performance budgets

Establish device-tier targets during implementation. Measure preview frame rate, end-to-end capture latency, dropped frames, memory pressure, thermal throttling, battery use, export duration and app startup. Automatically lower effect complexity when required; preserve capture reliability over visual complexity.

## 8. Security and privacy

- Request camera, microphone, photos and storage permissions only when needed.
- Use least-privilege access to TIKORA and media services.
- Encrypt transport and sensitive stored media.
- Keep secrets in server-side secret storage.
- Validate uploads, MIME types, codecs and file sizes.
- Protect media endpoints with ownership checks and short-lived signed URLs.
- Provide user-controlled deletion and AI-processing opt-in.
- Do not use face data for identification or training without a separate lawful basis and explicit consent.
