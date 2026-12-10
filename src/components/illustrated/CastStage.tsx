"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/prefers-reduced-motion";
import { cameraFrame, clamp01, columnCenter, percentOf, type CastMember, type Pose } from "@/lib/illustrated/cast";

export type CastPlate = { value: string; unit: string };

type Props = {
  members: readonly CastMember[];
  poseAt: (member: CastMember, members: readonly CastMember[], progress: number) => Pose;
  draw: (member: CastMember) => ReactNode;
  plate: (members: readonly CastMember[], progress: number) => CastPlate | null;
  chapters: readonly { at: number; label: string }[];
  /** Pixel size of one drawing before `pose.scale`. */
  drawingWidth?: number;
  /**
   * Hold on one row, then pull back. `until` is the progress at which the
   * stage is the whole street again.
   */
  focus?: { id: string; scale: number; until: number };
  /**
   * Once `progress` passes `from`, each group gets a label at its column.
   * The percent is the share of `members`, the same number the cars parked into.
   */
  labels?: { from: number; field: string; groups: readonly string[] };
};

function useProgress(track: React.RefObject<HTMLDivElement | null>, reduced: boolean) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = track.current;
    let raf = 0;
    const update = () => {
      if (reduced || !el) {
        setProgress(reduced ? 1 : 0);
        return;
      }
      const total = el.offsetHeight - window.innerHeight;
      const scrolled = -el.getBoundingClientRect().top;
      setProgress(total <= 0 ? 0 : clamp01(scrolled / total));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [track, reduced]);
  return progress;
}

/**
 * Sticky stage for a cast. The drawings are the rows. Scroll only changes
 * the pose function's progress.
 */
export function CastStage({ members, poseAt, draw, plate, chapters, drawingWidth = 52, focus, labels }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const progress = useProgress(trackRef, reduced);
  const shown = plate(members, progress);
  const focusMember = focus ? members.find((member) => member.id === focus.id) : undefined;
  const frame =
    focus && focusMember
      ? cameraFrame(progress, poseAt(focusMember, members, progress), focus.scale, focus.until)
      : { scale: 1, x: 0, y: 0 };

  return (
    <div ref={trackRef} data-testid="cast-track" className={reduced ? "relative" : "relative h-[520vh]"}>
      <div
        data-testid="cast-stage"
        className={
          reduced
            ? "relative min-h-dvh overflow-hidden"
            : "sticky top-0 h-dvh overflow-hidden"
        }
        style={{ background: "#e4e1da" }}
      >
        <div
          className="absolute inset-0"
          data-testid="cast-camera"
          style={{
            transform: `translate(${frame.x * 100}%, ${frame.y * 100}%) scale(${frame.scale})`,
            transformOrigin: "0 0",
          }}
        >
          <svg className="absolute inset-0 h-full w-full" aria-hidden>
            {Array.from({ length: 6 }, (_, lane) => (
              <line
                key={lane}
                x1={`${((lane + 0.5) / 6) * 100}%`}
                x2={`${((lane + 0.5) / 6) * 100}%`}
                y1="0"
                y2="100%"
                stroke="#ffffff"
                strokeWidth="3"
                strokeDasharray="10 16"
                opacity="0.9"
              />
            ))}
          </svg>
          <div className="absolute inset-0">
            {members.map((member) => {
              const pose = poseAt(member, members, progress);
              return (
                <div
                  key={member.id}
                  data-cast-id={member.id}
                  className="absolute"
                  style={{
                    width: drawingWidth * pose.scale,
                    left: `${pose.x * 100}%`,
                    top: `${pose.y * 100}%`,
                    transform: `translate(-50%, -50%) rotate(${pose.rotate}deg)`,
                    opacity: pose.opacity,
                  }}
                >
                  {draw(member)}
                </div>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-4 pt-4" aria-hidden>
          <div className="relative h-7">
            <div className="absolute inset-x-0 top-[11px] h-[3px] rounded-full bg-[#1c1a17]/15" />
            <div
              className="absolute left-0 top-[11px] h-[3px] rounded-full bg-[#1c1a17]"
              style={{ width: `${progress * 100}%` }}
            />
            {chapters.map((chapter) => (
              <span
                key={chapter.label}
                className="absolute top-0 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#1c1a17]/70"
                style={{ left: `${chapter.at * 100}%` }}
              >
                {chapter.label}
              </span>
            ))}
          </div>
        </div>

        {labels && progress >= labels.from ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30">
            {labels.groups.map((group, index) => (
              <div
                key={group}
                data-testid="cast-label"
                className="absolute -translate-x-1/2 border-2 border-[#1c1a17] bg-white px-2 py-1 text-center text-[#1c1a17] shadow-[3px_3px_0_#1c1a17]"
                style={{ left: `${columnCenter(index, labels.groups.length) * 100}%` }}
              >
                <p className="font-display text-lg font-semibold leading-none">{percentOf(members, labels.field, group)}%</p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em]">{group}</p>
              </div>
            ))}
          </div>
        ) : null}

        {shown ? (
          <div className="pointer-events-none absolute left-1/2 top-16 z-30 w-[min(88vw,20rem)] -translate-x-1/2 -rotate-1">
            <div
              data-testid="cast-plate"
              className="border-2 border-[#1c1a17] bg-white px-4 py-2 text-center text-[#1c1a17] shadow-[4px_4px_0_#1c1a17]"
            >
              <p className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-none tracking-[-0.04em]">
                {shown.value}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#1c1a17]/60">{shown.unit}</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
