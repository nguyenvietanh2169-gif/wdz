/**
 * Video parsing, Lite Embed facade, and frame-capture helpers
 * Adapted from ART&TECH TAP architecture.
 */

export function parseExternalVideoUrl(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return null;

  let url;
  try {
    url = new URL(
      input.startsWith('http://') || input.startsWith('https://')
        ? input
        : `https://${input}`
    );
  } catch {
    return null;
  }

  const host = url.hostname
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/^m\./, '');
  const path = url.pathname;

  // YouTube (standard, youtu.be, shorts, embed, live)
  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'youtu.be') {
    let id = null;
    let isShort = false;

    if (host === 'youtu.be') {
      id = path.split('/').filter(Boolean)[0] || null;
    } else if (path.startsWith('/shorts/')) {
      id = path.split('/')[2] || null;
      isShort = true;
    } else if (path.startsWith('/embed/')) {
      id = path.split('/')[2] || null;
    } else if (path.startsWith('/live/')) {
      id = path.split('/')[2] || null;
    } else if (url.searchParams.get('v')) {
      id = url.searchParams.get('v');
    }

    if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
      return {
        sourceType: 'youtube',
        externalId: id,
        externalUrl: isShort
          ? `https://www.youtube.com/shorts/${id}`
          : `https://www.youtube.com/watch?v=${id}`,
        aspectRatio: isShort ? '9:16' : '16:9',
        thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      };
    }
  }

  // TikTok (tiktok.com/@user/video/1234567890)
  if (host === 'tiktok.com') {
    const match = path.match(/\/video\/(\d+)/);
    if (match && match[1]) {
      return {
        sourceType: 'tiktok',
        externalId: match[1],
        externalUrl: `https://www.tiktok.com${path}`,
        aspectRatio: '9:16',
      };
    }
  }

  // Vimeo (vimeo.com/123456789 or player.vimeo.com/video/123456789)
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = path.match(/\/(?:video\/)?(\d{5,15})/);
    if (match && match[1]) {
      return {
        sourceType: 'vimeo',
        externalId: match[1],
        externalUrl: `https://vimeo.com/${match[1]}`,
        aspectRatio: '16:9',
      };
    }
  }

  return null;
}

export function getVideoEmbedSrc(video, autoplay = true) {
  if (!video) return null;
  const auto = autoplay ? '1' : '0';

  if (video.sourceType === 'youtube' && video.externalId) {
    return `https://www.youtube.com/embed/${video.externalId}?autoplay=${auto}&rel=0&playsinline=1&modestbranding=1&enablejsapi=1`;
  }

  if (video.sourceType === 'vimeo' && video.externalId) {
    return `https://player.vimeo.com/video/${video.externalId}?autoplay=${auto}&playsinline=1`;
  }

  if (video.sourceType === 'tiktok' && video.externalId) {
    return `https://www.tiktok.com/player/v1/${video.externalId}?autoplay=${auto}&muted=0&music_info=1&description=1&rel=0`;
  }

  return null;
}

export function getVideoSourceLabel(sourceType) {
  switch (sourceType) {
    case 'youtube':
      return 'YouTube';
    case 'tiktok':
      return 'TikTok';
    case 'vimeo':
      return 'Vimeo';
    case 'upload':
    default:
      return 'HD';
  }
}

export function formatVideoDuration(seconds) {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return '';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function isRawCameraFilename(name) {
  if (!name) return false;
  const trimmed = name.trim();
  if (/^copy_[0-9a-f-]{12,}$/i.test(trimmed)) return true;
  if (/^[0-9a-f]{24,}$/i.test(trimmed)) return true;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) return true;
  if (/^(IMG|VID|MOV|DSC|DCIM|RPReplay)_[0-9_-]+$/i.test(trimmed)) return true;
  return false;
}

export async function captureVideoFrameToFile(
  videoEl,
  fileName = 'video-cover',
  maxDimension = 1280,
  quality = 0.86
) {
  const srcWidth = videoEl.videoWidth;
  const srcHeight = videoEl.videoHeight;

  if (!srcWidth || !srcHeight) {
    throw new Error('Không đọc được kích thước khung hình video.');
  }

  let width = srcWidth;
  let height = srcHeight;
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ chụp khung hình.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(videoEl, 0, 0, width, height);

  const toBlob = (mime) =>
    new Promise((resolve) => {
      try {
        canvas.toBlob((b) => resolve(b), mime, quality);
      } catch {
        resolve(null);
      }
    });

  let blob = await toBlob('image/webp');
  let mime = 'image/webp';
  let ext = '.webp';

  if (!blob || blob.type !== 'image/webp') {
    blob = await toBlob('image/jpeg');
    mime = 'image/jpeg';
    ext = '.jpg';
  }

  canvas.width = 0;
  canvas.height = 0;

  if (!blob) {
    throw new Error('Không thể xuất ảnh bìa từ video.');
  }

  return new File([blob], `${fileName}${ext}`, { type: mime });
}

export function getRenderableVideos(videos) {
  if (!Array.isArray(videos)) return [];
  return videos.filter((v) => {
    if (!v || !v.id || !v.sourceType) return false;
    if (v.sourceType === 'upload') {
      return Boolean(v.videoUrl);
    }
    return Boolean(v.externalId);
  });
}
