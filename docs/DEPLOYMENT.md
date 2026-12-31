# LenseWave Deployment

## Standalone web target

The repository includes a Render static-site Blueprint in `render.yaml`.

- Service name: `lensewave-web`
- Runtime: static
- Build: `npm ci && npm run build`
- Publish directory: `dist`
- SPA navigation: all routes rewrite to `/index.html`
- Browser permissions: camera and microphone are permitted for the same origin; the browser still requires the user to grant permission.

No provider secrets or backend credentials are required by the current browser MVP. Do not add API keys to the static-site environment or client bundle.

## Deployment approval

The Blueprint must be applied in the owner-selected Render workspace. Do not create the service in an unconfirmed workspace. After the workspace is selected, review the Blueprint plan, create the static site, wait for the first deployment, and verify the HTTPS URL, production build, camera permission prompt, camera preview and capture workflows.

The standalone web app is an early premium studio release, not full YouCam parity. Do not market unimplemented AI, beauty, AR, manual sensor, editing or live-camera features as available.

## Native Android

The native Android CameraX target is built by GitHub Actions. The CI workflow publishes the debug APK as the `LenseWave-Android-debug` artifact. The current APK is for device testing; it is not a signed Play Store release. Release signing, physical-device QA, privacy review and Play Console owner approval are separate release requirements.

## TIKORA integrated target

TIKORA consumes LenseWave through `modules/LenseWave`. The submodule pointer update is proposed separately and must pass TIKORA CI and Android packaging before merge. The TIKORA production deployment workflow runs only after a successful main-branch CI completion.
