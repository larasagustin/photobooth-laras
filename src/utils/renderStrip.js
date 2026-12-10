import { FILTERS, FRAME_THEMES, STICKER_PACKS } from '../data/boothConfig';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export async function renderPhotoStrip({
  photos,
  layoutId,
  themeId,
  filterId,
  stickerPackId,
  caption,
  showDate,
}) {
  const theme = FRAME_THEMES.find((t) => t.id === themeId) || FRAME_THEMES[0];
  const filter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const stickerPack = STICKER_PACKS.find((s) => s.id === stickerPackId) || STICKER_PACKS[0];

  const isGrid = layoutId === '2x2';
  const count = layoutId === '3-cut' ? 3 : 4;

  const pad = 40;
  const gap = 24;
  const footerH = 128;

  const photoW = isGrid ? 420 : 580;
  const photoH = isGrid ? 330 : 390;

  const canvasW = isGrid ? pad * 2 + photoW * 2 + gap : pad * 2 + photoW;
  const canvasH = isGrid
    ? pad * 2 + photoH * 2 + gap + footerH
    : pad * 2 + photoH * count + gap * (count - 1) + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');

  // Background fill
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Subtle decorative background pattern
  if (theme.pattern === 'dots' || theme.pattern === 'stars') {
    ctx.fillStyle = theme.dotColor;
    for (let y = 24; y < canvasH; y += 44) {
      for (let x = 24; x < canvasW; x += 44) {
        ctx.beginPath();
        ctx.arc(x + ((y / 44) % 2) * 16, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (theme.pattern === 'checker') {
    ctx.fillStyle = theme.dotColor;
    const size = 28;
    for (let y = 0; y < canvasH; y += size) {
      for (let x = 0; x < canvasW; x += size) {
        if (((x / size + y / size) | 0) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  } else if (theme.pattern === 'stripes') {
    ctx.strokeStyle = theme.dotColor;
    ctx.lineWidth = 10;
    for (let i = -canvasH; i < canvasW + canvasH; i += 38) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + canvasH, canvasH);
      ctx.stroke();
    }
  }

  // Outer cute border
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 12, 12, canvasW - 24, canvasH - 24, 24);
  ctx.stroke();

  const loaded = await Promise.all(
    Array.from({ length: count }, (_, idx) => (photos[idx] ? loadImage(photos[idx]) : Promise.resolve(null)))
  );

  // Draw each photo slot
  for (let i = 0; i < count; i++) {
    const col = isGrid ? i % 2 : 0;
    const row = isGrid ? Math.floor(i / 2) : i;
    const x = pad + col * (photoW + gap);
    const y = pad + row * (photoH + gap);

    ctx.save();
    drawRoundedRect(ctx, x, y, photoW, photoH, 18);
    ctx.clip();

    if (loaded[i]) {
      ctx.filter = filter.css;
      drawCoverImage(ctx, loaded[i], x, y, photoW, photoH);
      ctx.filter = 'none';
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.fillRect(x, y, photoW, photoH);
    }
    ctx.restore();

    // Inner photo border
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, x, y, photoW, photoH, 18);
    ctx.stroke();

    // Cute stickers on corners of each frame
    if (stickerPack.emojis.length > 0) {
      const e1 = stickerPack.emojis[i % stickerPack.emojis.length];
      const e2 = stickerPack.emojis[(i + 1) % stickerPack.emojis.length];
      ctx.font = '34px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillText(e1, x + 26, y + 26);
      ctx.fillText(e2, x + photoW - 24, y + photoH - 22);
    }
  }

  // Footer caption & date
  const footerCenterY = canvasH - footerH / 2 - 4;
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px "Fredoka", "Plus Jakarta Sans", "Segoe UI", sans-serif';
  const titleText = caption.trim() || 'LarasSnap Photobooth';
  ctx.fillText(titleText, canvasW / 2, showDate ? footerCenterY - 16 : footerCenterY);

  if (showDate) {
    const today = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    ctx.font = '600 19px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`✦  ${today}  ✦`, canvasW / 2, footerCenterY + 22);
  }

  if (stickerPack.emojis.length > 0) {
    ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    ctx.fillText(stickerPack.emojis[0], pad + 26, footerCenterY);
    ctx.fillText(stickerPack.emojis[1 % stickerPack.emojis.length], canvasW - pad - 26, footerCenterY);
  }

  return canvas.toDataURL('image/png');
}
