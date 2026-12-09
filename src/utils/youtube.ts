const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

const toValidId = (value?: string | null): string | null =>
  value && YOUTUBE_ID_RE.test(value) ? value : null;

export function extractYouTubeId(rawUrl?: string | null): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_RE.test(trimmed)) return trimmed;

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^(www|m)\./, '');
    const segments = url.pathname.split('/').filter(Boolean);

    if (host === 'youtu.be') {
      return toValidId(segments[0]);
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') return toValidId(url.searchParams.get('v'));
      if (['embed', 'shorts', 'live'].includes(segments[0])) return toValidId(segments[1]);
    }
  } catch {
    return null;
  }

  return null;
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
}

export function getYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
