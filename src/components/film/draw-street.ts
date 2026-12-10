import { FIELD_CUTOFF, shareAt, type FieldModel, type FieldPoint } from "@/lib/sim/book-field";
import type { FilmFrame } from "@/components/film/frame";
import { SUBTITLE_BAND } from "@/components/film/subtitles";
import {
  arrival,
  cameraCreep,
  clamp01,
  leadLag,
  markLife,
  rankJitter,
  smoothstep,
  type Motion,
  STILL,
} from "@/components/film/craft";

/**
 * The mortgage book as a street, not a scatter.
 *
 * Every loan is a house. Left is less cash left after the payment. The curb is
 * the teaching line (6% of income). Fixed houses stay parked. Floating houses
 * drive left when their coupon steps up. The camera zooms into one house and
 * back out to the same lot — the marks do not get replaced by a chart.
 *
 * The lot is packed by residual income so the frame stays full. A histogram of
 * these shares would pile hundreds of negative buffers into one column and
 * leave the rest of the picture empty.
 */

const ROWS = 26;
const SHARE_ZOOM = 7.2;

const FIXED_ROOF: [number, number, number] = [92, 214, 226];
const FLOAT_ROOF: [number, number, number] = [186, 104, 255];
const BODY: [number, number, number] = [244, 239, 230];

export type StreetMark = {
  id: number;
  /** World pixels. Y grows downward. Fixed marks ignore the shock. */
  x: number;
  y: number;
  col: number;
  row: number;
  share: number;
  floating: boolean;
  featured: boolean;
  inSleeve: boolean;
  /** 0–1, how much of the house reads as cash still left. */
  buffer: number;
  /** 0–1 drawn presence. The featured house is always present. */
  presence: number;
};

export type StreetLayout = {
  marks: StreetMark[];
  byId: Map<number, StreetMark>;
  curbX: number;
  left: number;
  right: number;
  top: number;
  ground: number;
  cellW: number;
  cellH: number;
};

function rankOf(id: number, shareBefore: number): number {
  return rankJitter(id, clamp01(shareBefore / (FIELD_CUTOFF * 3)));
}

function shockOf(point: FieldPoint, frame: FilmFrame, featuredId: number): number {
  if (point.id === featuredId) return Math.max(frame.featuredShock, frame.bookShock);
  return leadLag(frame.bookShock, rankOf(point.id, point.shareBefore), 0.3);
}

/**
 * Pack the book once, ordered by cash left before the hike. That grid is the
 * street's coordinate system: a later share looks up the column it would have
 * parked in, and only a floating house drives there.
 */
