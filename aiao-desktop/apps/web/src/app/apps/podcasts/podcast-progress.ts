/** 一集在线播客的收听进度（秒）。 */
export interface PodcastProgress {
  readonly id: string;
  readonly position: number;
  readonly duration: number;
}

/** 收听进度存在系统偏好里的键：最近听的在前。 */
export const PODCAST_PROGRESS_KEY = 'podcasts:progress';
/** 播放倍速存在系统偏好里的键。 */
export const PODCAST_RATE_KEY = 'podcasts:rate';
/** 最多记这么多集，偏好里的这一行不会无限变长。 */
const PROGRESS_LIMIT = 50;

/** 听到中途的进度才记：没开始或已经听完的不算。 */
function isListening(value: unknown): value is PodcastProgress {
  if (!value || typeof value !== 'object' || !('id' in value) || !('position' in value) || !('duration' in value))
    return false;
  const { id, position, duration } = value;
  return (
    typeof id === 'string' &&
    typeof position === 'number' &&
    typeof duration === 'number' &&
    Number.isFinite(duration) &&
    position > 0 &&
    position < duration
  );
}

export function isPodcastProgress(value: unknown): value is readonly PodcastProgress[] {
  return Array.isArray(value) && value.every(isListening);
}

/** 记下一集的进度，放到最前；听完了（或还没开始）就把这一集的记录删掉。 */
export function rememberPodcastProgress(
  entries: readonly PodcastProgress[] | undefined,
  next: PodcastProgress
): readonly PodcastProgress[] {
  const others = (entries ?? []).filter(entry => entry.id !== next.id);
  return (isListening(next) ? [next, ...others] : others).slice(0, PROGRESS_LIMIT);
}

/** 上次听到哪里（秒）；没听过或已经听完时从头开始。 */
export function resumePosition(entries: readonly PodcastProgress[] | undefined, id: string): number {
  return entries?.find(entry => entry.id === id)?.position ?? 0;
}
