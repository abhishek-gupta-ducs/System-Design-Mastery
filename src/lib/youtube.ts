import data from "../../scripts/youtube-clips.json";

export type ClipRange = { start: number; end: number };

export const YT_VIDEO_ID: string = data.videoId;

const clips = data.clips as Record<string, ClipRange>;

/** Where a clip sits in the original YouTube video (seconds, keyframe-aligned like the clip files). */
export function youtubeClip(slug: string): ClipRange | undefined {
  return clips[slug];
}

export const YT_STATE = { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3 } as const;

export type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getPlayerState(): number;
  setPlaybackRate(rate: number): void;
  mute(): void;
  unMute(): void;
  /** Undocumented but long-standing: toggles the captions module. */
  loadModule?(name: string): void;
  unloadModule?(name: string): void;
  setOption?(module: string, option: string, value: unknown): void;
  destroy(): void;
};

type YTPlayerOptions = {
  host?: string;
  videoId: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: () => void;
    onError?: (e: { data: number }) => void;
    onStateChange?: (e: { data: number }) => void;
  };
};

type YTNamespace = {
  Player: new (el: HTMLElement, opts: YTPlayerOptions) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

/** Loads the IFrame API once; rejects if YouTube is blocked or slow. */
export function loadYouTubeApi(timeoutMs = 10_000): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    const pending = new Promise<YTNamespace>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error("YouTube API timeout")), timeoutMs);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        window.clearTimeout(timer);
        if (window.YT) resolve(window.YT);
        else reject(new Error("YouTube API missing"));
      };
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timer);
        script.remove();
        reject(new Error("YouTube API failed to load"));
      };
      document.head.appendChild(script);
    });
    pending.catch(() => {
      apiPromise = null;
    });
    apiPromise = pending;
  }
  return apiPromise;
}
