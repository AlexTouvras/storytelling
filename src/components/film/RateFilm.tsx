"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { FieldModel } from "@/lib/sim/book-field";
import { usePrefersReducedMotion } from "@/lib/prefers-reduced-motion";
import { frameAt, beatAt, RATE_BEAT_STARTS } from "@/components/film/frame";
import { beatLocal, cueIndex, subtitleCues } from "@/components/film/subtitles";
import { LoanField } from "@/components/film/LoanField";
import { Instrument } from "@/components/film/Instrument";
import { EvidenceBoard } from "@/components/film/EvidenceBoard";
import { eur, lerp, pct } from "@/components/film/format";
import { FilmSubtitleBar } from "@/components/film/FilmSubtitle";
import { rateCopyFor } from "@/components/film/rate-copy";
import { ReaderShell } from "@/components/reader/ReaderShell";
import { OrientationCard } from "@/components/reader/OrientationCard";
import { MethodLink } from "@/components/reader/MethodLink";
import { methodHref } from "@/lib/reader/kinds";
import type { StoryReader } from "@/stories/schemas/manifest";

type Props = {
  slug: string;
  reader: StoryReader;
  model: FieldModel;
};

const CHAPTERS = [
  { at: 8, label: "One" },
  { at: 48, label: "Book" },
  { at: 84, label: "Watch" },
] as const;

function ChapterRail({ progress }: { progress: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 px-5 pt-4 md:px-8" aria-hidden>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-[11px] h-[3px] rounded-full bg-white/20" />
        <div
          className="absolute left-0 top-[11px] h-[3px] rounded-full bg-white"
          style={{ width: `${progress * 100}%` }}
        />
        {CHAPTERS.map((stop) => (
          <span
            key={stop.label}
            className="absolute top-0 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/75"
            style={{ left: `${stop.at}%` }}
          >
            {stop.label}
          </span>
        ))}
        <span
          className="absolute top-[5px] -translate-x-1/2"
          style={{ left: `${progress * 100}%` }}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 drop-shadow" aria-hidden>
            <path d="M1.4 6.4 8 1.4l6.6 5H12.8V14H9.1V9.1H6.9V14H3.2V6.4Z" fill="#f4efe6" />
            <path d="M1.4 6.4 8 1.4l6.6 5H1.4Z" fill="#ba68ff" />
          </svg>
        </span>
      </div>
    </div>
  );
}

function NumberPlate({ value, unit }: { value: string; unit: string }) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-[4.25rem] z-30 w-[min(92vw,22rem)] -translate-x-1/2">
      <div
        data-testid="hero-figure"
        className="border-2 border-black bg-white px-4 py-2 text-center text-black shadow-[4px_4px_0_#0c1016]"
      >
        <p className="font-display text-[clamp(1.7rem,4vw,2.5rem)] font-semibold leading-none tracking-[-0.04em]">
          {value}
        </p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-black/55">{unit}</p>
      </div>
    </div>
  );
}

