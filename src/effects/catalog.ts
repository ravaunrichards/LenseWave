export type EffectCategory = "beauty" | "makeup" | "ar" | "background" | "colour" | "creator";
export type EffectTier = "free" | "premium" | "creator";

export interface EffectDefinition {
  id: string;
  name: string;
  category: EffectCategory;
  tier: EffectTier;
  description: string;
  processing: "preview-css" | "landmark-overlay" | "segmentation" | "gpu-shader" | "ai-job";
  parameters: Record<string, { min: number; max: number; default: number }>;
  platforms: Array<"web" | "android" | "ios" | "desktop">;
  originalAssetRequired: boolean;
}

/**
 * Original LenseWave effect definitions only. This catalog deliberately contains
 * no copied YouCam/CyberLink images, models, shaders, binaries or proprietary presets.
 */
export const effectCatalog: EffectDefinition[] = [
  { id: "lw-colour-cinema", name: "Cinema", category: "colour", tier: "free", description: "Balanced cinematic contrast and warm highlight response.", processing: "preview-css", parameters: { intensity: { min: 0, max: 100, default: 70 } }, platforms: ["web", "android", "ios", "desktop"], originalAssetRequired: false },
  { id: "lw-colour-monochrome", name: "Monochrome", category: "colour", tier: "free", description: "High-fidelity black-and-white tonal treatment.", processing: "preview-css", parameters: { contrast: { min: 0, max: 100, default: 55 } }, platforms: ["web", "android", "ios", "desktop"], originalAssetRequired: false },
  { id: "lw-beauty-natural", name: "Natural Retouch", category: "beauty", tier: "premium", description: "Subtle skin refinement with texture-preservation requirements.", processing: "landmark-overlay", parameters: { intensity: { min: 0, max: 100, default: 20 } }, platforms: ["android", "ios", "desktop"], originalAssetRequired: true },
  { id: "lw-makeup-soft-glam", name: "Soft Glam", category: "makeup", tier: "premium", description: "Original tracked makeup look with adjustable colour layers.", processing: "landmark-overlay", parameters: { intensity: { min: 0, max: 100, default: 45 } }, platforms: ["android", "ios", "desktop"], originalAssetRequired: true },
  { id: "lw-background-studio", name: "Studio Backdrop", category: "background", tier: "premium", description: "Subject segmentation with replaceable studio backgrounds.", processing: "segmentation", parameters: { feather: { min: 0, max: 100, default: 35 } }, platforms: ["web", "android", "ios", "desktop"], originalAssetRequired: true },
  { id: "lw-ar-aurora", name: "Aurora Halo", category: "ar", tier: "creator", description: "Original animated halo effect anchored to tracked face landmarks.", processing: "gpu-shader", parameters: { glow: { min: 0, max: 100, default: 60 } }, platforms: ["android", "ios", "desktop"], originalAssetRequired: true }
];