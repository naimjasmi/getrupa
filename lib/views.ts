// Camera angle presets and photo sizes, shared by the 3D view and the export

export type ViewPreset = 'front' | 'threeQuarter' | 'side' | 'back' | 'top'

// azimuth: degrees round the product (0 = front). tilt: degrees above level,
// or null to use the product's own starting camera height.
export const VIEW_PRESETS: Record<ViewPreset, { name: string; azimuth: number; tilt: number | null }> = {
  front: { name: 'Front', azimuth: 0, tilt: null },
  threeQuarter: { name: '¾', azimuth: 35, tilt: null },
  side: { name: 'Side', azimuth: 90, tilt: null },
  back: { name: 'Back', azimuth: 180, tilt: null },
  top: { name: 'Top', azimuth: 20, tilt: 55 },
}

// The four angles saved by "Download 4 angles"
export const ANGLE_SET: ViewPreset[] = ['front', 'threeQuarter', 'side', 'back']

// Camera angles (radians) for a preset, given the product's starting camera
export function presetAngles(preset: ViewPreset, startCamera: [number, number, number]) {
  const { azimuth, tilt } = VIEW_PRESETS[preset]
  const [x, y, z] = startCamera
  const startPolar = Math.acos(y / Math.hypot(x, y, z))
  return {
    azimuth: (azimuth * Math.PI) / 180,
    // Polar angle is measured from straight up
    polar: tilt === null ? startPolar : Math.PI / 2 - (tilt * Math.PI) / 180,
    distance: Math.hypot(x, y, z),
  }
}

// Photo sizes: long side 2048 px, in the shapes listings use
export type ExportRatio = '1:1' | '4:5' | '9:16'

export const EXPORT_RATIOS: Record<ExportRatio, { label: string; hint: string; width: number; height: number }> = {
  '1:1': { label: '1:1', hint: 'Shopee', width: 2048, height: 2048 },
  '4:5': { label: '4:5', hint: 'Instagram', width: 1638, height: 2048 },
  '9:16': { label: '9:16', hint: 'TikTok', width: 1152, height: 2048 },
}
