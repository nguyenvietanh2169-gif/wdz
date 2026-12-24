import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Play,
  RectangleHorizontal,
  RectangleVertical,
  Trash2,
  Upload,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageCompressor';
import {
  DEFAULT_LIVE_PHOTOS,
  DEFAULT_POSTER_PHOTOS,
  fetchMediaCatalog,
  LOCAL_CATALOG_KEY,
} from '../utils/mediaCatalog';
import {
  captureVideoFrameToFile,
  formatVideoDuration,
  getVideoSourceLabel,
  parseExternalVideoUrl,
} from '../utils/videoUtils';
import VideoLightboxModal from './VideoLightboxModal';

const ADMIN_TOKEN_KEY = 'wdz_admin_token_v1';
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB short video limit

async function uploadToCloudinarySigned(
  file,
  folder,
  resourceType,
  token,
  onProgress
) {
  const signRes = await fetch('/api/cloudinary-sign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ folder, resourceType }),
  });

  if (!signRes.ok) {
    const err = await signRes.json().catch(() => ({}));
    throw new Error(err.error || 'Không thể lấy chữ ký tải lên Cloudinary.');
  }

  const { cloudName, apiKey, timestamp, signature } = await signRes.json();

  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('file', file);
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', folder);
    form.append('signature', signature);

    const xhr = new XMLHttpRequest();
    xhr.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      true
    );

    xhr.upload.onprogress = (e) => {
      if (onProgress && e.lengthComputable && e.total > 0) {
        onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          if (onProgress) onProgress(100);
          resolve({
            url: data.secure_url,
            publicId: data.public_id,
            duration: data.duration,
            width: data.width,
            height: data.height,
          });
        } catch {
          reject(new Error('Phản hồi Cloudinary không hợp lệ.'));
        }
      } else {
        reject(new Error(`Tải lên thất bại (HTTP ${xhr.status}).`));
      }
    };

    xhr.onerror = () => reject(new Error('Mất kết nối khi đang tải lên.'));
    xhr.send(form);
  });
}

function readLocalVideoMetadata(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => {
      try {
        URL.revokeObjectURL(url);
      } catch {}
    };

    const timer = setTimeout(() => {
      cleanup();
      resolve({ width: 0, height: 0, durationSec: 0, coverFile: null });
    }, 10000);

    video.onloadeddata = async () => {
      const width = video.videoWidth || 0;
      const height = video.videoHeight || 0;
      const durationSec = Number.isFinite(video.duration)
        ? Math.round(video.duration)
        : 0;

      let coverFile = null;
      try {
        if (video.duration > 0.4) {
          video.currentTime = Math.min(0.5, video.duration * 0.15);
          await new Promise((r) => {
            video.onseeked = r;
            setTimeout(r, 1200);
          });
        }
        coverFile = await captureVideoFrameToFile(video, 'video-cover', 1080, 0.85);
      } catch {}

      clearTimeout(timer);
      cleanup();
      resolve({ width, height, durationSec, coverFile });
    };

    video.onerror = () => {
      clearTimeout(timer);
      cleanup();
      resolve({ width: 0, height: 0, durationSec: 0, coverFile: null });
    };

    video.src = url;
  });
}

