/**
 * Video URL normaliser — turns a pasted link from ANY supported provider into
 * something the reader can play (an embeddable iframe URL or a direct media
 * file). Used by both the admin "Video URL" field (for live preview/validation)
 * and the reader (so a single pasted link always plays, whatever the source).
 *
 * Supported: YouTube (watch / youtu.be / shorts / live / embed), Vimeo,
 * Wistia, Loom, Google Drive, HLS (.m3u8) and direct files (mp4/webm/ogg/mov).
 */
export type VideoKind = 'embed' | 'hls' | 'file' | 'unknown'
export interface NormalizedVideo {
  kind: VideoKind
  /** The URL to hand to <iframe src> or <video src>. */
  src: string
  /** Human label for the detected provider. */
  provider: string
  /** Provider id (video id / file id) when applicable. */
  id?: string
  /** Thumbnail image URL when the provider exposes one. */
  thumbnail?: string
}

const YT_ID = /(?:youtube\.com\/(?:watch\?[^#]*\bv=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
const VIMEO_ID = /vimeo\.com\/(?:video\/)?(\d+)/i
const WISTIA_ID = /wistia\.(?:com|net)\/(?:medias|embed\/iframe)\/([A-Za-z0-9]+)/i
const LOOM_ID = /loom\.com\/(?:share|embed)\/([A-Za-z0-9]+)/i
const DRIVE_ID = /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i

export function normalizeVideoUrl(raw: string | null | undefined): NormalizedVideo | null {
  const url = (raw ?? '').trim()
  if (!url) return null
  // Already an embeddable iframe URL from a known player host.
  if (/youtube\.com\/embed\//i.test(url)) {
    const id = url.match(/embed\/([A-Za-z0-9_-]{6,})/i)?.[1]
    return { kind: 'embed', src: url, provider: 'YouTube', id, thumbnail: id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : undefined }
  }
  if (/player\.vimeo\.com\/video\//i.test(url)) {
    const id = url.match(/video\/(\d+)/i)?.[1]
    return { kind: 'embed', src: url, provider: 'Vimeo', id }
  }

  let m = url.match(YT_ID)
  if (m) {
    const id = m[1]
    return { kind: 'embed', src: `https://www.youtube.com/embed/${id}`, provider: 'YouTube', id, thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg` }
  }
  m = url.match(VIMEO_ID)
  if (m) return { kind: 'embed', src: `https://player.vimeo.com/video/${m[1]}`, provider: 'Vimeo', id: m[1] }
  m = url.match(WISTIA_ID)
  if (m) return { kind: 'embed', src: `https://fast.wistia.net/embed/iframe/${m[1]}`, provider: 'Wistia', id: m[1] }
  m = url.match(LOOM_ID)
  if (m) return { kind: 'embed', src: `https://www.loom.com/embed/${m[1]}`, provider: 'Loom', id: m[1] }
  m = url.match(DRIVE_ID)
  if (m) return { kind: 'embed', src: `https://drive.google.com/file/d/${m[1]}/preview`, provider: 'Google Drive', id: m[1] }

  if (/\.m3u8(\?|#|$)/i.test(url)) return { kind: 'hls', src: url, provider: 'HLS' }
  if (/\.(mp4|webm|ogg|ogv|mov|m4v)(\?|#|$)/i.test(url)) return { kind: 'file', src: url, provider: 'Video file' }

  // Unknown but valid http(s) URL — let the <video> element try it.
  if (/^https?:\/\//i.test(url)) return { kind: 'file', src: url, provider: 'Direct URL' }
  return null
}

/** True when the URL should be shown in an <iframe> (provider embed). */
export const isEmbeddable = (v: NormalizedVideo | null): boolean => v?.kind === 'embed'