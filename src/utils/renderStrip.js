import { FILTERS, FRAME_THEMES, LAYOUTS, STICKER_PACKS } from '../data/boothConfig';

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

function drawTinyHeart(ctx, cx, cy, size, rotation = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(s * 1.4, -s * 0.3, s * 0.85, -s * 1.45, 0, -s * 0.45);
  ctx.bezierCurveTo(-s * 0.85, -s * 1.45, -s * 1.4, -s * 0.3, 0, s * 0.65);
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBackgroundPattern(ctx, theme, canvasW, canvasH) {
  if (theme.pattern === 'dots') {
    ctx.fillStyle = theme.dotColor;
    for (let y = 24; y < canvasH; y += 44) {
      for (let x = 24; x < canvasW; x += 44) {
        ctx.beginPath();
        ctx.arc(x + ((y / 44) % 2) * 16, y, 4.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (theme.pattern === 'boba') {
    ctx.fillStyle = theme.dotColor;
    for (let y = 28; y < canvasH; y += 56) {
      for (let x = 26; x < canvasW; x += 54) {
        const offsetX = ((y / 56) % 2) * 20;
        ctx.beginPath();
        ctx.arc(x + offsetX, y, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (theme.pattern === 'hearts') {
    ctx.fillStyle = theme.dotColor;
    for (let y = 30; y < canvasH; y += 54) {
      for (let x = 28; x < canvasW; x += 54) {
        const offset = ((y / 54) % 2) * 22;
        const tilt = ((x + y) % 2 === 0 ? 1 : -1) * 0.2;
        drawTinyHeart(ctx, x + offset, y, 12, tilt);
      }
    }
  } else if (theme.pattern === 'stars') {
    ctx.fillStyle = theme.dotColor;
    for (let y = 26; y < canvasH; y += 52) {
      for (let x = 26; x < canvasW; x += 52) {
        const offset = ((y / 52) % 2) * 22;
        drawSparkle(ctx, x + offset, y, 8.5);
        ctx.beginPath();
        ctx.arc(x + offset + 18, y + 18, 2.2, 0, Math.PI * 2);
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
  } else if (theme.pattern === 'gingham') {
    ctx.fillStyle = theme.dotColor;
    const step = 34;
    for (let x = 0; x < canvasW; x += step * 2) {
      ctx.fillRect(x, 0, step, canvasH);
    }
    for (let y = 0; y < canvasH; y += step * 2) {
      ctx.fillRect(0, y, canvasW, step);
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
  } else if (theme.pattern === 'confetti') {
    const colors = [
      'rgba(244, 114, 182, 0.28)',
      'rgba(96, 165, 250, 0.28)',
      'rgba(251, 191, 36, 0.30)',
      'rgba(52, 211, 153, 0.26)',
      'rgba(192, 132, 252, 0.28)',
    ];
    let idx = 0;
    for (let y = 26; y < canvasH; y += 52) {
      for (let x = 24; x < canvasW; x += 50) {
        ctx.save();
        ctx.fillStyle = colors[idx % colors.length];
        ctx.translate(x + ((y / 52) % 2) * 18, y);
        ctx.rotate((idx * 0.7) % Math.PI);
        drawRoundedRect(ctx, -6, -2.5, 12, 5, 2.5);
        ctx.fill();
        ctx.restore();
        idx += 1;
      }
    }
  }
}

function drawPhotoGrading(ctx, filter, x, y, w, h) {
  if (filter.tint && filter.tint !== 'transparent') {
    ctx.save();
    ctx.fillStyle = filter.tint;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  if (filter.bloom > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const bloomGrad = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.36,
      w * 0.08,
      x + w * 0.5,
      y + h * 0.5,
      w * 0.72
    );
    bloomGrad.addColorStop(0, `rgba(255, 248, 250, ${filter.bloom})`);
    bloomGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = bloomGrad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  if (filter.vignette > 0) {
    ctx.save();
    const vigGrad = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      w * 0.28,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.72
    );
    vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vigGrad.addColorStop(1, `rgba(20, 10, 16, ${filter.vignette})`);
    ctx.fillStyle = vigGrad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
}

function drawStickerEmoji(ctx, emoji, x, y, size = 34, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillText(emoji, 0, 0);
  ctx.restore();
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
  const layout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];

  const isGrid = layout.id === '2x2' || layout.id === '2x3';
  const isPolaroid = layout.id === '1-cut';
  const count = layout.count;
  const rows = isGrid ? Math.ceil(count / 2) : count;

  const pad = isPolaroid ? 48 : 40;
  const gap = 24;
  const footerH = isPolaroid ? 156 : 128;

  const photoW = isGrid ? 420 : isPolaroid ? 620 : 580;
  const photoH = isGrid ? 330 : isPolaroid ? 560 : 390;

  const canvasW = isGrid ? pad * 2 + photoW * 2 + gap : pad * 2 + photoW;
  const canvasH = pad * 2 + photoH * rows + gap * (rows - 1) + footerH;

  const exportScale = 1.5;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(canvasW * exportScale);
  canvas.height = Math.round(canvasH * exportScale);
  const ctx = canvas.getContext('2d');
  ctx.scale(exportScale, exportScale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (theme.bg2) {
    const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    grad.addColorStop(0, theme.bg);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = theme.bg;
  }
  ctx.fillRect(0, 0, canvasW, canvasH);

  drawBackgroundPattern(ctx, theme, canvasW, canvasH);

  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = theme.borderStyle === 'double' ? 6 : 8;
  if (theme.borderStyle === 'dashed') {
    ctx.setLineDash([16, 12]);
  }
  drawRoundedRect(ctx, 14, 14, canvasW - 28, canvasH - 28, 24);
  ctx.stroke();

  if (theme.borderStyle === 'double') {
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.65;
    drawRoundedRect(ctx, 25, 25, canvasW - 50, canvasH - 50, 18);
    ctx.stroke();
  }
  ctx.restore();

  const loaded = await Promise.all(
    Array.from({ length: count }, (_, idx) => (photos[idx] ? loadImage(photos[idx]) : Promise.resolve(null)))
  );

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
      drawPhotoGrading(ctx, filter, x, y, photoW, photoH);
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.fillRect(x, y, photoW, photoH);
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, x, y, photoW, photoH, 18);
    ctx.stroke();

    if (stickerPack.emojis.length > 0) {
      const len = stickerPack.emojis.length;
      const e1 = stickerPack.emojis[i % len];
      const e2 = stickerPack.emojis[(i + 1) % len];
      const e3 = stickerPack.emojis[(i + 2) % len];
      drawStickerEmoji(ctx, e1, x + 26, y + 26, 34, -0.16);
      drawStickerEmoji(ctx, e2, x + photoW - 24, y + photoH - 22, 34, 0.16);
      if (isPolaroid || i % 2 === 1) {
        drawStickerEmoji(ctx, e3, x + photoW - 26, y + 26, 28, 0.12);
      }
    }
  }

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
    ctx.fillText(`♡  ${today}  ♡`, canvasW / 2, footerCenterY + 22);
  }

  if (stickerPack.emojis.length > 0) {
    const len = stickerPack.emojis.length;
    drawStickerEmoji(ctx, stickerPack.emojis[0], pad + 26, footerCenterY, 32, -0.14);
    drawStickerEmoji(ctx, stickerPack.emojis[1 % len], canvasW - pad - 26, footerCenterY, 32, 0.14);
  }

  return canvas.toDataURL('image/png');
}
