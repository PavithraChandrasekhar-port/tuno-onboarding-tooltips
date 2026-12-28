"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Glyph } from "@/components/glyph";
import { CheckInQuestions } from "@/components/check-in-questions";
import { checkInIndex, OnboardingTour, stateGuideIndex } from "@/components/onboarding-tour";
import { StateOrb } from "@/components/state-orb";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  HOURS,
  LOADS,
  STATES,
  STATE_BY_ID,
  TOUR_STORAGE_KEY,
  type StateId,
  type TabId,
} from "@/lib/tuno";

type Feedback = "accurate" | "close" | "not-quite";

const STARTERS = [
  "What is happening in my system right now?",
  "What are my biggest triggers?",
  "What changed today?",
  "What helps me recover faster?",
  "What do you know about my patterns so far?",
];

function subscribeTour() {
  return () => {};
}

function readTourBoot() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("tips") === "1") return "show";
  return window.localStorage.getItem(TOUR_STORAGE_KEY) ? "hide" : "show";
}

export function TunoApp() {
  const [tab, setTab] = useState<TabId>("home");
  const [view, setView] = useState<"overview" | "deeper">("overview");
  const [hourId, setHourId] = useState("now");
  const [previewId, setPreviewId] = useState<StateId>();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const tourBoot = useSyncExternalStore(subscribeTour, readTourBoot, () => "hide");
  const [tourMode, setTourMode] = useState<"auto" | "open" | "details" | "closed">("auto");
  const [stepIndex, setTourStep] = useState(0);
  const showingDetails = tourMode === "details";
  const tourStep = showingDetails ? stateGuideIndex : stepIndex;
  const tourOpen = showingDetails || tourMode === "open" || (tourMode === "auto" && tourBoot === "show");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<{ role: "you" | "tuno"; text: string }[]>(
    [],
  );

  const hour = HOURS.find((slot) => slot.id === hourId) ?? HOURS[2];
  const state = STATE_BY_ID[hour.id === "now" && previewId ? previewId : hour.stateId];

  const closeTour = () => {
    if (!showingDetails) window.localStorage.setItem(TOUR_STORAGE_KEY, "done");
    setTourMode("closed");
    setView("overview");
    setTab("home");
  };

  const openTourAt = (index: number) => {
    setTab("home");
    setView("overview");
    setHourId("now");
    setTourStep(index);
    setTourMode("open");
  };

  const startTour = () => openTourAt(0);

  const previewState = (id: StateId) => {
    setPreviewId(id);
    setFeedback(null);
    openTourAt(stateGuideIndex);
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((current) => [
      ...current,
      { role: "you", text: trimmed },
      {
        role: "tuno",
        text: replyFor(trimmed, state.name),
      },
    ]);
    setDraft("");
  };

  const selectedNav = useMemo(
    () =>
      [
        {
          id: "home" as const,
          label: "Home",
          idle: "/icons/home.svg",
          active: "/icons/home-selected.svg",
        },
        {
          id: "trends" as const,
          label: "Trends",
          idle: "/icons/trends.svg",
          active: "/icons/trends.svg",
        },
        {
          id: "profile" as const,
          label: "Profile",
          idle: "/icons/profile.svg",
          active: "/icons/profile.svg",
        },
        {
          id: "tuno" as const,
          label: "Tuno",
          idle: "/icons/tuno.svg",
          active: "/icons/tuno-selected.svg",
        },
      ] as const,
    [],
  );

  return (
    <div className="stage">
      <div className="preview-controls">
        <div className="state-preview" role="group" aria-label="Preview state">
          <p aria-hidden="true">Preview state</p>
          {STATES.map(({ id, name, accent }) => (
            <Button
              key={id}
              variant="ghost"
              className="state-choice"
              aria-pressed={id === state.id}
              onClick={() => previewState(id)}
            >
              <span aria-hidden="true" style={{ backgroundColor: accent }} />
              {name}
              {id === state.id && <Check aria-hidden="true" />}
            </Button>
          ))}
        </div>
        <Button variant="ghost" className="preview-replay" onClick={startTour} aria-label="Replay tour" title="Replay tour">
          <RotateCcw aria-hidden="true" />
          <span>Replay tour</span>
        </Button>
      </div>
      <div className="phone">
        <StatusBar time="2:17" />

        {tab === "home" ? (
          <main className="home-screen" style={tourOpen ? { overflowY: "hidden" } : undefined}>
            <section className="today-block" inert={tourOpen}>
              <p className="today-label">TODAY</p>
              <div className="view-switch" role="tablist" aria-label="Home view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "overview"}
                  className={view === "overview" ? "view-pill is-selected" : "view-pill"}
                  onClick={() => setView("overview")}
                >
                  Overview
                </button>
                <button
                  type="button"
                  role="tab"
                  data-tour="deeper"
                  aria-selected={view === "deeper"}
                  className={view === "deeper" ? "view-pill is-selected" : "view-pill"}
                  onClick={() => setView("deeper")}
                >
                  Dive deeper
                </button>
              </div>
            </section>

            {view === "overview" ? (
              <>
                <section className="timeline" data-tour="timeline" aria-label="Hourly state" inert={tourOpen}>
                  {HOURS.map((slot) => {
                    const current = slot.id === hourId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        className={current ? "hour is-current" : "hour"}
                        aria-pressed={current}
                        onClick={() => setHourId(slot.id)}
                      >
                        <span className="hour-notch" />
                        <span>{slot.label}</span>
                      </button>
                    );
                  })}
                </section>

                <section className="orb-block" inert={tourOpen && tourStep !== 0}>
                  <StateOrb
                    stateId={state.id}
                    onShowStates={() => setTourMode("details")}
                  />
                </section>

                <section className="guidance-block" inert={tourOpen}>
                  <p className="guidance">
                    {hour.id === "now" ? state.guidance : `${state.name}. ${state.guidance}`}
                  </p>
                  <p className="wearable-notice">
                    <Glyph src="/icons/info.svg" width={14} height={14} />
                    <span>
                      No heart-rate readings from your wearable are available. Check that your
                      wearable is connected and syncing.
                    </span>
                  </p>
                </section>

                <Dialog onOpenChange={setCheckingIn}>
                  <section
                    className="feedback"
                    aria-label="Was this read accurate?"
                    inert={tourOpen && tourStep !== checkInIndex}
                  >
                    <div className="feedback-options" data-tour="feedback">
                      <FeedbackButton
                        label="Accurate"
                        icon="/icons/thumbs-up.svg"
                        selected={feedback === "accurate"}
                        onClick={() => setFeedback("accurate")}
                      />
                      <FeedbackButton
                        label="Close enough"
                        icon="/icons/wave.svg"
                        selected={feedback === "close"}
                        onClick={() => setFeedback("close")}
                      />
                      <FeedbackButton
                        label="Not quite"
                        icon="/icons/thumbs-down.svg"
                        selected={feedback === "not-quite"}
                        onClick={() => setFeedback("not-quite")}
                      />
                    </div>
                  </section>
                  <CheckInQuestions />
                </Dialog>
              </>
            ) : (
              <DiveDeeper stateName={state.name} />
            )}
          </main>
        ) : null}

        {tab === "trends" ? <TrendsScreen /> : null}
        {tab === "profile" ? (
          <ProfileScreen onReplay={startTour} wearableMissing />
        ) : null}
        {tab === "tuno" ? (
          <TunoChat
            messages={messages}
            draft={draft}
            onDraft={setDraft}
            onSend={sendMessage}
          />
        ) : null}

        <nav className="bottom-nav" aria-label="Main" inert={tourOpen}>
          <div className="bottom-nav-bar">
            {selectedNav.map((item) => {
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={selected ? "nav-item is-selected" : "nav-item"}
                  aria-current={selected ? "page" : undefined}
                  onClick={() => setTab(item.id)}
                >
                  <span className="nav-icon">
                    <Glyph
                      src={selected ? item.active : item.idle}
                      width={24}
                      height={24}
                      className={
                        selected && (item.id === "trends" || item.id === "profile")
                          ? "nav-glyph-selected"
                          : undefined
                      }
                    />
                    {item.id === "profile" ? <span className="nav-badge" /> : null}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {tourOpen && !checkingIn && (
          <OnboardingTour
            currentState={state}
            stepIndex={tourStep}
            onStep={showingDetails ? undefined : setTourStep}
            onClose={closeTour}
          />
        )}
      </div>
    </div>
  );
}

function StatusBar({ time }: { time: string }) {
  return (
    <header className="status-bar" aria-hidden="true">
      <div className="status-left">
        <span>{time}</span>
        <Glyph src="/icons/location.svg" width={14} height={14} />
      </div>
      <div className="dynamic-island">
        <Glyph src="/icons/lens.svg" width={12} height={12} className="island-lens" />
      </div>
      <div className="status-right">
        <span className="status-signal">
          <Glyph src="/icons/signal.svg" width={18.5} height={12.5} />
        </span>
        <Glyph src="/icons/data.svg" width={18} height={14} />
        <span className="battery">
          <Glyph src="/icons/battery.svg" width={27} height={14} />
          <Glyph src="/icons/battery-fill.svg" width={9.87925} height={14} className="battery-fill" />
          <span>32</span>
        </span>
      </div>
    </header>
  );
}

function FeedbackButton({
  label,
  icon,
  selected,
  onClick,
}: {
  label: string;
  icon: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <DialogTrigger
      type="button"
      className={selected ? "feedback-option is-selected" : "feedback-option"}
      aria-pressed={selected}
      onClick={onClick}
    >
      <Glyph src={icon} width={22} height={22} />
      <span>{label}</span>
    </DialogTrigger>
  );
}

function DiveDeeper({ stateName }: { stateName: string }) {
  return (
    <section className="deeper">
      <p className="sample-note">Sample breakdown for the {stateName} read. Not live wearable data.</p>
      <ul className="load-list">
        {LOADS.map((load) => (
          <li key={load.id}>
            <div className="load-copy">
              <span>{load.name}</span>
              <span className="load-level">{load.level}</span>
            </div>
            <div className="load-track" aria-hidden="true">
              <span style={{ width: `${load.fill * 100}%`, background: load.accent }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TrendsScreen() {
  return (
    <main className="side-screen">
      <h1>Trends</h1>
      <p className="sample-note">Sample pattern from recent check-ins. Not your live history.</p>
      <ul className="trend-list">
        <li>
          <strong>Late afternoon</strong>
          <span>Building shows up most often after 3pm in this sample week.</span>
        </li>
        <li>
          <strong>Shorter nights</strong>
          <span>The next morning tends to read more Strained when sleep was short.</span>
        </li>
        <li>
          <strong>Quiet after social days</strong>
          <span>Recovery often follows a busy social day, usually the next morning.</span>
        </li>
      </ul>
    </main>
  );
}

function ProfileScreen({
  onReplay,
  wearableMissing,
}: {
  onReplay: () => void;
  wearableMissing: boolean;
}) {
  return (
    <main className="side-screen">
      <h1>Profile</h1>
      <p className="sample-note">
        {wearableMissing
          ? "No wearable is syncing in this preview."
          : "Wearable connected."}
      </p>
      <button type="button" className="profile-action" onClick={onReplay}>
        Show home tips again
      </button>
    </main>
  );
}

function TunoChat({
  messages,
  draft,
  onDraft,
  onSend,
}: {
  messages: { role: "you" | "tuno"; text: string }[];
  draft: string;
  onDraft: (value: string) => void;
  onSend: (text: string) => void;
}) {
  return (
    <main className="chat-screen">
      <div className="chat-header">
        <p>TUNO</p>
        <span className="chat-more" aria-hidden="true">
          <Glyph src="/icons/dots.svg" width={20} height={20} />
        </span>
      </div>
      <div className="chat-body">
        {messages.length === 0 ? (
          <div className="starters">
            {STARTERS.map((starter) => (
              <button key={starter} type="button" onClick={() => onSend(starter)}>
                {starter}
              </button>
            ))}
          </div>
        ) : (
          <div className="thread">
            {messages.map((message, index) => (
              <p key={`${message.role}-${index}`} className={message.role}>
                {message.text}
              </p>
            ))}
          </div>
        )}
      </div>
      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          onSend(draft);
        }}
      >
        <input
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          placeholder="Ask about patterns, triggers, or recovery..."
          aria-label="Ask Tuno"
        />
        <button type="submit" aria-label="Send">
          <Glyph src="/icons/send.svg" width={20} height={20} />
        </button>
      </form>
    </main>
  );
}

function replyFor(question: string, stateName: string) {
  const lower = question.toLowerCase();
  if (lower.includes("right now")) {
    return `This preview read is ${stateName}. It is a sample, not a live wearable read. ${STATE_BY_ID[stateFromName(stateName)].guidance}`;
  }
  if (lower.includes("trigger")) {
    return "In this sample, busy sensory input and short sleep show up most often before a harder read. Your own triggers appear after a few weeks of check-ins.";
  }
  if (lower.includes("changed")) {
    return "Today's sample moved from Steady earlier toward Building now. Open the hour strip on Home to see that shift.";
  }
  if (lower.includes("recover")) {
    return "In this sample, a quieter next hour and less sensory input are what usually follow a Building or Strained read.";
  }
  return "This preview only knows the sample read on Home. After real check-ins, Tuno can talk about your own patterns. It does not diagnose.";
}

function stateFromName(name: string): StateId {
  const match = Object.values(STATE_BY_ID).find((state) => state.name === name);
  return match?.id ?? "building";
}
