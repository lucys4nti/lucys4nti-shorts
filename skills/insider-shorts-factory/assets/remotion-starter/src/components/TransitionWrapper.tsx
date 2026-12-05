import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionKind } from "../types";

interface TransitionWrapperProps {
  kind?: TransitionKind;
  durationInFrames: number;
  children: React.ReactNode;
}

/**
 * Fast InsiderForce scene transitions (whip-pan, pop-zoom, clean vertical slide)
 * with simulated motion blur during the first 6 frames.
 */
export const TransitionWrapper: React.FC<TransitionWrapperProps> = ({
  kind = "whip-up",
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 19, stiffness: 320, mass: 0.65 },
  });

  // Fast exit push in the final 5 frames so cuts feel energetic
  const exitFrames = 5;
  const exitProgress = interpolate(
    frame,
    [durationInFrames - exitFrames, durationInFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  let transform = "";
  let opacity = 1;

  if (kind === "whip-left") {
    const xIn = interpolate(enter, [0, 1], [320, 0]);
    const xOut = interpolate(exitProgress, [0, 1], [0, -240]);
    transform = `translateX(${xIn + xOut}px)`;
    opacity = interpolate(enter, [0, 0.35], [0, 1], {
      extrapolateRight: "clamp",
    });
  } else if (kind === "pop-zoom") {
    const sIn = interpolate(enter, [0, 1], [0.84, 1]);
    const sOut = interpolate(exitProgress, [0, 1], [1, 1.06]);
    transform = `scale(${sIn * sOut})`;
    opacity = interpolate(enter, [0, 0.35], [0, 1], {
      extrapolateRight: "clamp",
    });
  } else if (kind === "slide-clean") {
    const yIn = interpolate(enter, [0, 1], [90, 0]);
    transform = `translateY(${yIn}px)`;
    opacity = interpolate(enter, [0, 0.4], [0, 1], {
      extrapolateRight: "clamp",
    });
  } else {
    // whip-up (default)
    const yIn = interpolate(enter, [0, 1], [220, 0]);
    const yOut = interpolate(exitProgress, [0, 1], [0, -140]);
    transform = `translateY(${yIn + yOut}px)`;
    opacity = interpolate(enter, [0, 0.35], [0, 1], {
      extrapolateRight: "clamp",
    });
  }

  const entryBlur = interpolate(enter, [0, 0.7, 1], [8, 1, 0], {
    extrapolateRight: "clamp",
  });
  const exitBlur = interpolate(exitProgress, [0, 1], [0, 5]);
  const totalBlur = entryBlur + exitBlur;

  return (
    <AbsoluteFill
      style={{
        transform,
        opacity: opacity * (1 - exitProgress * 0.45),
        filter: totalBlur > 0.2 ? `blur(${totalBlur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
