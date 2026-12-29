/**
 * Generic browser-friendly audio controller for interactive web stories / recaps.
 * - Lazy-loads BGM only after an explicit user gesture (unlocks mobile autoplay cleanly).
 * - Supports SFX auto-ducking so hero chimes cut through without harsh loudness spikes.
 * - Smoothly softens BGM on emotional/closing slides.
 * - Immediately pauses when the user switches tabs/apps (`visibilitychange` / `pagehide`).
 */

export interface StoryAudioConfig<TSfx extends string> {
  readonly bgmUrl: string;
  readonly sfxUrls: Readonly<Record<TSfx, string>>;
  readonly duckingSfx?: ReadonlySet<TSfx>;
  readonly baseBgmVolume?: number;
  readonly softBgmVolume?: number;
  readonly sfxVolume?: number;
}

export class StoryAudioController<TSfx extends string> {
  private readonly config: StoryAudioConfig<TSfx>;
  private bgmEl: HTMLAudioElement | null = null;
  private readonly sfxCache = new Map<TSfx, HTMLAudioElement>();
  private muted = false;
  private started = false;
  private isSoftMood = false;
  private isDucked = false;
  private duckTimer: number | null = null;
  private readonly cleanupListeners: () => void;

  constructor(config: StoryAudioConfig<TSfx>) {
    this.config = config;

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const pauseBgm = () => {
        if (this.bgmEl && !this.bgmEl.paused) {
          this.bgmEl.pause();
        }
      };
      const onVisibility = () => {
        if (document.hidden) pauseBgm();
      };
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('pagehide', pauseBgm);
      this.cleanupListeners = () => {
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('pagehide', pauseBgm);
      };
    } else {
      this.cleanupListeners = () => {};
    }
  }

  private targetBgmVolume(): number {
    if (this.muted) return 0;
    const base = this.isSoftMood
      ? (this.config.softBgmVolume ?? 0.16)
      : (this.config.baseBgmVolume ?? 0.34);
    return this.isDucked ? base * 0.42 : base;
  }

  private syncVolume(): void {
    if (this.bgmEl) {
      this.bgmEl.volume = this.targetBgmVolume();
    }
  }

  /** Call inside a direct user click/tap handler (e.g., "Start Story"). */
  public async start(): Promise<void> {
    if (typeof Audio === 'undefined') return;
    this.started = true;
    if (!this.bgmEl) {
      this.bgmEl = new Audio(this.config.bgmUrl);
      this.bgmEl.loop = true;
      this.bgmEl.preload = 'auto';
    }
    this.syncVolume();
    if (!this.muted) {
      try {
        await this.bgmEl.play();
      } catch {
        // Autoplay blocked by browser policy; user can unmute manually later
      }
    }
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    this.syncVolume();
    if (!this.bgmEl || !this.started) return;
    if (nextMuted) {
      this.bgmEl.pause();
    } else {
      void this.bgmEl.play().catch(() => {});
    }
  }

  public setSoftMood(soft: boolean): void {
    this.isSoftMood = soft;
    this.syncVolume();
  }

  public playSfx(id: TSfx): void {
    if (this.muted || !this.started || typeof Audio === 'undefined') return;
    const url = this.config.sfxUrls[id];
    if (!url) return;

    let audio = this.sfxCache.get(id);
    if (!audio) {
      audio = new Audio(url);
      audio.preload = 'auto';
      this.sfxCache.set(id, audio);
    }

    if (this.config.duckingSfx?.has(id)) {
      this.isDucked = true;
      this.syncVolume();
      if (this.duckTimer !== null) window.clearTimeout(this.duckTimer);
      this.duckTimer = window.setTimeout(() => {
        this.isDucked = false;
        this.syncVolume();
      }, 950);
    }

    audio.currentTime = 0;
    audio.volume = this.config.sfxVolume ?? 0.72;
    void audio.play().catch(() => {});
  }

  public dispose(): void {
    this.cleanupListeners();
    if (this.duckTimer !== null) window.clearTimeout(this.duckTimer);
    if (this.bgmEl) {
      this.bgmEl.pause();
      this.bgmEl.src = '';
      this.bgmEl = null;
    }
    this.sfxCache.clear();
  }
}