function clamp01(n: number) {
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

export function RateFilm({ slug, reader, model }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const reduced = usePrefersReducedMotion();
  const reducedRef = useRef(reduced);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      const total = el.offsetHeight - window.innerHeight;
      const scrolled = -el.getBoundingClientRect().top;
      const p = total <= 0 ? 0 : clamp01(scrolled / total);
      progressRef.current = p;
      setProgress(p);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const frame = frameAt(progress, model.featured, reduced);
  const beat = beatAt(progress);
  const featured = model.featured;
  const buffer =
    featured.incomeMonthly -
    featured.essentialsMonthly -
    lerp(featured.paymentBefore, featured.paymentAfter, frame.featuredShock);
  const sleeve = model.summary.actionableSlice.floatingThinBalanceShare;
  const thinBefore = model.summary.before.thinBalanceShare;
  const thinAfter = model.summary.after.thinBalanceShare;
  const rest = 1 - sleeve;
  const copy = rateCopyFor(beat, model);
  const cues = subtitleCues(copy.paragraphs);
  const cue = cueIndex(beatLocal(progress, RATE_BEAT_STARTS), cues.length);
  const titleCard = rateCopyFor(0, model);
  const figure = figureFor(beat, buffer, thinBefore, thinAfter, sleeve);
  const intro = clamp01(1 - progress / 0.09);
  const body = clamp01((progress - 0.1) / 0.045);
  useEffect(() => {
    const node = document.getElementById("film-status");
    if (!node) return;
    const spoken = rateCopyFor(beat, model);
    const lines = subtitleCues(spoken.paragraphs);
    const line = lines[cueIndex(beatLocal(progress, RATE_BEAT_STARTS), lines.length)] ?? "";
    node.textContent = `${spoken.title}. ${line}`;
  }, [beat, model, progress]);

  return (
    <ReaderShell slug={slug} reader={reader} beat={beat} className="bg-void text-white">
      <a
        href="#the-cut"
        className="focus-ring sr-only left-4 top-20 z-50 bg-void px-3 py-2 font-mono text-xs uppercase tracking-wider text-white focus:not-sr-only focus:fixed"
      >
        Skip to the decision
      </a>
      <p id="film-status" className="sr-only" aria-live="polite" />

      <div ref={trackRef} data-testid="rate-film" className="relative h-[1040vh]">
        <div
          data-testid="film-stage"
          data-beat={beat}
          className="sticky top-0 h-dvh overflow-hidden"
        >
          <LoanField
            model={model}
            progressRef={progressRef}
            reducedRef={reducedRef}
            frameAtProgress={frameAt}
            mode="street"
            className="absolute inset-0 h-full w-full"
          />

          <ChapterRail progress={progress} />

          <div
            className="pointer-events-none absolute inset-x-0 top-16 z-20 flex flex-col items-center px-6 text-center"
            style={{ opacity: intro }}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-white/80">
              {titleCard.kicker}
            </p>
            <h1
              data-testid="film-title"
              className="mt-3 max-w-[12ch] font-display text-[clamp(2.8rem,7vw,6.2rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-white"
            >
              {titleCard.title}
            </h1>
            <p className="mt-4 hidden max-w-md text-base leading-relaxed text-white/75 md:block md:text-lg">
              {titleCard.paragraphs[0]}
            </p>
          </div>

          {intro > 0.04 ? (
            <section
              data-testid="film-prologue"
              className="absolute inset-x-0 bottom-4 z-20 mx-auto max-w-xl px-4"
              style={{ opacity: intro }}
            >
              <div className="border-2 border-black bg-white px-4 py-3 text-black shadow-[4px_4px_0_#0c1016]">
                <p className="text-sm leading-relaxed md:text-base">
                  The buffer is what is left after essentials and the mortgage. This street is a
                  modelled book of 2,000 loans — where pressure concentrates, not a forecast and
                  not credit advice.
                </p>
              </div>
              <OrientationCard
                slug={slug}
                orientation={reader.orientation}
                compact
                className="mt-3 hidden md:block"
              />
              <Link
                href={methodHref(slug)}
                className="focus-ring mt-3 inline-block font-mono text-[11px] uppercase tracking-[0.14em] text-white md:hidden"
              >
                How this was made
              </Link>
            </section>
          ) : null}

          <div style={{ opacity: body }}>
            {body > 0.04 ? <NumberPlate value={figure.value} unit={figure.unit} /> : null}
            <FilmSubtitleBar
              kicker={copy.kicker}
              title={copy.title}
              paragraphs={copy.paragraphs}
              cue={cue}
              beat={beat}
              slug={slug}
              kind={copy.kind}
              extra={
                frame.cut > 0.04 ? (
                  <div className="mx-auto mt-3 w-full max-w-sm" style={{ opacity: frame.cut }} data-testid="cut-bar">
                    <div className="flex h-2 overflow-hidden">
                      <div className="h-full bg-white/25" style={{ width: pct(rest) }} />
                      <div className="h-full bg-neon-violet" style={{ width: pct(sleeve) }} />
                    </div>
                    <div className="mt-1 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                      <span>Outside {pct(rest)}</span>
                      <span className="text-neon-violet">Watch {pct(sleeve)}</span>
                    </div>
                  </div>
                ) : null
              }
            />
          </div>

          {beat >= 3 ? (
            <p
              className="pointer-events-none absolute right-5 top-16 z-20 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-white/80 md:block"
              style={{ opacity: body * (1 - frame.cut) }}
            >
              <span className="mr-2 inline-block h-2 w-3 bg-neon-cyan" />
              Fixed roof
              <span className="ml-4 mr-2 inline-block h-2 w-3 bg-neon-violet" />
              Floating roof
            </p>
          ) : null}
        </div>
      </div>

      <Instrument base={model} />
      <EvidenceBoard thinBefore={thinBefore} thinAfter={thinAfter} sleeve={sleeve} />

      <section id="the-cut" className="border-t border-white/10" data-testid="decision">
        <div className="mx-auto max-w-3xl px-5 py-24 md:py-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-neon-violet/90">
            The decision
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.4rem,5.5vw,4.6rem)] font-semibold leading-[0.96] tracking-[-0.035em] text-white">
            Size the watchlist from the sleeve, not the policy rate.
          </h2>
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-white/70">
            <p>
              In this modelled book the sleeve is{" "}
              <span className="text-white">{pct(sleeve)}</span> of unpaid
              principal: floating-rate balances with less than 6% of income
              left after essentials and the mortgage. The other{" "}
              {pct(1 - sleeve)} either cannot reprice, or still has more room
              than that line.
            </p>
            <p>
              Cutting on the overnight rate treats every loan as the same
              exposure. Cutting on “thin” alone includes fixed-rate names whose
              payment will not move because of this hike. The sleeve is the
              intersection: the coupon can still change, and the household is
              already close to the wall.
            </p>
          </div>
          <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
            What to watch inside that sleeve
          </p>
          <ol className="mt-4 space-y-5 text-white/80">
            <li className="flex gap-4">
              <span className="font-mono text-neon-cyan">01</span>
              <span>
                Reset dates. A floating loan that does not reprice for years is
                not the same problem as one that resets this quarter.
              </span>
            </li>
            <li className="flex gap-4">
              <span className="font-mono text-neon-cyan">02</span>
              <span>
                The buffer after the next payment change. The policy print is
                upstream. The residual is the quantity that got smaller.
              </span>
            </li>
            <li className="flex gap-4">
              <span className="font-mono text-neon-cyan">03</span>
              <span>
                Names that were already short of room.{" "}
                {pct(model.summary.concentration.newThinFromBottomTercileShare)}{" "}
                of the accounts that became thin were already in the weakest
                third of buffers before the shock. The hike mostly found
                households that had little slack.
              </span>
            </li>
          </ol>
          <p className="mt-10 text-sm text-white/40">
            Modelled example, seed 42, 2,000 loans. Not a real portfolio and not
            credit advice.
          </p>
        </div>
      </section>

      <MethodLink slug={slug} label="What this picture is: method, data and limits" />
    </ReaderShell>
  );
}

function figureFor(
  beat: number,
  buffer: number,
  thinBefore: number,
  thinAfter: number,
  sleeve: number,
) {
  if (beat <= 2) {
    return { value: eur(buffer), unit: "left this month" };
  }
  if (beat === 3) {
    return { value: "2,000", unit: "modelled mortgages" };
  }
  if (beat === 4) {
    return {
      value: `${pct(thinBefore)} → ${pct(thinAfter)}`,
      unit: "thin share of balances",
    };
  }
  return { value: pct(sleeve), unit: "of balances · floating and thin" };
}
