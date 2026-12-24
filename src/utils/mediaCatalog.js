const CLOUDINARY_CLOUD =
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'sm0rinld';

export function getMediaUrl(folder, filename, width = 900) {
  if (CLOUDINARY_CLOUD) {
    return `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/f_auto,q_auto,w_${width}/wdz/${folder}/${filename}`;
  }
  return `/gallery/${folder}/${filename}`;
}

export const DEFAULT_POSTER_PHOTOS = [
  ...Array.from({ length: 17 }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    const file = `poster-${num}.jpg`;
    return {
      id: `poster-${num}`,
      folder: 'posters',
      file,
      src: getMediaUrl('posters', file, 900),
      fullSrc: getMediaUrl('posters', file, 1800),
      label: `POSTER #${num}`,
      isDefault: true,
    };
  }),
  {
    id: 'live-08',
    folder: 'live',
    file: 'live-08.jpg',
    src: getMediaUrl('live', 'live-08.jpg', 900),
    fullSrc: getMediaUrl('live', 'live-08.jpg', 1800),
    label: 'POSTER #18',
    isDefault: true,
  },
];

const LIVE_PHOTO_ORDER = [
  7, 15, 13, 14, 10, 27, 23, 18, 12, 19, 20, 24, 28,
  1, 2, 4, 5, 6, 9, 11, 16, 17, 21, 22, 26, 29,
];

export const DEFAULT_LIVE_PHOTOS = LIVE_PHOTO_ORDER.map((n, idx) => {
  const fileNum = String(n).padStart(2, '0');
  const labelNum = String(idx + 1).padStart(2, '0');
  const file = `live-${fileNum}.jpg`;
  return {
    id: `live-${fileNum}`,
    folder: 'live',
    file,
    src: getMediaUrl('live', file, 900),
    fullSrc: getMediaUrl('live', file, 1800),
    label: `LIVE SET #${labelNum}`,
    isDefault: true,
  };
});

export const LOCAL_CATALOG_KEY = 'wdz_media_catalog_cache_v1';

export async function fetchMediaCatalog() {
  try {
    const res = await fetch(`/api/media-catalog?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object') {
        try {
          localStorage.setItem(LOCAL_CATALOG_KEY, JSON.stringify(data));
        } catch {}
        return {
          videos: Array.isArray(data.videos) ? data.videos : [],
          customPosters: Array.isArray(data.customPosters) ? data.customPosters : [],
          customLive: Array.isArray(data.customLive) ? data.customLive : [],
          hiddenIds: Array.isArray(data.hiddenIds) ? data.hiddenIds : [],
        };
      }
    }
  } catch {}

  try {
    const cached = localStorage.getItem(LOCAL_CATALOG_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      return {
        videos: Array.isArray(parsed.videos) ? parsed.videos : [],
        customPosters: Array.isArray(parsed.customPosters) ? parsed.customPosters : [],
        customLive: Array.isArray(parsed.customLive) ? parsed.customLive : [],
        hiddenIds: Array.isArray(parsed.hiddenIds) ? parsed.hiddenIds : [],
      };
    }
  } catch {}

  return {
    videos: [],
    customPosters: [],
    customLive: [],
    hiddenIds: [],
  };
}

export function mergeCatalogWithDefaults(catalog) {
  const hiddenSet = new Set(Array.isArray(catalog?.hiddenIds) ? catalog.hiddenIds : []);
  const customPosters = Array.isArray(catalog?.customPosters) ? catalog.customPosters : [];
  const customLive = Array.isArray(catalog?.customLive) ? catalog.customLive : [];

  const posters = [
    ...customPosters,
    ...DEFAULT_POSTER_PHOTOS.filter((item) => !hiddenSet.has(item.id)),
  ];
  const live = [
    ...customLive,
    ...DEFAULT_LIVE_PHOTOS.filter((item) => !hiddenSet.has(item.id)),
  ];
  const videos = Array.isArray(catalog?.videos) ? catalog.videos : [];

  return { videos, posters, live };
}
