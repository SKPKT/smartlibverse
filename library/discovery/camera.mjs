// All scene geometry is expressed in the original hall's aspect ratio.
export const sceneWidth = 1000;
export const sceneHeight = sceneWidth * 941 / 1672;
const clamp = (value, max) => Math.max(0, Math.min(value, max));

export function frameHall(width, height, immersive, feet) {
  const scale = immersive
    ? Math.max(width / sceneWidth, height / sceneHeight) * 1.045
    : Math.min(width / sceneWidth, height / sceneHeight);
  const spanX = width / scale, spanY = height / scale;
  const left = immersive ? clamp(feet.x - spanX / 2, sceneWidth - spanX) : (sceneWidth - spanX) / 2;
  const top = immersive ? clamp(feet.y - spanY * .76, sceneHeight - spanY) : (sceneHeight - spanY) / 2;
  return {scale, left, top, spanX, spanY};
}

export function scenePoint(view, x, y) {
  return {x: view.left + x / view.scale, y: view.top + y / view.scale};
}
