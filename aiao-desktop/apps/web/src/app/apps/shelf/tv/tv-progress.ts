export interface TvProgress {
  readonly id: string;
  readonly position: number;
  readonly duration: number;
}

export const TV_PROGRESS_KEY = 'tv:continue-watching';

function isTvProgressEntry(value: unknown): value is TvProgress {
  if (!value || typeof value !== 'object' || !('id' in value) || !('position' in value) || !('duration' in value)) {
    return false;
  }
  const { id, position, duration } = value;
  return (
    typeof id === 'string' &&
    typeof position === 'number' &&
    Number.isFinite(position) &&
    typeof duration === 'number' &&
    Number.isFinite(duration) &&
    position > 0 &&
    position < duration
  );
}

export function isTvProgress(value: unknown): value is readonly TvProgress[] {
  return Array.isArray(value) && value.every(isTvProgressEntry);
}

export function rememberTvProgress(
  entries: readonly TvProgress[] | undefined,
  next: TvProgress
): readonly TvProgress[] {
  const others = (entries ?? []).filter(entry => entry.id !== next.id);
  return isTvProgressEntry(next) ? [next, ...others] : others;
}
