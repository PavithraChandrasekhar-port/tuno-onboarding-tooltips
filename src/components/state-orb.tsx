import { STATE_BY_ID, type StateId } from "@/lib/tuno";

type StateOrbProps = {
  stateId: StateId;
  onShowStates: () => void;
};

export function StateOrb({ stateId, onShowStates }: StateOrbProps) {
  const state = STATE_BY_ID[stateId];

  return (
    <button
      type="button"
      className="state-orb"
      data-tour="orb"
      onClick={onShowStates}
      aria-label={`${state.name}. Show states and their meanings.`}
      aria-haspopup="dialog"
    >
      <span className="state-orb-art" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/orb/particle-orb.png"
          alt=""
          width={588}
          height={1280}
          className="state-orb-image"
          style={{ filter: state.orbFilter }}
        />
      </span>
      <span className="state-orb-plate" aria-hidden="true" />
      <span className="state-orb-label" data-long-name={state.name.length > 8 || undefined}>
        <span data-tour="state">{state.name}</span>
      </span>
    </button>
  );
}
