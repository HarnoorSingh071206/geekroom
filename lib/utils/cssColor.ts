import * as THREE from "three";

/**
 * Resolves any CSS colour value (including `var(--token)`) to a THREE.Color by
 * letting the browser compute it, so three.js scenes reuse design tokens from
 * app/globals.css instead of hardcoding hex values. Returns null if the value
 * cannot be parsed or when called outside the browser.
 */
export function resolveCssColor(value: string): THREE.Color | null {
  if (typeof document === "undefined") return null;
  const probe = document.createElement("span");
  probe.style.display = "none";
  probe.style.color = value;
  document.body.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const parts = computed.match(/[\d.]+/g);
  if (!parts || parts.length < 3) return null;
  return new THREE.Color().setRGB(
    Number(parts[0]) / 255,
    Number(parts[1]) / 255,
    Number(parts[2]) / 255,
    THREE.SRGBColorSpace
  );
}
