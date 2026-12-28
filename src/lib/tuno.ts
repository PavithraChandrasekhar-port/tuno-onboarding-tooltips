export type StateId =
  | "steady"
  | "building"
  | "strained"
  | "depleted"
  | "recovery"
  | "withdrawn";

export type NervousState = {
  id: StateId;
  name: string;
  meaning: string;
  summary: string;
  accent: string;
  guidance: string;
  orbFilter: string;
};

export const STATES: NervousState[] = [
  {
    id: "steady",
    name: "Steady",
    meaning: "You feel grounded and at ease with what’s happening around you.",
    summary: "Grounded and calm",
    accent: "#6ea1da",
    guidance: "This is a good window to keep going at your own pace.",
    orbFilter: "hue-rotate(168deg) saturate(0.72) brightness(1.08)",
  },
  {
    id: "building",
    name: "Building",
    meaning: "You feel present and involved in what you’re doing.",
    summary: "Engaged and present",
    accent: "#c49b70",
    guidance: "Slowing down may feel supportive.",
    orbFilter: "none",
  },
  {
    id: "strained",
    name: "Strained",
    meaning: "You feel stretched thin by what’s happening around you.",
    summary: "Stretched thin",
    accent: "#aa96db",
    guidance: "A shorter task, or a quieter room, may help.",
    orbFilter: "hue-rotate(228deg) saturate(0.7) brightness(1.05)",
  },
  {
    id: "depleted",
    name: "Depleted",
    meaning: "You’re low on energy, so even small tasks can feel like a lot.",
    summary: "Little energy to spare",
    accent: "#c4b49a",
    guidance: "Rest, food, or a pause may matter more than pushing through.",
    orbFilter: "hue-rotate(18deg) saturate(0.28) brightness(1.18)",
  },
  {
    id: "recovery",
    name: "Recovering",
    meaning: "You’re gradually finding your balance again.",
    summary: "Regaining balance",
    accent: "#83b69a",
    guidance: "Keep the next hour gentle while things settle.",
    orbFilter: "hue-rotate(200deg) saturate(0.45) brightness(0.82)",
  },
  {
    id: "withdrawn",
    name: "Withdrawn",
    meaning: "You’re getting things done but feel disconnected from what you’re doing.",
    summary: "Going through the motions",
    accent: "#d4a0a8",
    guidance: "Less input, and a familiar quiet, may feel safer.",
    orbFilter: "hue-rotate(310deg) saturate(0.42) brightness(1.12)",
  },
];

export const STATE_BY_ID = Object.fromEntries(
  STATES.map((state) => [state.id, state]),
) as Record<StateId, NervousState>;

export type HourSlot = {
  id: string;
  label: string;
  stateId: StateId;
};

export const HOURS: HourSlot[] = [
  {
    id: "-2h",
    label: "-2h",
    stateId: "steady",
  },
  {
    id: "-1h",
    label: "-1h",
    stateId: "steady",
  },
  {
    id: "now",
    label: "NOW",
    stateId: "building",
  },
  {
    id: "+1h",
    label: "+1h",
    stateId: "building",
  },
  {
    id: "+2h",
    label: "+2h",
    stateId: "strained",
  },
];

export type LoadId =
  | "physiological"
  | "metabolic"
  | "sensory"
  | "social"
  | "cognitive"
  | "autonomic";

export type Load = {
  id: LoadId;
  name: string;
  level: "Low" | "Moderate" | "High";
  fill: number;
  accent: string;
};

export const LOADS: Load[] = [
  {
    id: "physiological",
    name: "Physiological",
    level: "Moderate",
    fill: 0.58,
    accent: "#6ea1da",
  },
  {
    id: "metabolic",
    name: "Metabolic",
    level: "Low",
    fill: 0.32,
    accent: "#c49b70",
  },
  {
    id: "sensory",
    name: "Sensory",
    level: "High",
    fill: 0.78,
    accent: "#8b7bb8",
  },
  {
    id: "social",
    name: "Social",
    level: "Moderate",
    fill: 0.5,
    accent: "#7d9a72",
  },
  {
    id: "cognitive",
    name: "Cognitive",
    level: "Moderate",
    fill: 0.62,
    accent: "#c4b49a",
  },
  {
    id: "autonomic",
    name: "Autonomic",
    level: "Moderate",
    fill: 0.66,
    accent: "#d4a0a8",
  },
];

export const TOUR_STORAGE_KEY = "tuno-home-tour-v2";

export type TabId = "home" | "trends" | "profile" | "tuno";
