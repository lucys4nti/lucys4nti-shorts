import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneConfig, ThemeConfig } from "../types";
import { KineticText } from "../components/KineticText";
import { FloatingCard } from "../components/FloatingCard";
import {
  ConnectorArrow,
  IconBadge,
  MacbookMockup,
  StarburstPortrait,
} from "../components/AssetBadges";
import { TransitionWrapper } from "../components/TransitionWrapper";

interface SceneRendererProps {
  scene: SceneConfig;
  theme: ThemeConfig;
  durationInFrames: number;
}

const safePadding: React.CSSProperties = {
  paddingTop: 220,
  paddingBottom: 270,
  paddingLeft: 64,
  paddingRight: 64,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 54,
};

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  theme,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const renderInner = () => {
    switch (scene.type) {
      case "hook-portrait":
        return (
          <AbsoluteFill style={safePadding}>
            <KineticText
              words={scene.words}
              theme={theme}
              durationInFrames={durationInFrames}
              fontSize={66}
            />
            <StarburstPortrait
              portraitSrc={scene.portraitSrc}
              starburstColor={scene.starburstColor ?? theme.accentColor}
              badgeLabel={scene.badgeLabel}
            />
          </AbsoluteFill>
        );

      case "hook-device":
        return (
          <AbsoluteFill style={safePadding}>
            <KineticText
              words={scene.words}
              theme={theme}
              durationInFrames={durationInFrames}
              fontSize={62}
            />
            <MacbookMockup
              screenTitle={scene.screenTitle}
              screenSubtitle={scene.screenSubtitle}
              floatingBadges={scene.floatingBadges}
              showLoadingBar={scene.showLoadingBar}
              theme={theme}
            />
          </AbsoluteFill>
        );

      case "list-card":
        return (
          <AbsoluteFill style={safePadding}>
            <KineticText
              words={scene.words}
              theme={theme}
              durationInFrames={durationInFrames}
              fontSize={62}
            />
            <FloatingCard card={scene.card} theme={theme} width={760} />
          </AbsoluteFill>
        );

      case "diagram-flow":
        return (
          <AbsoluteFill style={{ ...safePadding, gap: 28 }}>
            <KineticText
              words={scene.words}
              theme={theme}
              durationInFrames={durationInFrames}
              fontSize={56}
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                marginTop: 12,
              }}
            >
              <IconBadge
                label={scene.sourceLabel}
                subLabel={scene.sourceSubLabel}
                theme={theme}
              />
              <ConnectorArrow color={theme.accentColor} height={92} />
              <FloatingCard
                card={scene.card}
                theme={theme}
                delayFrames={8}
                width={760}
              />
            </div>
          </AbsoluteFill>
        );

      case "bullets-compare":
        return (
          <AbsoluteFill style={safePadding}>
            <KineticText
              words={scene.words}
              theme={theme}
              durationInFrames={durationInFrames}
              fontSize={60}
            />
            <div
              style={{
                width: "100%",
                maxWidth: 780,
                display: "flex",
                flexDirection: "column",
                gap: 22,
              }}
            >
              {scene.bullets.map((b, i) => {
                const enter = spring({
                  frame: frame - (5 + i * 7),
                  fps,
                  config: { damping: 16, stiffness: 240 },
                });
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 20,
                      padding: "24px 32px",
                      borderRadius: 24,
                      backgroundColor: b.highlight ? "#111111" : "#FFFFFF",
                      color: b.highlight ? "#FFFFFF" : theme.textPrimary,
                      boxShadow:
                        "0 24px 54px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.05)",
                      transform: `translateY(${interpolate(enter, [0, 1], [60, 0])}px) scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
                      opacity: enter,
                      fontFamily: theme.fontFamily,
                      fontSize: 38,
                      fontWeight: 700,
                    }}
                  >
                    <span
                      style={{
                        color: theme.accentColor,
                        fontSize: 34,
                        fontWeight: 900,
                      }}
                    >
                      {scene.iconSymbol ?? "✦"}
                    </span>
                    <span>{b.text}</span>
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        );

      case "cta-end": {
        const pop = spring({
          frame: frame - 8,
          fps,
          config: { damping: 14, stiffness: 230 },
        });
        return (
          <AbsoluteFill style={safePadding}>
            <KineticText
              words={scene.words}
              theme={theme}
              durationInFrames={durationInFrames}
              fontSize={62}
            />
            <div
              style={{
                transform: `scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
                opacity: pop,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
                padding: "36px 48px",
                borderRadius: 32,
                backgroundColor: "#FFFFFF",
                boxShadow:
                  "0 32px 72px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.05)",
                fontFamily: theme.fontFamily,
              }}
            >
              <div
                style={{
                  backgroundColor: theme.textPrimary,
                  color: "#FFFFFF",
                  padding: "16px 40px",
                  borderRadius: 20,
                  fontSize: 48,
                  fontWeight: 900,
                  letterSpacing: "0.04em",
                  boxShadow: "0 14px 32px rgba(217, 119, 87, 0.28)",
                  border: `4px solid ${theme.accentColor}`,
                }}
              >
                {scene.keyword}
              </div>
              <div
                style={{
                  fontSize: 28,
                  color: "#4B5563",
                  fontWeight: 600,
                  textAlign: "center",
                }}
              >
                {scene.subtext}
              </div>
            </div>
          </AbsoluteFill>
        );
      }
    }
  };

  return (
    <TransitionWrapper
      kind={scene.transition}
      durationInFrames={durationInFrames}
    >
      {renderInner()}
    </TransitionWrapper>
  );
};