export default function AdminPage() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('videos'); // 'videos' | 'posters' | 'live'
  const [catalog, setCatalog] = useState({
    videos: [],
    customPosters: [],
    customLive: [],
    hiddenIds: [],
  });
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [savingStatus, setSavingStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [statusMessage, setStatusMessage] = useState('');

  // Video upload / embed states
  const [embedUrl, setEmbedUrl] = useState('');
  const [embedTitle, setEmbedTitle] = useState('');
  const [addingEmbed, setAddingEmbed] = useState(false);
  const [videoTitleInput, setVideoTitleInput] = useState('');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewVideo, setPreviewVideo] = useState(null);

  // Image upload states
  const [imageLabelPrefix, setImageLabelPrefix] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageUploadProgress, setImageUploadProgress] = useState('');

  const videoInputRef = useRef(null);
  const posterInputRef = useRef(null);
  const liveInputRef = useRef(null);
  const coverReplaceRef = useRef(null);
  const [coverTargetVideoId, setCoverTargetVideoId] = useState(null);

  useEffect(() => {
    document.title = 'Admin · WILDDRAGONZ Media Studio';
  }, []);

  useEffect(() => {
    async function verify() {
      if (!token) {
        setAuthenticated(false);
        setAuthChecked(true);
        return;
      }
      try {
        const res = await fetch('/api/admin-auth', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
      } catch {
        setAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    }
    verify();
  }, [token]);

  useEffect(() => {
    if (!authenticated) return;
    setLoadingCatalog(true);
    fetchMediaCatalog()
      .then((data) => setCatalog(data))
      .finally(() => setLoadingCatalog(false));
  }, [authenticated]);

  const persistCatalog = async (nextCatalog) => {
    setCatalog(nextCatalog);
    setSavingStatus('saving');
    setStatusMessage('Đang lưu thay đổi...');
    try {
      localStorage.setItem(LOCAL_CATALOG_KEY, JSON.stringify(nextCatalog));
    } catch {}

    try {
      const res = await fetch('/api/media-catalog', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextCatalog),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Lưu thất bại.');
      }
      setSavingStatus('saved');
      setStatusMessage('Đã lưu & cập nhật lên web!');
      setTimeout(() => setSavingStatus('idle'), 2800);
    } catch (err) {
      setSavingStatus('error');
      setStatusMessage(err.message || 'Lỗi khi lưu.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Đăng nhập thất bại.');
      }
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setToken(data.token);
      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Sai mật khẩu.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setAuthenticated(false);
  };

  // ================= VIDEO HANDLERS =================
  const handleVideoFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      setSavingStatus('error');
      setStatusMessage('Vui lòng chọn file video hợp lệ (MP4, MOV, WebM).');
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      setSavingStatus('error');
      setStatusMessage('Video vượt quá 50MB. Vui lòng chọn video ngắn dưới 50MB.');
      return;
    }

    setUploadingVideo(true);
    setUploadProgress(5);
    setSavingStatus('saving');
    setStatusMessage('Đang đọc thông tin & chụp ảnh bìa video...');

    try {
      const meta = await readLocalVideoMetadata(file);
      let thumbnailUrl = '';
      if (meta.coverFile) {
        setStatusMessage('Đang tải ảnh bìa video...');
        const coverRes = await uploadToCloudinarySigned(
          meta.coverFile,
          'wdz/video-thumbnails',
          'image',
          token
        );
        thumbnailUrl = coverRes.url;
      }

      setStatusMessage('Đang tải video lên Cloudinary...');
      const videoRes = await uploadToCloudinarySigned(
        file,
        'wdz/videos',
        'video',
        token,
        (pct) => setUploadProgress(pct)
      );

      const isVertical =
        meta.height > 0 && meta.width > 0
          ? meta.height > meta.width
          : (videoRes.height || 0) > (videoRes.width || 0);

      const newVideo = {
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sourceType: 'upload',
        title:
          videoTitleInput.trim() ||
          file.name.replace(/\.[^.]+$/, '') ||
          'Stage Reel',
        videoUrl: videoRes.url,
        thumbnailUrl:
          thumbnailUrl ||
          videoRes.url.replace(/\.[^.]+$/, '.jpg'),
        aspectRatio: isVertical ? '9:16' : '16:9',
        durationSec: meta.durationSec || Math.round(videoRes.duration || 0),
        createdAt: new Date().toISOString(),
      };

      setVideoTitleInput('');
      await persistCatalog({
        ...catalog,
        videos: [newVideo, ...catalog.videos],
      });
    } catch (err) {
      setSavingStatus('error');
      setStatusMessage(err.message || 'Tải video thất bại.');
    } finally {
      setUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  const handleAddEmbed = async (e) => {
    e.preventDefault();
    const parsed = parseExternalVideoUrl(embedUrl);
    if (!parsed) {
      setSavingStatus('error');
      setStatusMessage(
        'Link không hợp lệ. Hỗ trợ YouTube, YouTube Shorts, TikTok, Vimeo.'
      );
      return;
    }

    setAddingEmbed(true);
    setSavingStatus('saving');
    setStatusMessage('Đang lấy thông tin video...');

    try {
      let thumbnailUrl = parsed.thumbnailUrl || '';

      if (parsed.sourceType === 'tiktok') {
        const ttRes = await fetch('/api/tiktok-thumbnail', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ url: parsed.externalUrl }),
        });
        if (ttRes.ok) {
          const ttData = await ttRes.json();
          if (ttData.thumbnailUrl) thumbnailUrl = ttData.thumbnailUrl;
        }
      } else if (parsed.sourceType === 'vimeo') {
        try {
          const vmRes = await fetch(
            `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(
              parsed.externalUrl
            )}`
          );
          if (vmRes.ok) {
            const vmData = await vmRes.json();
            if (vmData.thumbnail_url) thumbnailUrl = vmData.thumbnail_url;
          }
        } catch {}
      }

      const newVideo = {
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sourceType: parsed.sourceType,
        externalId: parsed.externalId,
        externalUrl: parsed.externalUrl,
        aspectRatio: parsed.aspectRatio,
        thumbnailUrl,
        title: embedTitle.trim() || `${getVideoSourceLabel(parsed.sourceType)} Reel`,
        createdAt: new Date().toISOString(),
      };

      setEmbedUrl('');
      setEmbedTitle('');
      await persistCatalog({
        ...catalog,
        videos: [newVideo, ...catalog.videos],
      });
    } catch (err) {
      setSavingStatus('error');
      setStatusMessage(err.message || 'Không thể nhúng video.');
    } finally {
      setAddingEmbed(false);
    }
  };

  const handleReplaceCover = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const targetId = coverTargetVideoId;
    setCoverTargetVideoId(null);
    if (!file || !targetId) return;

    setSavingStatus('saving');
    setStatusMessage('Đang nén & tải ảnh bìa mới...');
    try {
      const compressed = await compressImageFile(file, 1280, 1280, 0.86);
      const uploaded = await uploadToCloudinarySigned(
        compressed,
        'wdz/video-thumbnails',
        'image',
        token
      );
      const nextVideos = catalog.videos.map((v) =>
        v.id === targetId ? { ...v, thumbnailUrl: uploaded.url } : v
      );
      await persistCatalog({ ...catalog, videos: nextVideos });
    } catch (err) {
      setSavingStatus('error');
      setStatusMessage(err.message || 'Cập nhật ảnh bìa thất bại.');
    }
  };

  const moveVideo = (idx, dir) => {
    const next = [...catalog.videos];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    persistCatalog({ ...catalog, videos: next });
  };

  const updateVideoField = (id, patch) => {
    const next = catalog.videos.map((v) => (v.id === id ? { ...v, ...patch } : v));
    persistCatalog({ ...catalog, videos: next });
  };

  const deleteVideo = (id) => {
    const next = catalog.videos.filter((v) => v.id !== id);
    persistCatalog({ ...catalog, videos: next });
  };

  // ================= PHOTO HANDLERS (POSTERS & LIVE) =================
  const handlePhotoUpload = async (e, group) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    setUploadingImages(true);
    const folder = group === 'posters' ? 'wdz/posters' : 'wdz/live';
    const existingList =
      group === 'posters' ? catalog.customPosters : catalog.customLive;
    const newItems = [];

    try {
      for (let i = 0; i < files.length; i++) {
        setImageUploadProgress(`Đang xử lý ảnh ${i + 1}/${files.length}...`);
        const compressed = await compressImageFile(files[i], 1600, 1600, 0.86);
        const uploaded = await uploadToCloudinarySigned(
          compressed,
          folder,
          'image',
          token
        );

        const defaultLabel =
          group === 'posters'
            ? `POSTER #NEW`
            : `LIVE SET #NEW`;
        newItems.push({
          id: `${group}-${Date.now()}-${i}`,
          folder: group,
          src: uploaded.url,
          fullSrc: uploaded.url,
          label: imageLabelPrefix.trim()
            ? files.length > 1
              ? `${imageLabelPrefix.trim()} #${i + 1}`
              : imageLabelPrefix.trim()
            : defaultLabel,
          isDefault: false,
          createdAt: new Date().toISOString(),
        });
      }

      setImageLabelPrefix('');
      const nextCatalog =
        group === 'posters'
          ? { ...catalog, customPosters: [...newItems, ...existingList] }
          : { ...catalog, customLive: [...newItems, ...existingList] };
      await persistCatalog(nextCatalog);
    } catch (err) {
      setSavingStatus('error');
      setStatusMessage(err.message || 'Tải ảnh thất bại.');
    } finally {
      setUploadingImages(false);
      setImageUploadProgress('');
    }
  };

  const toggleHideDefaultPhoto = (id) => {
    const hidden = new Set(catalog.hiddenIds);
    if (hidden.has(id)) hidden.delete(id);
    else hidden.add(id);
    persistCatalog({ ...catalog, hiddenIds: Array.from(hidden) });
  };

  const deleteCustomPhoto = (group, id) => {
    const nextCatalog =
      group === 'posters'
        ? {
            ...catalog,
            customPosters: catalog.customPosters.filter((p) => p.id !== id),
          }
        : {
            ...catalog,
            customLive: catalog.customLive.filter((p) => p.id !== id),
          };
    persistCatalog(nextCatalog);
  };

  // ================= LOGIN GATE =================
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#C8A97E]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative overflow-hidden">
        <div
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 30%, #1c1813 0%, #090807 55%, #000 100%)',
          }}
        />
        <form
          onSubmit={handleLogin}
          className="relative z-10 w-full max-w-sm rounded-3xl border border-white/15 bg-white/[0.04] backdrop-blur-xl p-7 shadow-2xl"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#C8A97E]/15 border border-[#C8A97E]/30 flex items-center justify-center mb-5">
            <Lock className="w-5 h-5 text-[#C8A97E]" />
          </div>
          <p className="font-mono-tech text-[10px] tracking-[0.24em] uppercase text-[#C8A97E]">
            WILDDRAGONZ · ADMIN STUDIO
          </p>
          <h1 className="font-editorial text-2xl font-bold tracking-[0.06em] uppercase mt-1">
            Đăng nhập quản trị
          </h1>
          <p className="text-xs text-white/55 mt-1.5 leading-relaxed">
            Đăng video ngắn, nhúng YouTube/TikTok/Vimeo và quản lý ảnh Poster &amp; Đi diễn.
          </p>

          <div className="mt-5">
            <label className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/60 mb-1.5">
              Mật khẩu Admin
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..."
              required
              autoFocus
              className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-[#C8A97E] outline-none px-4 py-3 text-sm text-white placeholder:text-white/30"
            />
          </div>

          {authError && (
            <p className="mt-3 text-xs text-red-400">{authError}</p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="mt-5 w-full py-3 rounded-xl bg-[#C8A97E] hover:bg-[#d7ba90] text-black font-mono-tech text-xs font-semibold tracking-[0.18em] uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loggingIn && <Loader2 className="w-4 h-4 animate-spin" />}
            Đăng nhập
          </button>

          <a
            href="/"
            className="mt-4 flex items-center justify-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Quay lại trang chủ
          </a>
        </form>
      </div>
    );
  }

  const hiddenSet = new Set(catalog.hiddenIds);

  return (
    <div className="min-h-screen bg-[#070707] text-white pb-20">
      <input
        ref={coverReplaceRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleReplaceCover}
      />

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/"
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white/80 shrink-0"
              title="Xem trang web"
            >
              <ArrowLeft className="w-4 h-4" />
            </a>
            <div className="min-w-0">
              <p className="font-mono-tech text-[9px] tracking-[0.22em] uppercase text-[#C8A97E]">
                WILDDRAGONZ · MEDIA ADMIN
              </p>
              <h1 className="font-editorial text-lg sm:text-xl font-bold tracking-[0.06em] uppercase truncate">
                Quản lý Video &amp; Hình ảnh
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {savingStatus !== 'idle' && (
              <div
                className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border ${
                  savingStatus === 'saving'
                    ? 'bg-white/5 border-white/15 text-white/75'
                    : savingStatus === 'saved'
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/15 border-red-500/30 text-red-300'
                }`}
              >
                {savingStatus === 'saving' && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                {savingStatus === 'saved' && (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>{statusMessage}</span>
              </div>
            )}

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs flex items-center gap-1.5 text-white/85"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#C8A97E]" />
              <span className="hidden sm:inline">Xem Web</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-red-500/15 border border-white/10 hover:border-red-500/30 text-xs text-white/70 hover:text-red-300 flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Thoát</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Mobile Status Toast */}
        {savingStatus !== 'idle' && (
          <div
            className={`sm:hidden mb-4 flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs border ${
              savingStatus === 'saving'
                ? 'bg-white/5 border-white/15 text-white/80'
                : savingStatus === 'saved'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/15 border-red-500/30 text-red-300'
            }`}
          >
            {savingStatus === 'saving' && (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            )}
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('videos')}
            className={`px-4 py-2.5 rounded-xl font-mono-tech text-xs tracking-[0.14em] uppercase flex items-center gap-2 border transition-all cursor-pointer ${
              activeTab === 'videos'
                ? 'bg-[#C8A97E] text-black border-[#C8A97E] font-semibold'
                : 'bg-white/[0.04] text-white/75 border-white/10 hover:border-white/25'
            }`}
          >
            <Film className="w-4 h-4" />
            Video Reels &amp; Nhúng ({catalog.videos.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('posters')}
            className={`px-4 py-2.5 rounded-xl font-mono-tech text-xs tracking-[0.14em] uppercase flex items-center gap-2 border transition-all cursor-pointer ${
              activeTab === 'posters'
                ? 'bg-[#C8A97E] text-black border-[#C8A97E] font-semibold'
                : 'bg-white/[0.04] text-white/75 border-white/10 hover:border-white/25'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Ảnh Poster ({catalog.customPosters.length} mới)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('live')}
            className={`px-4 py-2.5 rounded-xl font-mono-tech text-xs tracking-[0.14em] uppercase flex items-center gap-2 border transition-all cursor-pointer ${
              activeTab === 'live'
                ? 'bg-[#C8A97E] text-black border-[#C8A97E] font-semibold'
                : 'bg-white/[0.04] text-white/75 border-white/10 hover:border-white/25'
            }`}
          >
            <Camera className="w-4 h-4" />
            Ảnh Đi Diễn ({catalog.customLive.length} mới)
          </button>
        </div>

        {loadingCatalog ? (
          <div className="py-20 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#C8A97E]" />
          </div>
        ) : null}

        {/* ================= TAB 1: VIDEOS ================= */}
        {!loadingCatalog && activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Upload Short Video Card */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#C8A97E]/15 border border-[#C8A97E]/30 flex items-center justify-center">
                    <Upload className="w-4 h-4 text-[#C8A97E]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Đăng Video Ngắn (Trực tiếp)
                    </h2>
                    <p className="text-[11px] text-white/50">
                      MP4 / MOV / WebM tối đa 50MB · Tự động chụp ảnh bìa &amp; nhận diện 9:16 / 16:9
                    </p>
                  </div>
                </div>

                <input
                  type="text"
                  value={videoTitleInput}
                  onChange={(e) => setVideoTitleInput(e.target.value)}
                  placeholder="Tiêu đề video (tuỳ chọn, VD: Aftermovie OQ Club)..."
                  className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-[#C8A97E] outline-none px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 mb-3"
                />

                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/quicktime,video/webm,video/*"
                  className="hidden"
                  onChange={handleVideoFileChange}
                />

                <button
                  type="button"
                  disabled={uploadingVideo}
                  onClick={() => videoInputRef.current?.click()}
                  className="w-full py-3 rounded-xl bg-[#C8A97E] hover:bg-[#d7ba90] text-black font-mono-tech text-xs font-semibold tracking-[0.15em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {uploadingVideo ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang tải lên ({uploadProgress}%)
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Chọn Video Từ Máy
                    </>
                  )}
                </button>
              </div>

              {/* Embed External Video Card */}
              <form
                onSubmit={handleAddEmbed}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
                    <Link2 className="w-4 h-4 text-[#E5D3B3]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Nhúng Video Nền Tảng Khác
                    </h2>
                    <p className="text-[11px] text-white/50">
                      Hỗ trợ YouTube, YouTube Shorts, TikTok, Vimeo (tự động lấy ảnh bìa)
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 mb-3">
                  <input
                    type="url"
                    required
                    value={embedUrl}
                    onChange={(e) => setEmbedUrl(e.target.value)}
                    placeholder="Dán link YouTube / Shorts / TikTok / Vimeo..."
                    className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-[#C8A97E] outline-none px-3.5 py-2.5 text-xs text-white placeholder:text-white/35"
                  />
                  <input
                    type="text"
                    value={embedTitle}
                    onChange={(e) => setEmbedTitle(e.target.value)}
                    placeholder="Tiêu đề hiển thị (tuỳ chọn)..."
                    className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-[#C8A97E] outline-none px-3.5 py-2.5 text-xs text-white placeholder:text-white/35"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addingEmbed}
                  className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-mono-tech text-xs font-semibold tracking-[0.15em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {addingEmbed ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <Link2 className="w-4 h-4 text-[#C8A97E]" />
                      Nhúng Video Ngay
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Video List */}
            <div>
              <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-white/65 mb-3">
                Danh sách Video đang hiển thị ({catalog.videos.length})
              </h3>

              {catalog.videos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-xs text-white/45">
                  Chưa có video nào. Hãy tải lên video ngắn hoặc nhúng link từ YouTube / TikTok / Vimeo ở trên.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {catalog.videos.map((vid, idx) => (
                    <div
                      key={vid.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-video bg-black overflow-hidden">
                        {vid.thumbnailUrl ? (
                          <img
                            src={vid.thumbnailUrl}
                            alt={vid.title || 'Video cover'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                            <Film className="w-7 h-7 text-white/30" />
                          </div>
                        )}
                        <div className="absolute top-2 left-2 flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-black/70 border border-white/15 font-mono-tech text-[10px] uppercase text-[#E5D3B3]">
                            {getVideoSourceLabel(vid.sourceType)}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-black/70 border border-white/15 font-mono-tech text-[10px] text-white/80">
                            {vid.aspectRatio || '16:9'}
                          </span>
                          {vid.durationSec > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-black/70 border border-white/15 font-mono-tech text-[10px] text-white/80">
                              {formatVideoDuration(vid.durationSec)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewVideo(vid)}
                          className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/45 transition-colors cursor-pointer"
                          title="Xem thử"
                        >
                          <div className="w-11 h-11 rounded-full bg-black/60 border border-white/25 flex items-center justify-center">
                            <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                          </div>
                        </button>
                      </div>

                      <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                        <input
                          type="text"
                          defaultValue={vid.title || ''}
                          onBlur={(e) => {
                            const val = e.target.value.trim();
                            if (val !== (vid.title || '')) {
                              updateVideoField(vid.id, { title: val });
                            }
                          }}
                          placeholder="Nhập tiêu đề video..."
                          className="w-full rounded-lg bg-black/40 border border-white/10 focus:border-[#C8A97E] outline-none px-2.5 py-1.5 text-xs text-white"
                        />

                        <div className="flex items-center justify-between gap-1.5 pt-1">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveVideo(idx, -1)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 cursor-pointer"
                              title="Đẩy lên trước"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === catalog.videos.length - 1}
                              onClick={() => moveVideo(idx, 1)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 cursor-pointer"
                              title="Đẩy ra sau"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateVideoField(vid.id, {
                                  aspectRatio:
                                    vid.aspectRatio === '9:16' ? '16:9' : '9:16',
                                })
                              }
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 cursor-pointer"
                              title="Đổi tỉ lệ 9:16 / 16:9"
                            >
                              {vid.aspectRatio === '9:16' ? (
                                <RectangleVertical className="w-3.5 h-3.5 text-[#C8A97E]" />
                              ) : (
                                <RectangleHorizontal className="w-3.5 h-3.5 text-[#C8A97E]" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCoverTargetVideoId(vid.id);
                                coverReplaceRef.current?.click();
                              }}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 cursor-pointer"
                              title="Đổi ảnh bìa"
                            >
                              <ImagePlus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => deleteVideo(vid.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/25 text-red-400 cursor-pointer"
                            title="Xoá video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2 & 3: POSTERS & LIVE PHOTOS ================= */}
        {!loadingCatalog &&
          (activeTab === 'posters' || activeTab === 'live') && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="flex-1">
                  <h2 className="text-sm font-semibold text-white">
                    {activeTab === 'posters'
                      ? 'Đăng thêm Ảnh Poster Sự Kiện'
                      : 'Đăng thêm Ảnh Đi Diễn / Sân Khấu'}
                  </h2>
                  <p className="text-[11px] text-white/50 mt-0.5 mb-3">
                    Chọn 1 hoặc nhiều ảnh cùng lúc. Hệ thống tự động nén WebP siêu nét trước khi tải lên Cloudinary.
                  </p>
                  <input
                    type="text"
                    value={imageLabelPrefix}
                    onChange={(e) => setImageLabelPrefix(e.target.value)}
                    placeholder={
                      activeTab === 'posters'
                        ? 'Nhãn hiển thị (VD: HANOI NYE 2026)...'
                        : 'Nhãn hiển thị (VD: OQ CLUB DANANG)...'
                    }
                    className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-[#C8A97E] outline-none px-3.5 py-2.5 text-xs text-white placeholder:text-white/35"
                  />
                </div>

                <input
                  ref={activeTab === 'posters' ? posterInputRef : liveInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e, activeTab)}
                />

                <button
                  type="button"
                  disabled={uploadingImages}
                  onClick={() =>
                    (activeTab === 'posters'
                      ? posterInputRef
                      : liveInputRef
                    ).current?.click()
                  }
                  className="px-5 py-3 rounded-xl bg-[#C8A97E] hover:bg-[#d7ba90] text-black font-mono-tech text-xs font-semibold tracking-[0.15em] uppercase flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {uploadingImages ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {imageUploadProgress || 'Đang tải...'}
                    </>
                  ) : (
                    <>
                      <ImagePlus className="w-4 h-4" />
                      Chọn Ảnh Tải Lên
                    </>
                  )}
                </button>
              </div>

              {/* Custom Uploaded Photos */}
              {(() => {
                const customList =
                  activeTab === 'posters'
                    ? catalog.customPosters
                    : catalog.customLive;
                const defaultList =
                  activeTab === 'posters'
                    ? DEFAULT_POSTER_PHOTOS
                    : DEFAULT_LIVE_PHOTOS;

                return (
                  <>
                    {customList.length > 0 && (
                      <div>
                        <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#C8A97E] mb-3">
                          Ảnh mới đăng ({customList.length})
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                          {customList.map((item) => (
                            <div
                              key={item.id}
                              className="rounded-xl border border-[#C8A97E]/30 bg-white/[0.03] overflow-hidden"
                            >
                              <div className="aspect-[4/5] bg-black overflow-hidden">
                                <img
                                  src={item.src}
                                  alt={item.label}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="p-2 flex items-center justify-between gap-2">
                                <span className="font-mono-tech text-[10px] text-white/80 truncate">
                                  {item.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteCustomPhoto(activeTab, item.id)
                                  }
                                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/25 text-red-400 shrink-0 cursor-pointer"
                                  title="Xoá ảnh"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Default Photos (Toggle Show/Hide) */}
                    <div>
                      <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-white/60 mb-3">
                        Ảnh mặc định có sẵn ({defaultList.length})
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                        {defaultList.map((item) => {
                          const isHidden = hiddenSet.has(item.id);
                          return (
                            <div
                              key={item.id}
                              className={`rounded-xl border overflow-hidden transition-opacity ${
                                isHidden
                                  ? 'border-white/5 opacity-40'
                                  : 'border-white/10 bg-white/[0.03]'
                              }`}
                            >
                              <div className="aspect-[4/5] bg-black overflow-hidden">
                                <img
                                  src={item.src}
                                  alt={item.label}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="p-2 flex items-center justify-between gap-1.5">
                                <span className="font-mono-tech text-[9px] text-white/70 truncate">
                                  {item.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleHideDefaultPhoto(item.id)}
                                  className="p-1 rounded-md bg-white/5 hover:bg-white/15 text-white/75 shrink-0 cursor-pointer"
                                  title={isHidden ? 'Hiện lại ảnh' : 'Ẩn ảnh này'}
                                >
                                  {isHidden ? (
                                    <EyeOff className="w-3.5 h-3.5 text-red-400" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
      </main>

      <VideoLightboxModal
        video={previewVideo}
        onClose={() => setPreviewVideo(null)}
        lang="vi"
      />
    </div>
  );
}
