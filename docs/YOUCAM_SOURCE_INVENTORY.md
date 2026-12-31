# YouCam Repository Source Inventory

Source inspected: https://github.com/ravaunrichards/YouCam (main branch)  
Inspection date: 2026-12-31

## Repository facts

The recursive Git tree returned 3,190 tracked files totaling approximately 252,369,929 bytes (about 240.6 MiB). The repository API reports approximately 127,502 KB repository size. It is a packaged CyberLink YouCam desktop application/resource distribution, not a source SDK.

Top-level material includes:
- Five numbered facial/avatar asset collections: `05_01` through `05_05`.
- Facial feature resources: AvatarModel, Face, Brow, Eye, Hair, Hat, Mouth, Nose, EarRing and Background.
- AR and animation/effect families: AugmentedReality, AvatarCreator, BigBang, Boomerang, particleeffect, FunnyScene, EffectRoom, Dizzy_Small, Drunken, Cute_Stamp, CountDown, birthday_090212 and party.
- Presentation and creator-related resources: Presentation, PresentationMedia, Layout, DualVideo/dualVideo, ScreenMode, FreeHandDraw, VideoEnhance, Playback and TimeRecording.
- Application/runtime material including DLL, AX, EXE, PYD and proprietary UI/configuration files.

Approximate file-type counts from the tracked tree:
- PNG: 1,770
- XML: 380
- KC: 202
- JPG: 193
- DLL: 186
- BKML: 122
- INI: 59
- MUI: 38
- PYD: 35
- MST: 30
- GDT: 27
- CFD: 24
- AX: 18
- CLT: 14
- HDP: 12
- BKT: 11
- EXE: 9
- HDS: 7
- FBX: 7

Counts describe the source repository tree only; they do not mean the material is licensed for reuse.

## Representative inspected metadata

- `05_01/model.xml` describes an editable avatar model with brow, eye, nose and mouth transform positions and color indices.
- `05_01/Face/face.xml` describes face feature anchor coordinates, bounding boxes and layered colour values.
- `05_01/Hair/hair.xml` describes hair base colour and a multi-colour adjustment table.
- `05_01/AvatarModel/AvatarModel.xml` describes avatar facial animation attributes such as eyelid, eyebrow and mouth movement and head rotation limits.

These files show that the reference package contains structured metadata for facial feature placement, avatar animation and appearance customization. LenseWave can use these observations to design its own effect manifest, landmark coordinate system, parameter model, skin/hair colour controls and animation rig contracts.

## LenseWave translation plan

| Source concept | LenseWave original implementation target |
|---|---|
| Face/Brow/Eye/Nose/Mouth anchors | Versioned facial-landmark schema |
| Hair and colour tables | Original colour parameter and shader presets |
| AvatarModel animation metadata | Original avatar rig and expression contract |
| Hat/EarRing/accessory categories | Original AR accessory library |
| Background assets | Licensed/original virtual-scene packs |
| Particle and scene folders | Original GPU particle/effect graph |
| DualVideo and presentation folders | Multi-camera and creator presentation mode |
| FreeHandDraw and photo editing resources | Annotation and photo markup tools |
| VideoEnhance and recording resources | Modern video pipeline and enhancement adapters |

## Reuse restrictions

The source tree includes proprietary binaries, runtime libraries, application code/resources and third-party components. Do not copy the files into LenseWave or distribute them unless the exact applicable license or written permission explicitly allows it. The inspected XML and asset structures are useful for feature research and independent schema design, not proof of reuse rights.

Create original LenseWave effects, artwork, models, shaders, code and metadata. Maintain per-asset provenance and third-party license records.
