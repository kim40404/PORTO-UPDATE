/**
 * Self-hosted portfolio assets, built by scripts/build-assets.py into public/images.
 * The manifest carries intrinsic sizes so every <img> can reserve its box.
 */
import manifest from "./asset-manifest.json";

export type AssetKey = keyof typeof manifest;

type AssetEntry = { src: string; width: number; height: number; variants: Record<string, string> };

export const assetMeta = manifest as Record<AssetKey, AssetEntry>;

export const assets = {
  cvPdf: "/Kimsang_Silalahi_CV.pdf",
  portfolioPdf: "/Kimsang_Silalahi_Portfolio.pdf",
  portalAppliedAi: "/images/portal-applied-ai.webp",
  portalDevrel: "/images/portal-devrel.webp",
  portalCreativeTech: "/images/portal-creative-tech.webp",
  agentwallShot: "/images/agentwall-sol.jpg",
  proveItShot: "/images/prove-it-sol.jpg",
  apiAnythingShot: "/images/api-anything-sol.jpg",
  qaAnythingShot: "/images/qa-anything-sol.jpg",
  remakeAnythingShot: "/images/remake-anything-sol.jpg",
  motionStudioShot: "/images/frame_75_b.jpg",
  ...(Object.fromEntries(Object.entries(assetMeta).map(([k, v]) => [k, v.src])) as Record<AssetKey, string>),
};

/** srcset string for responsive images: "/images/x-800.webp 800w, /images/x.webp 1600w" */
export function srcSet(key: AssetKey): string {
  return Object.entries(assetMeta[key].variants)
    .map(([w, src]) => `${src} ${w}w`)
    .join(", ");
}
