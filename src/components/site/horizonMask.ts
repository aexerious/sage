/** Stops of a gradient: [position, opacity], in order */
type Stops = [number, number][];

const ENDS: Stops = [[0, 0], [0.04, 0.08], [0.09, 0.32], [0.14, 0.68], [0.19, 0.93], [0.24, 1], [0.68, 1], [0.84, 0.5], [1, 0]];
const SIDES: Stops = [[0, 0], [0.05, 0.35], [0.11, 0.8], [0.17, 1], [0.83, 1], [0.89, 0.8], [0.95, 0.35], [1, 0]];
/** Inside the hairlines: the light runs right up to them */
const ENDS_BOXED: Stops = [[0, 0.5], [0.07, 0.85], [0.14, 1], [0.68, 1], [0.84, 0.5], [1, 0]];
const SIDES_BOXED: Stops = [[0, 0.7], [0.05, 1], [0.95, 1], [1, 0.7]];
const SIDES_PHONE: Stops = [[0, 0.3], [0.09, 0.75], [0.2, 1], [0.84, 1], [1, 0.45]];
const HEAD: Stops = [[0.52, 0.13], [0.66, 0.3], [0.85, 0.72], [1, 1]];
const HEAD_PHONE: Stops = [[0.32, 0.13], [0.46, 0.26], [0.64, 0.55], [0.84, 0.85], [1, 1]];
const COPY: Stops = [[0.42, 0.26], [0.64, 0.5], [0.86, 0.85], [1, 1]];
const COPY_STACKED: Stops = [[0.48, 0.28], [0.72, 0.58], [1, 1]];
const COPY_PHONE: Stops = [[0.36, 0.3], [0.62, 0.55], [0.84, 0.86], [1, 1]];

const clamp = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value));

function at(stops: Stops, x: number) {
  if (x <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [x1, y1] = stops[i];
    if (x <= x1) { const [x0, y0] = stops[i - 1]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); }
  }
  return stops[stops.length - 1][1];
}

/**
 * The horizon's mask as one small image: feathered on every side, and dimmed behind the headline and the description.
 * As four CSS gradients it looks the same, but the browser stalls for 0.2s compiling them when the section first scrolls in.
 * `width` and `height` are the section's, `view` is the window's width, which the headline's size follows.
 */
export function horizonMask(width: number, height: number, view: number): string {
  const phone = view < 640, stacked = view < 1024, boxed = view > 1260;
  const size = clamp(44, view * 0.086, 100); // the headline's font size
  const headX = Math.max(20, width / 2 - 600) + size * 2.1, headY = clamp(72, view * 0.084, 108) + size + 4;
  const headW = size * (phone ? 8.4 : 5.5), headH = size * (phone ? 3.5 : 2.1);
  const copyX = phone ? view * 0.42 : stacked ? Math.min(view * 0.42, 230) : width / 2 + 405, copyY = height * (phone ? 0.64 : stacked ? 0.63 : 0.6);
  const copyW = phone ? view * 1.1 : stacked ? Math.min(view * 0.84, 560) : 360, copyH = phone ? 96 : stacked ? 74 : 130;
  const ends = boxed ? ENDS_BOXED : ENDS, sides = phone ? SIDES_PHONE : boxed ? SIDES_BOXED : SIDES, head = phone ? HEAD_PHONE : HEAD, copy = phone ? COPY_PHONE : stacked ? COPY_STACKED : COPY;

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width / 4);
  canvas.height = Math.ceil(height / 4);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return "";
  const image = context.createImageData(canvas.width, canvas.height);
  for (let row = 0; row < canvas.height; row++) {
    const y = ((row + 0.5) / canvas.height) * height, end = at(ends, y / height);
    for (let column = 0; column < canvas.width; column++) {
      const x = ((column + 0.5) / canvas.width) * width;
      const alpha = end * at(sides, x / width) * at(head, Math.hypot((x - headX) / headW, (y - headY) / headH)) * at(copy, Math.hypot((x - copyX) / copyW, (y - copyY) / copyH));
      image.data[(row * canvas.width + column) * 4 + 3] = Math.round(alpha * 255);
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
