/**
 * Voxel source shapes for the Squad Forge section (components/sections/SquadForgeSection.tsx).
 *
 * Each entry mirrors the rect list of the matching `PixelIcon` SVG in
 * components/ui/MistralUI.tsx (24×24 grid, [x, y, w, h]). The section extrudes
 * these cells into 3D voxels. If a PixelIcon is redrawn, update it here too.
 */
import type { PixelIconName } from "@/lib/types";

export type VoxelRect = [x: number, y: number, w: number, h: number];

export const SQUAD_VOXEL_ICONS: Partial<Record<PixelIconName, VoxelRect[]>> = {
  globe: [
    [7, 3, 10, 2], [5, 5, 2, 2], [17, 5, 2, 2], [3, 7, 2, 10], [19, 7, 2, 10],
    [5, 17, 2, 2], [17, 17, 2, 2], [7, 19, 10, 2], [5, 11, 14, 2], [11, 5, 2, 14],
  ],
  brain: [
    [6, 4, 4, 3], [14, 4, 4, 3], [4, 7, 3, 6], [17, 7, 3, 6], [10, 7, 4, 10],
    [6, 13, 4, 3], [14, 13, 4, 3], [8, 17, 8, 3],
  ],
  palette: [
    [6, 4, 12, 3], [4, 7, 3, 10], [17, 7, 3, 6], [6, 17, 7, 3], [9, 8, 2, 2],
    [13, 8, 2, 2], [8, 12, 2, 2], [14, 13, 4, 4],
  ],
  calendar: [
    [6, 3, 3, 3], [15, 3, 3, 3], [4, 6, 16, 3], [4, 9, 2, 11], [18, 9, 2, 11],
    [4, 18, 16, 2], [8, 12, 3, 3], [13, 12, 3, 3],
  ],
  code: [
    [3, 11, 2, 2], [5, 9, 2, 2], [7, 7, 2, 2], [5, 13, 2, 2], [7, 15, 2, 2],
    [19, 11, 2, 2], [17, 9, 2, 2], [15, 7, 2, 2], [17, 13, 2, 2], [15, 15, 2, 2], [11, 8, 2, 8],
  ],
};
