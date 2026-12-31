# TIKORA Integration Contract

## 1. Product identity

The product name remains **LenseWave** in both standalone and integrated experiences. Do not rename it to "TIKORA LenseWave".

## 2. Authentication and profile

When integrated:
- Reuse the existing TIKORA authentication/session provider.
- Reuse the same user identity, profile name, avatar and account state as TIKORA and its other modules.
- Respect global sign-in/sign-out propagation.
- Do not create a separate LenseWave password, profile or avatar store.
- Standalone mode may use its own configured auth entry point, but must support the agreed TIKORA SSO integration when launched from TIKORA.

## 3. Administration

- Expose LenseWave controls through the TIKORA Administrator/Admin Centre.
- Use server-authoritative roles and permissions.
- Provide module enable/disable, feature entitlements, effect-pack management, AI quota/provider controls, moderation, upload limits, retention settings and operational health.
- Never rely on client-only checks for privileged actions.
- Preserve unrelated existing TIKORA administrator functions.

## 4. Live integration

- Provide a documented camera/effect output contract for TIKORA Live and supported meeting experiences.
- Reuse existing TIKORA shared infrastructure and credentials where applicable.
- Do not create a second LiveKit project or duplicate identity/session infrastructure.
- Do not change existing LiveKit, MeetWave, GameWave or live-streaming behaviour without a separately tested integration change.
- Allow the host to disable effects and fall back to the raw camera feed.
- Adapt video quality to the device and connection.

## 5. Navigation and embedding

- LenseWave opens as a full-featured TIKORA module, not a small embedded preview.
- Maintain TIKORA navigation, profile context and back-navigation behaviour.
- The standalone and integrated targets use the same feature packages and API contracts.
- Deep links should safely open camera, editor, project and effect-pack destinations.

## 6. Configuration

- Integrated mode consumes the approved TIKORA environment/configuration contract through server-side configuration.
- Never copy real credentials into this repository.
- Provide only placeholders in `.env.example`.
- Standalone-only infrastructure is permitted only when it does not duplicate or conflict with TIKORA shared services.

## 7. Acceptance tests

- TIKORA user opens LenseWave without a second login.
- Profile name and avatar match across modules.
- Global sign-out invalidates the LenseWave integrated session.
- Unauthorized users cannot access administrator operations.
- Admin Centre controls are enforced server-side.
- Live camera integration can start, stop and recover without breaking existing streaming.
- Standalone and integrated builds use the same tested feature package versions.
