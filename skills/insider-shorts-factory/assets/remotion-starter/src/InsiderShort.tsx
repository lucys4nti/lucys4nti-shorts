import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { ShortConfig } from "./types";
import { GridBackground } from "./components/GridBackground";
import { SceneRenderer } from "./scenes/SceneRenderer";

export type InsiderShortProps = {
  config: ShortConfig;
} & Record<string, unknown>;

export const InsiderShort: React.FC<InsiderShortProps> = ({ config }) => {
  let cursorFrame = 0;

  return (
    <AbsoluteFill>
      {/* Persistent architectural studio background + bottom watermark */}
      <GridBackground theme={config.theme} />

      {/* Optional Voiceover Audio placed in public/ */}
      {config.audioSrc ? (
        <Audio
          src={
            config.audioSrc.startsWith("http")
              ? config.audioSrc
              : staticFile(config.audioSrc)
          }
        />
      ) : null}

      {/* Fast-paced scenes */}
      {config.scenes.map((scene) => {
        const durationInFrames = Math.max(
          15,
          Math.round(scene.durationSec * config.fps),
        );
        const from = cursorFrame;
        cursorFrame += durationInFrames;

        return (
          <Sequence
            key={scene.id}
            from={from}
            durationInFrames={durationInFrames}
          >
            {scene.audioSrc ? (
              <Audio
                src={
                  scene.audioSrc.startsWith("http")
                    ? scene.audioSrc
                    : staticFile(scene.audioSrc)
                }
                volume={1}
              />
            ) : null}
            {scene.sfxSrc ? (
              <Audio
                src={
                  scene.sfxSrc.startsWith("http")
                    ? scene.sfxSrc
                    : staticFile(scene.sfxSrc)
                }
                volume={scene.sfxVolume ?? 0.55}
              />
            ) : null}
            <SceneRenderer
              scene={scene}
              theme={config.theme}
              durationInFrames={durationInFrames}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
