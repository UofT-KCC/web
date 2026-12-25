/**
 * Snow settling on a piece of text.
 *
 * The text is drawn off screen, exactly where the page shows it, and the
 * highest point of each pixel column is where snow can land: the top of a T,
 * the arch of a C, the bottom of the bowl in a U. Each column has a limit on
 * how deep snow can lie there. Steep parts and edges hold less, so the caps
 * come out rounded. Flakes from snowfall.tsx add to it where they hit.
 */

// The caps are drawn at twice the CSS size, so they stay crisp.
const SCALE = 2;
// Space around the text for snow to stand in, in CSS px.
export const SURFACE_MARGIN = 24;

type Line = {
  // Per column, in canvas px: y of the text's top edge (-1: no text there),
  // how deep snow can get, and how deep it is now.
  top: Float32Array;
  limit: Float32Array;
  depth: Float32Array;
  // Fixed roughness of the snow's upper and lower edge, -1 to 1.
  roughTop: Float32Array;
  roughBottom: Float32Array;
};

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

function smooth(values: Float32Array, radius: number) {
  const out = new Float32Array(values.length);
  for (let i = 0; i < values.length; i += 1) {
    let sum = 0;
    let count = 0;
    const end = Math.min(values.length - 1, i + radius);
    for (let j = Math.max(0, i - radius); j <= end; j += 1) {
      sum += values[j];
      count += 1;
    }
    out[i] = sum / count;
  }
  return out;
}

function roughness(length: number, radius: number) {
  const noise = new Float32Array(length);
  for (let i = 0; i < length; i += 1) noise[i] = Math.random() * 2 - 1;
  const soft = smooth(smooth(noise, radius), radius);
  let peak = 0.001;
  for (let i = 0; i < length; i += 1) peak = Math.max(peak, Math.abs(soft[i]));
  for (let i = 0; i < length; i += 1) soft[i] /= peak;
  return soft;
}

