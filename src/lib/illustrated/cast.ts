/**
 * An illustrated cast: one drawing per data row.
 *
 * A story does not draw a chart and mention the numbers. It instances a
 * drawing for every row, then moves those same instances. Scroll is a number
 * from 0 to 1. A layout is a pure function of a row and that number, so the
 * picture cannot invent a position the table does not support.
 */

export type CastFields = Record<string, string | number>;

export type CastMember = {
  id: string;
  drawing: string;
  fields: CastFields;
};

export type Pose = {
  /** 0–1 across the stage. */
  x: number;
  /** 0–1 down the stage. */
  y: number;
  scale: number;
  /** Degrees. */
  rotate: number;
  opacity: number;
};

export function clamp01(n: number): number {
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

export function lerpPose(from: Pose, to: Pose, t: number): Pose {
  const x = clamp01(t);
  return {
    x: lerp(from.x, to.x, x),
    y: lerp(from.y, to.y, x),
    scale: lerp(from.scale, to.scale, x),
    rotate: lerp(from.rotate, to.rotate, x),
    opacity: lerp(from.opacity, to.opacity, x),
  };
}

/** Stable 0–1 from an id. The same row always takes the same road lane. */
export function hash01(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export type Slot = { key: string; index: number; count: number };

/** Order of `members` inside each key, so a layout can pack a group without sorting twice. */
export function slotsBy(members: readonly CastMember[], keyOf: (member: CastMember) => string): Map<string, Slot> {
  const groups = new Map<string, CastMember[]>();
  for (const member of members) {
    const key = keyOf(member);
    const list = groups.get(key);
    if (list) list.push(member);
    else groups.set(key, [member]);
  }
  const out = new Map<string, Slot>();
  for (const [key, list] of groups) {
    list.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    list.forEach((member, index) => {
      out.set(member.id, { key, index, count: list.length });
    });
  }
  return out;
}

/**
 * Road → grouped lanes.
 *
 * `progress` 0 keeps every drawing on the road lane it was given. `progress` 1
 * parks it in the column of `groups` its field names. In between, that drawing
 * drives from one to the other. Nothing else is added.
 */
export function regroupPose(
  member: CastMember,
  members: readonly CastMember[],
  progress: number,
  options: {
    field: string;
    groups: readonly string[];
    /** Share of the scroll spent leaving the road and arriving in the lanes. */
    from?: number;
    to?: number;
    roadLanes?: number;
  },
): Pose {
  const roadLanes = options.roadLanes ?? 6;
  const from = options.from ?? 0.22;
  const to = options.to ?? 0.62;
  const t = smoothstep((progress - from) / Math.max(0.001, to - from));

  const order = new Map(members.map((row, index) => [row.id, index]));
  const roadSlots = slotsBy(members, (row) => String((order.get(row.id) ?? 0) % roadLanes));
  const groupSlots = slotsBy(members, (row) => String(row.fields[options.field] ?? ""));
  const roadSlot = roadSlots.get(member.id);
  const groupSlot = groupSlots.get(member.id);
  const lane = (order.get(member.id) ?? 0) % roadLanes;
  const groupName = String(member.fields[options.field] ?? "");
  const groupIndex = Math.max(0, options.groups.indexOf(groupName));
  const groupCount = options.groups.length;

  const roadX = (lane + 0.5) / roadLanes;
  const roadY = roadSlot ? 0.08 + ((roadSlot.index + 0.5) / Math.max(roadSlot.count, 1)) * 0.84 : 0.5;
  const groupX = columnCenter(groupIndex, groupCount);
  const groupY = groupSlot ? 0.1 + ((groupSlot.index + 0.5) / Math.max(groupSlot.count, 1)) * 0.8 : 0.5;

  return {
    x: lerp(roadX, groupX, t),
    y: lerp(roadY, groupY, t),
    scale: lerp(0.92, 1, t),
    rotate: lerp((hash01(member.id) - 0.5) * 8, 0, t),
    opacity: 1,
  };
}

export function shareOf(members: readonly CastMember[], field: string, value: string): number {
  if (members.length === 0) return 0;
  const n = members.filter((member) => String(member.fields[field]) === value).length;
  return n / members.length;
}

/** Whole percent. 18 of 36 is 50. 5 of 36 is 14. The lane label and the plate share this. */
export function percentOf(members: readonly CastMember[], field: string, value: string): number {
  return Math.round(shareOf(members, field, value) * 100);
}

/** Horizontal center of a packed column. The pose and the lane label both use it. */
export function columnCenter(index: number, count: number): number {
  return (index + 0.5) / Math.max(count, 1);
}

export type CameraFrame = {
  /** 1 is the whole stage. Larger values hold on one drawing. */
  scale: number;
  /** Translation of the stage origin, in stage widths and heights. */
  x: number;
  y: number;
};

/**
 * Hold on one drawing, then pull back to the whole stage.
 *
 * `progress` 0 centers `focus` at scale `close`. By `until`, the transform is
 * identity, so the later motion of the cast is not fighting the camera.
 */
export function cameraFrame(progress: number, focus: Pose, close: number, until: number): CameraFrame {
  const open = smoothstep(progress / Math.max(until, 0.001));
  const scale = lerp(close, 1, open);
  return {
    scale,
    x: lerp(0.5 - focus.x * close, 0, open),
    y: lerp(0.46 - focus.y * close, 0, open),
  };
}
