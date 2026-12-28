"use client";

import { useId } from "react";

export type Hole = {
  top: number;
  left: number;
  width: number;
  height: number;
  radius: number;
};

type Point = { x: number; y: number };

export function measureTarget(
  phone: HTMLElement,
  target: HTMLElement,
  shape: "circle" | "round",
): Hole {
  const phoneBox = phone.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  const pad = shape === "circle" ? 6 : 4;

  let top = box.top - phoneBox.top - pad;
  let left = box.left - phoneBox.left - pad;
  let width = box.width + pad * 2;
  let height = box.height + pad * 2;

  if (shape === "circle") {
    const size = Math.max(width, height);
    left -= (size - width) / 2;
    top -= (size - height) / 2;
    width = size;
    height = size;
  }

  const clippedLeft = Math.max(0, left);
  const clippedTop = Math.max(0, top);
  const clippedRight = Math.min(phoneBox.width, left + width);
  const clippedBottom = Math.min(phoneBox.height, top + height);

  return {
    top: clippedTop,
    left: clippedLeft,
    width: Math.max(0, clippedRight - clippedLeft),
    height: Math.max(0, clippedBottom - clippedTop),
    radius: shape === "circle" ? 999 : 18,
  };
}

export function SpotlightScrim({
  hole,
  width,
  height,
}: {
  hole: Hole | null;
  width: number;
  height: number;
}) {
  const maskId = useId().replace(/:/g, "");

  return (
    <svg
      className="spot-scrim"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <defs>
        <mask id={maskId}>
          <rect width={width} height={height} fill="white" />
          {hole ? (
            <rect
              x={hole.left}
              y={hole.top}
              width={hole.width}
              height={hole.height}
              rx={hole.radius}
              ry={hole.radius}
              fill="black"
            />
          ) : null}
        </mask>
      </defs>
      <rect
        width={width}
        height={height}
        fill="rgba(0, 0, 0, 0.84)"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

function curve(from: Point, to: Point) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  // Mirror the bend when the tip points down so the curve ends toward the target.
  const cx = (from.x + to.x) / 2 + Math.abs(dy) * 0.28;
  const cy = (from.y + to.y) / 2 - Math.sign(dy) * dx * 0.18;
  return { cx, cy };
}

export function CoachArrow({
  from,
  to,
  width,
  height,
}: {
  from: Point;
  to: Point;
  width: number;
  height: number;
}) {
  const { cx, cy } = curve(from, to);
  const angle = Math.atan2(to.y - cy, to.x - cx);
  const head = 8;
  const left = {
    x: to.x - head * Math.cos(angle - 0.45),
    y: to.y - head * Math.sin(angle - 0.45),
  };
  const right = {
    x: to.x - head * Math.cos(angle + 0.45),
    y: to.y - head * Math.sin(angle + 0.45),
  };

  return (
    <svg
      className="coach-arrow"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <path
        d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
        fill="none"
        stroke="#f7f7f7"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d={`M ${left.x} ${left.y} L ${to.x} ${to.y} L ${right.x} ${right.y}`}
        fill="none"
        stroke="#f7f7f7"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
