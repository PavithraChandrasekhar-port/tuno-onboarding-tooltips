"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CoachArrow,
  measureTarget,
  SpotlightScrim,
  type Hole,
} from "@/components/spotlight";
import { STATES, type NervousState } from "@/lib/tuno";

const steps = [
  {
    id: "orb",
    title: "Understand your current reading.",
    body: "Your orb reflects your current nervous system state and energy level. Each state shows how your body is responding, helping you pace yourself accordingly.",
  },
  { id: "state" },
  {
    id: "feedback",
    title: "Check in with yourself",
    body: "Choose how accurate your reading feels, then answer a few quick questions to help you feel grounded.",
  },
  {
    id: "deeper",
    title: "Understand what's shaping your state",
    body: "Dive deeper to explore the different loads influencing your reading.",
  },
  {
    id: "timeline",
    title: "Get a glimpse ahead",
    body: "See how your state shifts throughout the day and plan your activities around it.",
  },
] as const;

export const stateGuideIndex = steps.findIndex((step) => step.id === "state");
export const checkInIndex = steps.findIndex((step) => step.id === "feedback");

type OnboardingTourProps = {
  currentState: NervousState;
  stepIndex: number;
  onStep?: (index: number) => void;
  onClose: () => void;
};

export function OnboardingTour({
  currentState,
  stepIndex,
  onStep,
  onClose,
}: OnboardingTourProps) {
  const step = steps[stepIndex];
  const standalone = !onStep;
  const last = stepIndex === steps.length - 1;
  const titleId = useId();
  const otherStatesId = useId();
  const tourRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const currentRowRef = useRef<HTMLDivElement>(null);
  const [hole, setHole] = useState<Hole | null>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [copyStyle, setCopyStyle] = useState<React.CSSProperties>({});
  const inset = 28;
  const below = copyStyle.top != null;
  const centerX = hole ? hole.left + hole.width / 2 : 0;
  const edgeY = hole ? hole.top + (below ? hole.height : 0) : 0;

  useLayoutEffect(() => {
    const measure = () => {
      const phone = tourRef.current?.closest<HTMLElement>(".phone");
      if (!phone) return;

      const phoneBox = phone.getBoundingClientRect();
      const contentTop = closeRef.current?.getBoundingClientRect().bottom ?? phoneBox.top;
      const contentBottom = actionsRef.current?.getBoundingClientRect().top ?? phoneBox.bottom;
      setFrame({ width: phoneBox.width, height: phoneBox.height });

      const selector = `[data-tour="${step.id}"]`;
      const target = phone.querySelector<HTMLElement>(selector);
      if (!target) return;
      if (step.id === "orb" || step.id === "state") {
        phone.querySelector(".home-screen")?.scrollTo(0, 0);
      } else {
        target.scrollIntoView({ block: "nearest", inline: "nearest" });
      }

      const shape = step.id === "orb" ? "circle" : "round";
      const nextHole = measureTarget(phone, target, shape);
      setHole(nextHole);

      // State copy sits a little lower so the arrow has room under the highlight.
      const gap = step.id === "state" ? 44 : 32;
      const holeBottom = nextHole.top + nextHole.height;
      const spaceBelow = contentBottom - phoneBox.top - holeBottom;
      const spaceAbove = nextHole.top - (contentTop - phoneBox.top);
      // Keep centered highlights above their copy when the footer leaves room.
      const placeBelow = spaceBelow >= spaceAbove ||
        (holeBottom + nextHole.top <= phoneBox.height && spaceBelow >= gap + 160);
      const available = Math.max(0, (placeBelow ? spaceBelow : spaceAbove) - gap - 12);
      setCopyStyle({
        left: inset,
        right: inset,
        ...(placeBelow ? { top: holeBottom + gap } : { bottom: phoneBox.height - nextHole.top + gap }),
        maxHeight: available,
        // State step: fill down to the screen (or the fixed tour footer) so the list can use the rest.
        ...(step.id === "state" && placeBelow ? { height: available } : {}),
      });
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [step, currentState, standalone]);

  useLayoutEffect(() => {
    const row = currentRowRef.current;
    const list = row?.parentElement;
    if (!row || !list) return;
    if (list.scrollHeight <= list.clientHeight) {
      list.closest(".coach-message")?.scrollTo(0, 0);
      return;
    }
    // Only scroll the list, not the phone or the tour controls.
    const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    list.scrollTop += offset - (list.clientHeight - row.offsetHeight) / 2;
  }, [currentState, copyStyle]);

  useEffect(() => {
    (closeRef.current ?? tourRef.current)?.focus({ preventScroll: true });
  }, [step, standalone]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (!onStep) return;
      if (event.key === "ArrowRight" || (event.key === "Enter" && event.target === tourRef.current)) {
        if (last) onClose();
        else onStep(stepIndex + 1);
      }
      if (event.key === "ArrowLeft" && stepIndex > 0) onStep(stepIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last, onClose, onStep, stepIndex]);

  return (
    <div
      ref={tourRef}
      className="tour-layer"
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      {step.id !== "orb" && step.id !== "feedback" && <div className="tour-blocker" />}
      <SpotlightScrim hole={hole} width={frame.width} height={frame.height} />
      {standalone && (
        <Button
          ref={closeRef}
          variant="ghost"
          size="icon"
          className="state-guide-close"
          aria-label="Close state guide"
          onClick={onClose}
        >
          <X className="size-5" aria-hidden="true" />
        </Button>
      )}
      {hole && (
        <CoachArrow
          from={{ x: Math.max(inset, centerX - 112), y: edgeY + (below ? 26 : -26) }}
          to={{ x: centerX, y: edgeY + (below ? 4 : -4) }}
          width={frame.width}
          height={frame.height}
        />
      )}
      <div
        className="coach-copy"
        data-scroll-guide={step.id === "state" || undefined}
        style={copyStyle}
      >
        {!standalone && (
          <p className="coach-kicker">
            {stepIndex + 1} of {steps.length}
          </p>
        )}
        <div className="coach-message" key={step.id}>
          <div aria-live="polite" aria-atomic="true">
            <h2 id={titleId}>
              {step.id === "state" ? `Your state: ${currentState.name}` : step.title}
            </h2>
            <p className="coach-body">
              {step.id === "state" ? currentState.meaning : step.body}
            </p>
          </div>
          {step.id === "state" && (
            <>
              <h3 className="other-states-heading" id={otherStatesId}>
                All states
              </h3>
              <dl
                className="other-states"
                aria-labelledby={otherStatesId}
                tabIndex={0}
              >
                {STATES.map((state) => (
                  <div key={state.id} ref={state.id === currentState.id ? currentRowRef : null}>
                    <dt aria-current={state.id === currentState.id || undefined}>
                      <span aria-hidden="true" style={{ backgroundColor: state.accent }} />
                      {state.name}
                    </dt>
                    <dd>
                      {state.summary}
                      {state.id === currentState.id && <Check size={15} aria-hidden="true" />}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>
      {onStep && (
        <div className="coach-actions" ref={actionsRef}>
          <button type="button" className="coach-text" onClick={onClose}>
            Skip
          </button>
          <div className="coach-nav">
            {stepIndex > 0 && (
              <button
                type="button"
                className="coach-text"
                onClick={() => onStep(stepIndex - 1)}
              >
                Back
              </button>
            )}
            <button
              type="button"
              className="coach-go"
              onClick={() => (last ? onClose() : onStep(stepIndex + 1))}
            >
              {last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
