import React from "react";
import { Composition } from "remotion";
import { InsiderShort } from "./InsiderShort";
import { DEMO_SHORT } from "./data/demoShort";
import { ShortConfig } from "./types";

const getTotalFrames = (cfg: ShortConfig) =>
  cfg.scenes.reduce(
    (acc, s) => acc + Math.max(15, Math.round(s.durationSec * cfg.fps)),
    0,
  );

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={DEMO_SHORT.id}
      component={InsiderShort}
      durationInFrames={getTotalFrames(DEMO_SHORT)}
      fps={DEMO_SHORT.fps}
      width={DEMO_SHORT.width}
      height={DEMO_SHORT.height}
      defaultProps={{ config: DEMO_SHORT }}
    />
  );
};