export function layoutStreet(
  model: FieldModel,
  frame: FilmFrame,
  width: number,
  height: number,
): StreetLayout {
  const n = model.points.length;
  const cols = Math.max(1, Math.ceil(n / ROWS));
  const left = width * 0.04;
  const right = width * 0.96;
  const top = Math.max(56, height * 0.1);
  const ground = height - SUBTITLE_BAND - 28;
  const innerW = Math.max(1, right - left);
  const innerH = Math.max(1, ground - top);
  const cellW = innerW / cols;
  const cellH = innerH / ROWS;

  const sorted = [...model.points].sort(
    (a, b) => a.shareBefore - b.shareBefore || a.id - b.id,
  );
  const home = new Map<number, { index: number; col: number; row: number; x: number; y: number }>();
  const shares: number[] = new Array(n);
  sorted.forEach((point, index) => {
    const col = Math.floor(index / ROWS);
    const row = index % ROWS;
    home.set(point.id, {
      index,
      col,
      row,
      x: left + (col + 0.5) * cellW,
      y: ground - (row + 0.5) * cellH,
    });
    shares[index] = point.shareBefore;
  });

  const columnForShare = (share: number) => {
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (shares[mid] < share) lo = mid + 1;
      else hi = mid;
    }
    return Math.min(cols - 1, Math.floor(Math.min(lo, n - 1) / ROWS));
  };

  let curbIndex = 0;
  while (curbIndex < n && shares[curbIndex] < FIELD_CUTOFF) curbIndex += 1;
  const curbX = left + (Math.floor(curbIndex / ROWS) + 0) * cellW;

  const featuredId = model.featured.id;
  const featuredHome = home.get(featuredId);
  const featuredCol = featuredHome?.col ?? 0;
  const marks: StreetMark[] = [];

  for (const point of model.points) {
    const parked = home.get(point.id);
    if (!parked) continue;
    const shock = shockOf(point, frame, featuredId);
    const share = shareAt(point, shock);
    // Destination is the full hike. `shock` only drives the drive along the lane,
    // so a half-stepped coupon is halfway down the street, not halfway twice.
    const destCol = point.floating ? columnForShare(shareAt(point, 1)) : parked.col;
    const destX = left + (destCol + 0.5) * cellW;
    const x = parked.x + (destX - parked.x) * shock;
    const near = Math.exp(-Math.abs(parked.col - featuredCol) * 0.45);
    const ghost = (1 - frame.population) * near * 0.72;
    const arrived = point.id === featuredId ? 1 : arrival(rankOf(point.id, point.shareBefore), frame.population);
    const presence = point.id === featuredId ? 1 : Math.max(arrived, ghost);
    const inSleeve = point.floating && share < FIELD_CUTOFF;
    marks.push({
      id: point.id,
      x,
      y: parked.y,
      col: parked.col,
      row: parked.row,
      share,
      floating: point.floating,
      featured: point.id === featuredId,
      inSleeve,
      buffer: clamp01(share / 0.28),
      presence,
    });
  }

  return {
    marks,
    byId: new Map(marks.map((mark) => [mark.id, mark])),
    curbX,
    left,
    right,
    top,
    ground,
    cellW,
    cellH,
  };
}

function rgb(channels: [number, number, number], alpha: number): string {
  return `rgba(${channels[0]},${channels[1]},${channels[2]},${alpha})`;
}

function drawHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  roof: [number, number, number],
  buffer: number,
  lit: boolean,
  alpha: number,
) {
  if (w < 1.2 || h < 1.6 || alpha < 0.02) return;
  const bodyH = h * 0.62;
  const roofH = h * 0.4;
  const left = x - w / 2;
  const bodyTop = y - bodyH;
  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y + h * 0.04, w * 0.46, Math.max(0.6, h * 0.07), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rgb(BODY, 1);
  ctx.fillRect(left, bodyTop, w, bodyH);

  const fillH = Math.max(1, bodyH * (0.12 + 0.82 * buffer));
  ctx.fillStyle = buffer < 0.22 ? "rgba(232, 154, 60, 0.92)" : "rgba(120, 196, 168, 0.55)";
  ctx.fillRect(left + w * 0.12, y - fillH, w * 0.76, Math.max(0, fillH - h * 0.04));

  ctx.beginPath();
  ctx.moveTo(left - w * 0.1, bodyTop + 0.5);
  ctx.lineTo(x, bodyTop - roofH);
  ctx.lineTo(left + w + w * 0.1, bodyTop + 0.5);
  ctx.closePath();
  ctx.fillStyle = rgb(roof, 1);
  ctx.fill();

  const ww = Math.max(1, w * 0.22);
  const wh = Math.max(1, bodyH * 0.28);
  ctx.fillStyle = lit ? "rgba(255, 214, 120, 0.95)" : "rgba(28, 34, 46, 0.72)";
  ctx.fillRect(x - ww / 2, bodyTop + bodyH * 0.22, ww, wh);

  ctx.restore();
}

/**
 * Paint the street. `motion.life` is 0 when the reader asked for reduced
 * motion, and the frame is then a pure function of the scroll position.
 */
