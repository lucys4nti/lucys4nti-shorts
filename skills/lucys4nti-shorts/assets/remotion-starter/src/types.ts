export type TextVariant = "regular" | "bold" | "accent" | "pill";

export interface KineticWord {
  text: string;
  /** Visual weight/style of this token */
  variant?: TextVariant;
  /** Optional explicit start time in seconds relative to scene start */
  startSec?: number;
  /** Force a line break after this token */
  lineBreakAfter?: boolean;
}

export type TransitionKind =
  | "whip-left"
  | "whip-up"
  | "pop-zoom"
  | "slide-clean";

export interface ThemeConfig {
  canvasBg: string;
  gridColor: string;
  textPrimary: string;
  textMuted: string;
  accentColor: string;
  watermark: string;
  fontFamily: string;
}

export type CardPayload =
  | {
      kind: "image";
      src: string;
      caption?: string;
      aspectRatio?: string;
    }
  | {
      kind: "profile";
      displayName: string;
      handle: string;
      bio: string;
      website?: string;
      followers?: string;
      following?: string;
      verified?: boolean;
      avatarUrl?: string;
      bannerDark?: boolean;
    }
  | {
      kind: "terminal";
      title: string;
      lines: string[];
      highlightLineIndex?: number;
      showProgress?: boolean;
      progressLabel?: string;
    }
  | {
      kind: "repo";
      owner: string;
      repoName: string;
      description: string;
      stars: string;
      badge?: string;
    };

export type SceneBase = {
  id: string;
  durationSec: number;
  transition?: TransitionKind;
  words: KineticWord[];
  /** Optional scene-level voiceover file inside public/ */
  audioSrc?: string;
  /** Optional transition/impact sound effect inside public/ */
  sfxSrc?: string;
  /** Volume 0..1 for sfxSrc (default 0.55) */
  sfxVolume?: number;
};

export type SceneConfig =
  | (SceneBase & {
      type: "hook-portrait";
      portraitSrc?: string;
      badgeLabel?: string;
      starburstColor?: string;
    })
  | (SceneBase & {
      type: "hook-device";
      screenTitle: string;
      screenSubtitle: string;
      floatingBadges: string[];
      showLoadingBar?: boolean;
    })
  | (SceneBase & {
      type: "list-card";
      card: CardPayload;
    })
  | (SceneBase & {
      type: "diagram-flow";
      sourceLabel: string;
      sourceSubLabel?: string;
      card: CardPayload;
    })
  | (SceneBase & {
      type: "bullets-compare";
      bullets: { text: string; highlight?: boolean }[];
      iconSymbol?: string;
    })
  | (SceneBase & {
      type: "cta-end";
      keyword: string;
      subtext: string;
    });

export interface ShortConfig {
  id: string;
  fps: number;
  width: number;
  height: number;
  theme: ThemeConfig;
  audioSrc?: string;
  scenes: SceneConfig[];
}
