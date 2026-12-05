import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CardPayload, ThemeConfig } from "../types";

interface FloatingCardProps {
  card: CardPayload;
  theme: ThemeConfig;
  delayFrames?: number;
  width?: number;
  tiltDeg?: number;
}

/**
 * 2.5D floating UI card with soft Apple/Linear Gaussian shadow and spring pop-in.
 */
export const FloatingCard: React.FC<FloatingCardProps> = ({
  card,
  theme,
  delayFrames = 4,
  width = 680,
  tiltDeg = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - delayFrames,
    fps,
    config: { damping: 16, stiffness: 210, mass: 0.85 },
  });

  const translateY = interpolate(enter, [0, 1], [110, 0]);
  const scale = interpolate(enter, [0, 1], [0.88, 1]);
  const opacity = interpolate(enter, [0, 0.4, 1], [0, 1, 1]);
  // Subtle micro-float once settled
  const hoverY = Math.sin((frame - delayFrames) / 22) * 5;
  // Motion blur only during the very first few fast frames
  const blurPx = interpolate(enter, [0, 0.75, 1], [6, 0.5, 0], {
    extrapolateRight: "clamp",
  });

  const cardShellStyle: React.CSSProperties = {
    width,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    boxShadow:
      "0 36px 80px rgba(0, 0, 0, 0.16), 0 10px 24px rgba(0, 0, 0, 0.07), 0 0 0 1px rgba(0, 0, 0, 0.05)",
    overflow: "hidden",
    transform: `translateY(${translateY + hoverY}px) scale(${scale}) rotate(${tiltDeg}deg)`,
    opacity,
    filter: blurPx > 0.1 ? `blur(${blurPx}px)` : undefined,
    fontFamily: theme.fontFamily,
  };

  if (card.kind === "image") {
    const resolved =
      card.src.startsWith("http") || card.src.startsWith("data:")
        ? card.src
        : staticFile(card.src);
    return (
      <div style={cardShellStyle}>
        <Img
          src={resolved}
          style={{
            width: "100%",
            display: "block",
            objectFit: "cover",
            aspectRatio: card.aspectRatio,
          }}
        />
        {card.caption ? (
          <div
            style={{
              padding: "16px 24px",
              fontSize: 24,
              fontWeight: 600,
              color: theme.textPrimary,
              borderTop: "1px solid #F1F1F4",
            }}
          >
            {card.caption}
          </div>
        ) : null}
      </div>
    );
  }

  if (card.kind === "profile") {
    return (
      <div style={cardShellStyle}>
        {/* Top Banner */}
        <div
          style={{
            height: 180,
            background: card.bannerDark
              ? "linear-gradient(135deg, #09090B 0%, #18181B 100%)"
              : `linear-gradient(135deg, ${theme.accentColor} 0%, #F59E0B 100%)`,
          }}
        />
        <div style={{ padding: "0 36px 36px", position: "relative" }}>
          {/* Overlapping Avatar */}
          <div
            style={{
              width: 152,
              height: 152,
              borderRadius: "50%",
              marginTop: -76,
              border: "6px solid #FFFFFF",
              background:
                "radial-gradient(circle at 35% 35%, #E0E7FF 0%, #93C5FD 48%, #64748B 100%)",
              boxShadow: "0 12px 28px rgba(0,0,0,0.14)",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 54,
              fontWeight: 800,
              color: "#111111",
            }}
          >
            {card.avatarUrl ? (
              <Img
                src={
                  card.avatarUrl.startsWith("http")
                    ? card.avatarUrl
                    : staticFile(card.avatarUrl)
                }
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              card.displayName.slice(0, 2).toUpperCase()
            )}
          </div>

          {/* Name + Verified Badge */}
          <div
            style={{
              marginTop: 18,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span
              style={{
                fontSize: 38,
                fontWeight: 800,
                color: "#111111",
                letterSpacing: "-0.02em",
              }}
            >
              {card.displayName}
            </span>
            {card.verified !== false ? (
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  backgroundColor: "#1D9BF0",
                  color: "#FFFFFF",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                ✓
              </span>
            ) : null}
          </div>

          <div style={{ fontSize: 25, color: "#6B7280", marginTop: 2 }}>
            {card.handle}
          </div>

          <div
            style={{
              marginTop: 18,
              fontSize: 27,
              lineHeight: 1.38,
              color: "#1F2937",
              fontWeight: 500,
            }}
          >
            {card.bio}
          </div>

          {(card.website || card.followers) && (
            <div
              style={{
                marginTop: 22,
                paddingTop: 18,
                borderTop: "1px solid #F1F1F4",
                display: "flex",
                justifyContent: "space-between",
                fontSize: 23,
                color: "#4B5563",
              }}
            >
              {card.website ? (
                <span style={{ color: "#1D9BF0", fontWeight: 600 }}>
                  {card.website}
                </span>
              ) : (
                <span />
              )}
              <div style={{ display: "flex", gap: 20 }}>
                {card.following ? (
                  <span>
                    <strong style={{ color: "#111111" }}>
                      {card.following}
                    </strong>{" "}
                    Following
                  </span>
                ) : null}
                {card.followers ? (
                  <span>
                    <strong style={{ color: "#111111" }}>
                      {card.followers}
                    </strong>{" "}
                    Followers
                  </span>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (card.kind === "repo") {
    return (
      <div style={{ ...cardShellStyle, padding: 36 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 24, color: "#6B7280", fontWeight: 600 }}>
            github.com / {card.owner}
          </div>
          {card.badge ? (
            <span
              style={{
                padding: "6px 16px",
                borderRadius: 999,
                backgroundColor: "rgba(217, 119, 87, 0.14)",
                color: theme.accentColor,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {card.badge}
            </span>
          ) : null}
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 40,
            fontWeight: 800,
            color: "#111111",
            letterSpacing: "-0.02em",
          }}
        >
          {card.repoName}
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 27,
            lineHeight: 1.4,
            color: "#4B5563",
          }}
        >
          {card.description}
        </div>
        <div
          style={{
            marginTop: 26,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 20px",
            borderRadius: 14,
            backgroundColor: "#F4F4F5",
            fontSize: 24,
            fontWeight: 700,
            color: "#111111",
          }}
        >
          <span>★</span>
          <span>{card.stars}</span>
        </div>
      </div>
    );
  }

  // Terminal card
  const progressPct = Math.round(
    interpolate(frame - delayFrames, [0, 48], [12, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <div
      style={{
        ...cardShellStyle,
        backgroundColor: "#111115",
        color: "#F4F4F5",
      }}
    >
      {/* Window Header */}
      <div
        style={{
          padding: "18px 26px",
          backgroundColor: "#1B1B22",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div style={{ display: "flex", gap: 10 }}>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#EF4444",
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#F59E0B",
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#22C55E",
            }}
          />
        </div>
        <span
          style={{
            fontSize: 21,
            color: "#9CA3AF",
            fontFamily: "monospace",
          }}
        >
          {card.title}
        </span>
        <span style={{ width: 42 }} />
      </div>

      {/* Terminal Lines */}
      <div
        style={{
          padding: "28px 30px",
          fontFamily: "Consolas, Monaco, monospace",
          fontSize: 24,
          lineHeight: 1.55,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {card.lines.map((line, i) => {
          const isHl = card.highlightLineIndex === i;
          return (
            <div
              key={i}
              style={{
                color: isHl ? theme.accentColor : "#E5E7EB",
                fontWeight: isHl ? 700 : 400,
                backgroundColor: isHl ? "rgba(217,119,87,0.12)" : "transparent",
                padding: isHl ? "4px 10px" : "0 10px",
                borderRadius: 8,
              }}
            >
              {line}
            </div>
          );
        })}

        {card.showProgress ? (
          <div style={{ marginTop: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 20,
                color: "#9CA3AF",
                marginBottom: 8,
              }}
            >
              <span>{card.progressLabel ?? "LOADING..."}</span>
              <span style={{ color: theme.accentColor, fontWeight: 700 }}>
                {progressPct}%
              </span>
            </div>
            <div
              style={{
                height: 12,
                borderRadius: 999,
                backgroundColor: "#27272A",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: "100%",
                  backgroundColor: theme.accentColor,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
