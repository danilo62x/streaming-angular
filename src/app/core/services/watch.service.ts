import { Injectable, effect, signal } from '@angular/core';
import { progressSeeds } from '@app/data/mock';

export interface ProgressEntry {
  /** 0..100 */
  progress: number;
  /** for series, the episode currently in progress */
  episodeId?: string;
  /** ISO timestamp of the last view, used to order "continue watching" */
  watchedAt: string;
}

const STORAGE_KEY = 'st-watch';

interface Persisted {
  watchlist: string[];
  progress: Record<string, ProgressEntry>;
}

const seededProgress: Record<string, ProgressEntry> = Object.fromEntries(
  progressSeeds.map((p) => [p.titleSlug, { progress: p.progress, episodeId: p.episodeId, watchedAt: p.watchedAt }])
);

function load(): Persisted {
  const fallback: Persisted = {
    watchlist: ['engrenagem', 'maestro', 'estrelas-cadentes'],
    progress: seededProgress,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return {
        watchlist: s.watchlist ?? fallback.watchlist,
        progress: s.progress ?? fallback.progress,
      };
    }
  } catch {}
  return fallback;
}

@Injectable({ providedIn: 'root' })
export class WatchService {
  private initial = load();

  /** title slugs the user added to "Minha lista" */
  readonly watchlist = signal<string[]>(this.initial.watchlist);
  /** titleSlug -> progress entry */
  readonly progress = signal<Record<string, ProgressEntry>>(this.initial.progress);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ watchlist: this.watchlist(), progress: this.progress() })
        );
      } catch {}
    });
  }

  isInWatchlist(slug: string): boolean {
    return this.watchlist().includes(slug);
  }

  toggleWatchlist(slug: string): boolean {
    const has = this.isInWatchlist(slug);
    if (has) this.removeFromWatchlist(slug);
    else this.addToWatchlist(slug);
    return !has;
  }

  addToWatchlist(slug: string) {
    if (this.isInWatchlist(slug)) return;
    this.watchlist.update((list) => [slug, ...list]);
  }

  removeFromWatchlist(slug: string) {
    this.watchlist.update((list) => list.filter((s) => s !== slug));
  }

  getProgress(slug: string): ProgressEntry | undefined {
    return this.progress()[slug];
  }

  setProgress(slug: string, progress: number, episodeId?: string) {
    this.progress.update((p) => ({
      ...p,
      [slug]: { progress: Math.min(100, Math.max(0, progress)), episodeId, watchedAt: new Date().toISOString() },
    }));
  }

  clearProgress(slug: string) {
    this.progress.update((p) => {
      const next = { ...p };
      delete next[slug];
      return next;
    });
  }

  /** slugs with in-progress playback, newest first */
  continueWatching(): string[] {
    return Object.entries(this.progress())
      .filter(([, p]) => p.progress > 0 && p.progress < 98)
      .sort((a, b) => +new Date(b[1].watchedAt) - +new Date(a[1].watchedAt))
      .map(([slug]) => slug);
  }
}
