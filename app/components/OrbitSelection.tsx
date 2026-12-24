"use client";

import { useEffect, useState } from "react";
import coreSnapshot from "../data/core-snapshot.json";
import { formatCompactCount } from "../lib/model";
import {
  ATTESTERS_PER_EPOCH,
  CORE_SIZE,
  ORBIT_SIZE,
  seededRandom,
} from "../lib/pq-orbit";

const EPOCH_MS = 1_600;

// Lit dots are to scale: 35 core and 5 orbit dots each stand for as many
// attesters. The validators waiting outside are only hinted at.
const CORE_DOTS = 35;
const DRAWN_DOTS = 5;
const ATTESTERS_PER_DOT = Math.round(CORE_SIZE / CORE_DOTS);

const SIZE = 300;
const LIT_RADIUS = 5.6;
const WAITING_RADIUS = 2.6;

// One sunflower spiral holds every dot, with a gap between core and the rest.
function spiralDots(from: number, to: number) {
  return Array.from({ length: to - from }, (_, offset) => {
    const index = from + offset;
    const distance = 8.6 * Math.sqrt(index + 0.5);
    const angle = index * Math.PI * (3 - Math.sqrt(5));
    // Rounded, so the server and every browser render the same markup.
    return {
      x: (SIZE / 2 + distance * Math.cos(angle)).toFixed(2),
      y: (SIZE / 2 + distance * Math.sin(angle)).toFixed(2),
    };
  });
}

const CORE = spiralDots(0, CORE_DOTS);
const OUTSIDE = spiralDots(78, 272);

function drawOrbit(epoch: number) {
  const random = seededRandom(epoch * 7_919 + 1);
  const drawn = new Set<number>();
  while (drawn.size < DRAWN_DOTS) {
    drawn.add(Math.floor(random() * OUTSIDE.length));
  }
  return drawn;
}

export function OrbitSelection() {
  const [epoch, setEpoch] = useState(1);
  const [paused, setPaused] = useState(false);

  // As in the other animations, epochs advance only while the page is visible,
  // the reader has not paused, and reduced motion is off.
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | null = null;

    const stop = () => {
      if (timer === null) return;
      window.clearInterval(timer);
      timer = null;
    };
    const sync = () => {
      if (document.hidden || paused || reducedMotion.matches) {
        stop();
      } else if (timer === null) {
        timer = window.setInterval(() => setEpoch((current) => current + 1), EPOCH_MS);
      }
    };

    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);
    sync();
    return () => {
      stop();
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, [paused]);

  const drawn = drawOrbit(epoch);

  return (
    <figure className="orbit-selection">
      <div className="orbit-selection-head">
        <p>
          <span>Epoch {epoch}</span> Each large dot is about {ATTESTERS_PER_DOT} voting validators
        </p>
        <button
          aria-pressed={paused}
          className="motion-control-button"
          onClick={() => setPaused((current) => !current)}
          type="button"
        >
          {paused ? "Resume" : "Pause"}
        </button>
        {/* Shown instead when reduced motion is on, since nothing plays then. */}
        <button
          className="motion-control-button orbit-next-epoch"
          onClick={() => setEpoch((current) => current + 1)}
          type="button"
        >
          Next epoch
        </button>
      </div>

      <svg aria-hidden="true" className="orbit-dots" viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <g className="orbit-dots-core" key={epoch}>
          {CORE.map((dot) => (
            <circle cx={dot.x} cy={dot.y} key={`${dot.x} ${dot.y}`} r={LIT_RADIUS} />
          ))}
        </g>
        {OUTSIDE.map((dot, index) => (
          <circle
            className={drawn.has(index) ? "orbit-dot is-drawn" : "orbit-dot"}
            cx={dot.x}
            cy={dot.y}
            key={`${dot.x} ${dot.y}`}
            r={drawn.has(index) ? LIT_RADIUS : WAITING_RADIUS}
          />
        ))}
      </svg>

      <ul className="orbit-roles">
        <li className="is-core">
          <h3>
            Core <span>{CORE_SIZE.toLocaleString("en-US")} validators</span>
          </h3>
          <p>
            The largest by balance, replaced only slowly. They vote every epoch, and only their
            votes finalize.
          </p>
        </li>
        <li className="is-orbit">
          <h3>
            Orbit <span>{ORBIT_SIZE.toLocaleString("en-US")} validators</span>
          </h3>
          <p>
            Drawn at random from everyone else, again every epoch. Paid to vote, with no say in
            finality.
          </p>
        </li>
        <li>
          <h3>
            Waiting{" "}
            <span>
              {formatCompactCount(coreSnapshot.today.validators - ATTESTERS_PER_EPOCH)} validators
            </span>
          </h3>
          <p>Everyone not drawn this epoch. They still propose blocks.</p>
        </li>
      </ul>
    </figure>
  );
}
