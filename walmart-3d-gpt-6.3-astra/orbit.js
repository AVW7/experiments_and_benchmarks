const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
export const lowAngle = 0.13
const fineTilt = 0.32

// Give the last part of the descent more mouse travel for fine control.
export function tilt(angle, pixels) {
  const scale = (a) => (a < fineTilt ? a * 2 : a + fineTilt)
  const v = clamp(scale(angle) + pixels * 0.005, 0, scale(1.52))
  return v < 2 * fineTilt ? v / 2 : v - fineTilt
}

// Keep the distance to the focal point and lens fixed throughout a drag.
// Only changing the horizontal span (manual zoom) changes the orbit radius.
export function orbitPose({ angle, x, z, yaw, span }, aspect) {
  const fov = 24
  const radius = span / (2 * Math.tan((fov * Math.PI) / 360) * aspect)
  const horizontal = radius * Math.cos(angle)
  // A shallow sight line can pass through unrelated racks. Cut away only
  // foreground geometry, without moving the camera or changing magnification.
  const t = clamp((0.34 - angle) / 0.23, 0, 1)
  const cutaway = t * t * (3 - 2 * t)
  return {
    x: x + horizontal * Math.sin(yaw),
    y: 1.2 + radius * Math.sin(angle),
    z: z + horizontal * Math.cos(yaw),
    fov,
    near: Math.max(0.12, radius * 0.002),
    foreground: radius * 0.82 * cutaway,
  }
}