export class SnowSurface {
  private lines: Line[] = [];
  private image: ImageData | null = null;
  private grain: Float32Array = new Float32Array(0);
  private sinceDraw = 0;
  private changed = false;
  // How dark the snow's underside and its shadow on the letters are.
  private shade = 0.42;
  private contact = 0.34;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly text: HTMLElement,
  ) {}

  /** Reads the text's shape. Call again whenever its size may have changed. */
  measure() {
    const context = this.canvas.getContext('2d');
    const box = this.text.getBoundingClientRect();
    if (!context || !box.width) return;

    const width = Math.ceil((box.width + SURFACE_MARGIN * 2) * SCALE);
    const height = Math.ceil((box.height + SURFACE_MARGIN * 2) * SCALE);
    this.canvas.width = width;
    this.canvas.height = height;
    this.image = context.createImageData(width, height);
    this.grain = new Float32Array(4096).map(() => Math.random() * 2 - 1);

    const style = getComputedStyle(this.text);
    const fontSize = parseFloat(style.fontSize);
    // On pale letters a dark line under the snow would look like a second,
    // shifted copy of the text.
    const red = parseFloat(style.color.replace(/^\D+/, ''));
    const pale = red > 128;
    this.shade = pale ? 0.16 : 0.42;
    this.contact = pale ? 0.06 : 0.34;
    const sheet = document.createElement('canvas');
    sheet.width = width;
    sheet.height = height;
    const pen = sheet.getContext('2d', { willReadFrequently: true });
    if (!pen) return;
    pen.font = `${style.fontWeight} ${fontSize * SCALE}px ${style.fontFamily}`;
    const metrics = pen.measureText('H');
    const ascent = metrics.fontBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent;

    // Each letter goes where the browser put it, so tracking, kerning and
    // line breaks all match.
    const letters: { char: string; x: number; y: number; row: number }[] = [];
    const walker = document.createTreeWalker(this.text, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const content = node.textContent ?? '';
      for (let i = 0; i < content.length; i += 1) {
        if (!content[i].trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        const middle = (rect.top + rect.height / 2 - box.top) * SCALE;
        letters.push({
          char: content[i],
          x: (rect.left - box.left + SURFACE_MARGIN) * SCALE,
          y: middle + SURFACE_MARGIN * SCALE + (ascent - descent) / 2,
          row: Math.round(rect.top - box.top),
        });
      }
    }

    const rows = letters
      .map(letter => letter.row)
      .filter((row, i, all) => all.indexOf(row) === i)
      .sort((a, b) => a - b);
    this.lines = rows.map(row => {
      pen.clearRect(0, 0, width, height);
      letters
        .filter(letter => letter.row === row)
        .forEach(({ char, x, y }) => pen.fillText(char, x, y));
      const { data } = pen.getImageData(0, 0, width, height);
      const top = new Float32Array(width).fill(-1);
      for (let x = 0; x < width; x += 1) {
        for (let y = 0; y < height; y += 1) {
          const alpha = data[(y * width + x) * 4 + 3];
          if (alpha > 100) {
            top[x] = y;
            break;
          }
        }
      }
      return this.makeLine(top, fontSize);
    });
    this.draw();
  }

  private makeLine(top: Float32Array, fontSize: number): Line {
    const width = top.length;
    const deepest = clamp(2.4 + fontSize * 0.1, 4.5, 12) * SCALE;
    const limit = new Float32Array(width);
    const mounds = roughness(width, Math.round(9 * SCALE));

    let start = 0;
    while (start < width) {
      if (top[start] < 0) {
        start += 1;
        continue;
      }
      // One unbroken ledge: ends where the text does, or at a sheer step.
      let end = start;
      while (
        end + 1 < width &&
        top[end + 1] >= 0 &&
        Math.abs(top[end + 1] - top[end]) < 3 * SCALE
      ) {
        end += 1;
      }
      const length = end - start + 1;
      // Snow banks up against a wall but rounds off at a drop.
      const wallBefore =
        start > 0 && top[start - 1] >= 0 && top[start - 1] < top[start];
      const wallAfter =
        end + 1 < width && top[end + 1] >= 0 && top[end + 1] < top[end];
      const ledge = smooth(top.slice(start, end + 1), 2 * SCALE);
      const depth = Math.min(deepest, length * 0.42);
      // Small ledges carry one round mound, wide ones a flat blanket.
      const shoulder =
        length < deepest * 5 ? length / 2 : Math.min(deepest, length / 2);
      const held = new Float32Array(length);
      for (let i = 0; i < length; i += 1) {
        const before = Math.max(0, i - 2);
        const after = Math.min(length - 1, i + 2);
        const slope =
          Math.abs(ledge[after] - ledge[before]) / Math.max(1, after - before);
        held[i] = clamp(1.45 - slope, 0, 1);
      }
      const eased = smooth(held, 3 * SCALE);
      for (let i = 0; i < length; i += 1) {
        const left = wallBefore ? 1 : Math.min(1, (i + 0.5) / shoulder);
        const right = wallAfter
          ? 1
          : Math.min(1, (length - i - 0.5) / shoulder);
        const edge = Math.min(left, right);
        limit[start + i] =
          depth *
          eased[i] *
          Math.sqrt(edge * (2 - edge)) *
          (0.82 + 0.26 * mounds[start + i]);
      }
      start = end + 1;
    }

    return {
      top,
      limit,
      depth: new Float32Array(width),
      roughTop: roughness(width, 1),
      roughBottom: roughness(width, 3),
    };
  }

  /**
   * A flake moved from (x, fromY) to (x, toY), in CSS px on this canvas.
   * Returns true if it came to rest here.
   */
  land(x: number, fromY: number, toY: number, size: number) {
    const column = Math.round(x * SCALE);
    for (let n = 0; n < this.lines.length; n += 1) {
      const { top, limit, depth } = this.lines[n];
      if (!(top[column] >= 0)) continue;
      const surface = top[column] - depth[column];
      if (fromY * SCALE > surface || toY * SCALE < surface) continue;
      // Lower lines get their share: some flakes drift past the ones above.
      if (Math.random() > 1 / (this.lines.length - n)) continue;

      const reach = Math.round(size * 1.5 * SCALE);
      for (let i = -reach; i <= reach; i += 1) {
        const at = column + i;
        // Stay on the ledge the flake hit.
        if (!(top[at] >= 0) || Math.abs(top[at] - top[column]) > reach)
          continue;
        const spread = 0.5 + 0.5 * Math.cos((i / (reach + 1)) * Math.PI);
        const room = Math.max(0, limit[at] - depth[at]);
        depth[at] += Math.min(room, size * 0.42 * SCALE * spread) * 0.8;
      }
      this.changed = true;
      return true;
    }
    return false;
  }

  /** Fine snow too small to see fills in the rest, and lumps slowly soften. */
  step(seconds: number) {
    this.sinceDraw += seconds;
    if (this.sinceDraw < 0.1) return;
    const passed = this.sinceDraw;
    this.sinceDraw = 0;

    this.lines.forEach(({ top, limit, depth }) => {
      for (let x = 1; x < depth.length - 1; x += 1) {
        if (top[x] < 0) continue;
        const room = limit[x] - depth[x];
        if (room > 0.05) {
          depth[x] += room * 0.07 * passed;
          this.changed = true;
        }
        const flat =
          top[x - 1] >= 0 &&
          top[x + 1] >= 0 &&
          Math.abs(top[x + 1] - top[x - 1]) < 4 * SCALE;
        if (flat) {
          const around = (depth[x - 1] + depth[x + 1]) / 2;
          depth[x] = Math.min(
            limit[x],
            depth[x] + (around - depth[x]) * Math.min(1, passed * 1.2),
          );
        }
      }
    });

    if (this.changed) this.draw();
    this.changed = false;
  }

  private draw() {
    const context = this.canvas.getContext('2d');
    const { image, grain } = this;
    if (!context || !image) return;
    const { data, width, height } = image;
    data.fill(0);

    this.lines.forEach(line => {
      const { top, depth, roughTop, roughBottom } = line;
      for (let x = 2; x < width - 2; x += 1) {
        const deep = depth[x];
        if (deep < 0.3) continue;
        const upper = top[x] - deep - roughTop[x] * Math.min(0.9, deep * 0.14);
        // It hangs a little over the front of the letter, unevenly.
        const hang = Math.min(deep * 0.3, 2.4 * SCALE) * (0.6 + roughBottom[x]);
        const lower = top[x] + 0.8 + Math.max(0, hang);
        // Light comes from the upper right, as on the hat.
        const tilt =
          top[x + 5] >= 0 && top[x - 5] >= 0
            ? top[x + 5] - depth[x + 5] - (top[x - 5] - depth[x - 5])
            : 0;
        const side = clamp(-tilt * 0.014, -0.1, 0.16);
        // A dusting casts next to no shadow.
        const contact = this.contact * Math.min(1, deep / (3 * SCALE));
        const shadowEnd = lower + 2.2 * SCALE;

        const last = Math.min(height - 1, Math.ceil(shadowEnd));
        for (let y = Math.max(0, Math.floor(upper)); y <= last; y += 1) {
          const at = (y * width + x) * 4;
          const cover =
            clamp(y + 1 - upper, 0, 1) * clamp((lower - y) / 1.4, 0, 1);
          // The soft shadow the snow leaves on the letter under it.
          const under =
            y >= top[x]
              ? contact * clamp((shadowEnd - y) / (2.2 * SCALE), 0, 1)
              : 0;
          const alpha = cover + under * (1 - cover);
          if (alpha <= data[at + 3] / 255) continue;

          const inside = clamp((y - upper) / (lower - upper), 0, 1);
          const speck = grain[(x * 131 + y * 757) & 4095];
          const shade = clamp(
            0.02 + this.shade * inside * inside + side + speck * 0.045,
            0,
            0.7,
          );
          const snow = cover / alpha;
          data[at] = (255 - shade * 92) * snow + 6 * (1 - snow);
          data[at + 1] = (255 - shade * 66) * snow + 34 * (1 - snow);
          data[at + 2] = (255 - shade * 28) * snow + 86 * (1 - snow);
          data[at + 3] = alpha * 255;
        }
      }
    });
    context.putImageData(image, 0, 0);
  }
}

/** Every surface on the page; snowfall.tsx uses the ones inside its box. */
export const snowSurfaces: SnowSurface[] = [];
