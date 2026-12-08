"use client";

import { useMemo } from "react";

const COLORS = ["#A8323B", "#C99A49", "#5D725B", "#D97A6C", "#E5B96B", "#7B90A8"];

/**
 * Pure CSS confetti burst overlay rendered briefly during celebrations.
 */
export default function ConfettiBurst({ active }) {
  const pieces = useMemo(() => {
    return Array.from({ length: 42 }, (_, idx) => {
      const left = ((idx * 23 + 7) % 96) + 2;
      const delay = ((idx * 7) % 18) * 0.04;
      const duration = 2.6 + ((idx * 11) % 14) * 0.12;
      const size = 7 + (idx % 5) * 2;
      const color = COLORS[idx % COLORS.length];
      const isCircle = idx % 3 === 0;
      return { id: idx, left, delay, duration, size, color, isCircle };
    });
  }, []);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="animate-confetti absolute top-0 block"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: p.isCircle ? `${p.size}px` : `${p.size * 0.55}px`,
            backgroundColor: p.color,
            borderRadius: p.isCircle ? "9999px" : "2px",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
