import React, { useEffect, useRef, useState } from 'react';

const DEFAULT_STAGE_IMAGE =
  'https://res.cloudinary.com/sm0rinld/image/upload/f_auto,q_auto,w_1200/wdz/live/live-15.jpg';

const getPixelBlockSize = (width) => (width < 768 ? 4 : 5);

/**
 * Lightweight monochrome pixelated stage backdrop at the lowest layer of the Hero.
 * Draws the pixelated B&W stage canvas only once on load / width resize (zero per-frame
 * canvas redraws during scroll) so mobile & in-app browsers stay smooth.
 */
export default function StagePixelBackdrop({
  glassPhaseProgress = 0,
  src = DEFAULT_STAGE_IMAGE,
}) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const lastSizeRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    if (!isLoaded) return;
    const timer = requestAnimationFrame(() => setHasEntered(true));
    return () => cancelAnimationFrame(timer);
  }, [isLoaded]);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (!active) return;
      imgRef.current = img;
      setIsLoaded(true);
    };
    img.onerror = () => {
      if (!active) return;
      const fallback = new Image();
      fallback.decoding = 'async';
      fallback.onload = () => {
        if (!active) return;
        imgRef.current = fallback;
        setIsLoaded(true);
      };
      fallback.src = src;
    };
    img.src = src;

    return () => {
      active = false;
    };
  }, [src]);

  // Draw pixelated B&W stage once on load and only when viewport width changes
  useEffect(() => {
    if (!isLoaded || !imgRef.current || !canvasRef.current) return;

    const drawStaticPixelStage = (force = false) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;

      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));

      // Ignore small vertical-only resizes from mobile/in-app browser toolbars
      const prev = lastSizeRef.current;
      const widthSame = prev.width === width;
      const heightDiff = Math.abs(prev.height - height);
      if (!force && widthSame && (heightDiff === 0 || (width < 768 && heightDiff < 90)) && canvas.width > 0) {
        return;
      }
      lastSizeRef.current = { width, height };

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // True full-bleed cover framing across all aspect ratios (portrait, intermediate, ultrawide)
      const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
      const viewRatio = width / Math.max(1, height);
      let drawW;
      let drawH;
      let offsetY;

      if (viewRatio > imgRatio) {
        drawW = width;
        drawH = drawW / imgRatio;
        offsetY = (height - drawH) * 0.35;
      } else {
        drawH = height;
        drawW = drawH * imgRatio;
        offsetY = 0;
      }

      const offsetX = (width - drawW) * 0.5;
      const blockSize = getPixelBlockSize(width);

      // 1. Sample down to fine pixel grid on offscreen canvas
      const cols = Math.max(40, Math.ceil(width / blockSize));
      const rows = Math.max(40, Math.ceil(height / blockSize));
      const offscreen = document.createElement('canvas');
      offscreen.width = cols;
      offscreen.height = rows;
      const oCtx = offscreen.getContext('2d');
      if (!oCtx) return;

      oCtx.drawImage(
        img,
        (offsetX / width) * cols,
        (offsetY / height) * rows,
        (drawW / width) * cols,
        (drawH / height) * rows
      );

      // Convert tiny offscreen buffer to true monochrome B&W (works on iOS Safari / in-app browsers)
      try {
        const imgData = oCtx.getImageData(0, 0, cols, rows);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] === 0) continue;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          const contrasted = Math.min(255, Math.max(0, (lum - 128) * 1.16 + 124));
          data[i] = contrasted;
          data[i + 1] = contrasted;
          data[i + 2] = contrasted;
        }
        oCtx.putImageData(imgData, 0, 0);
      } catch {
        // Fallback handled by CSS grayscale(100%) on the canvas element
      }

      // 2. Upscale cleanly with fine pixelated blocks
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(offscreen, 0, 0, width, height);

      // 3. Subtle static micro-pixel grid lines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      for (let x = 0; x < width; x += blockSize) {
        ctx.fillRect(x, 0, 1, height);
      }
      for (let y = 0; y < height; y += blockSize) {
        ctx.fillRect(0, y, width, 1);
      }
    };

    drawStaticPixelStage(true);

    const handleResize = () => drawStaticPixelStage(false);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [isLoaded]);

  // Simple GPU-composited opacity reveal synced with frosted glass opening
  const clampedGlass = Math.min(Math.max(glassPhaseProgress, 0), 1);
  const stageOpacity = hasEntered ? 0.2 + clampedGlass * 0.26 : 0;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-[1] pointer-events-none overflow-hidden transition-opacity duration-700 ease-out will-change-[opacity]"
      style={{
        opacity: stageOpacity,
        WebkitMaskImage:
          'linear-gradient(to bottom, black 0%, black 60%, transparent 88%)',
        maskImage:
          'linear-gradient(to bottom, black 0%, black 60%, transparent 88%)',
      }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ filter: 'grayscale(100%) blur(0.4px)' }}
      />
    </div>
  );
}