export function drawStreet(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  model: FieldModel,
  frame: FilmFrame,
  motion: Motion = STILL,
): void {
  const layout = layoutStreet(model, frame, width, height);
  const featured = layout.byId.get(model.featured.id) ?? layout.marks[0];
  const focus = smoothstep(frame.focusY);
  const creep = cameraCreep(motion.time, frame.hold, motion.life);
  const zoom = (1 + (SHARE_ZOOM - 1) * focus) * creep.span;
  const restX = width / 2;
  const restY = height * 0.48;
  const lookX = restX + ((featured?.x ?? restX) - restX) * focus;
  const lookY = restY + ((featured?.y ?? restY) - restY) * focus;
  const pan = creep.pan * width * 0.35;

  const project = (wx: number, wy: number) => ({
    x: restX + (wx - lookX) * zoom + pan,
    y: restY + (wy - lookY) * zoom,
  });

  ctx.clearRect(0, 0, width, height);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#10151f");
  sky.addColorStop(0.55, "#1a2230");
  sky.addColorStop(1, "#121820");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const landA = project(layout.left - 80, layout.top - 10);
  const landB = project(layout.right + 80, layout.ground + 48);
  ctx.fillStyle = "#1b2836";
  ctx.fillRect(landA.x, landA.y, landB.x - landA.x, landB.y - landA.y);

  for (let row = 0; row < ROWS; row += 1) {
    const y = layout.ground - (row + 0.15) * layout.cellH;
    const a = project(layout.left, y);
    const b = project(layout.right, y);
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = Math.max(1, zoom * 0.35);
    ctx.setLineDash([6 * zoom, 8 * zoom]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  if (frame.line > 0.02) {
    const top = project(layout.curbX, layout.top);
    const bot = project(layout.curbX, layout.ground);
    ctx.save();
    ctx.globalAlpha = frame.line;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = Math.max(1, zoom * 0.45);
    ctx.setLineDash([2 * zoom, 5 * zoom]);
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bot.x, bot.y);
    ctx.stroke();
    ctx.setLineDash([]);
    if (focus < 0.45) {
      const mid = project(layout.curbX, (layout.top + layout.ground) / 2);
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.font = `${Math.max(11, 12 * zoom * 0.35)}px ui-monospace, monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("6% of income", mid.x + 8, mid.y);
    }
    ctx.restore();
  }

  const ordered = [...layout.marks].sort(
    (a, b) => b.row - a.row || Number(a.featured) - Number(b.featured),
  );

  for (const mark of ordered) {
    const dim = mark.inSleeve ? 1 : 1 - frame.sleeve * 0.9;
    const alpha = mark.presence * dim;
    if (alpha < 0.03) continue;
    const depth = 1 - mark.row / Math.max(1, ROWS - 1);
    const size = (0.72 + depth * 0.28) * (mark.featured ? 1.18 : 1);
    const w = layout.cellW * 0.72 * size * zoom;
    const h = Math.min(layout.cellH * 0.86, layout.cellW * 0.95) * size * zoom;
    const at = project(mark.x, mark.y);
    if (at.x < -w || at.x > width + w || at.y < -h || at.y > height + h) continue;
    const life = markLife(mark.id, motion.time, Math.max(w, 8) * 0.35, motion.life);
    const lit = mark.featured || mark.inSleeve || frame.sleeve < 0.35;
    const hx = at.x + life.dx;
    const hy = at.y + life.dy;
    drawHouse(
      ctx,
      hx,
      hy,
      w,
      h,
      mark.floating ? FLOAT_ROOF : FIXED_ROOF,
      mark.buffer,
      lit,
      Math.min(1, alpha * life.glow),
    );
    if (mark.featured && (frame.focusY > 0.25 || frame.sleeve > 0.45)) {
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = Math.max(1.25, zoom * 0.35);
      ctx.strokeRect(hx - w * 0.62, hy - h * 1.05, w * 1.24, h * 1.12);
    }
  }
}
