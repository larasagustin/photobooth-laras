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
    for (let y = 26; y < canvasH; y += 46) {
      for (let x = 26; x < canvasW; x += 46) {
        ctx.beginPath();
        ctx.arc(x + ((y / 46) % 2) * 18, y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (theme.pattern === 'hearts') {
    ctx.fillStyle = theme.dotColor;
    for (let y = 32; y < canvasH; y += 58) {
      for (let x = 30; x < canvasW; x += 58) {
        const offset = ((y / 58) % 2) * 22;
        const tilt = ((x + y) % 2 === 0 ? 1 : -1) * 0.18;
        drawTinyHeart(ctx, x + offset, y, 10, tilt);
      }
    }
  } else if (theme.pattern === 'stars') {
    ctx.fillStyle = theme.dotColor;
    for (let y = 28; y < canvasH; y += 56) {
      for (let x = 28; x < canvasW; x += 56) {
        const offset = ((y / 56) % 2) * 22;
        drawSparkle(ctx, x + offset, y, 7.5);
        ctx.beginPath();
        ctx.arc(x + offset + 18, y + 18, 1.8, 0, Math.PI * 2);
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
    const step = 36;
    for (let x = 0; x < canvasW; x += step * 2) {
      ctx.fillRect(x, 0, step, canvasH);
    }
    for (let y = 0; y < canvasH; y += step * 2) {
      ctx.fillRect(0, y, canvasW, step);
    }
  } else if (theme.pattern === 'stripes') {
    ctx.strokeStyle = theme.dotColor;
    ctx.lineWidth = 8;
    for (let i = -canvasH; i < canvasW + canvasH; i += 38) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + canvasH, canvasH);
      ctx.stroke();
    }
  } else if (theme.pattern === 'grid') {
    ctx.strokeStyle = theme.dotColor;
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = step; x < canvasW; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasH);
      ctx.stroke();
    }
    for (let y = step; y < canvasH; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasW, y);
      ctx.stroke();
    }
  } else if (theme.pattern === 'film') {
    // Minimalist 35mm film sprocket notches along left & right borders
    ctx.fillStyle = theme.dotColor;
    for (let y = 34; y < canvasH - 34; y += 34) {
      drawRoundedRect(ctx, 14, y, 12, 18, 3);
      ctx.fill();
      drawRoundedRect(ctx, canvasW - 26, y, 12, 18, 3);
      ctx.fill();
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
    bloomGrad.addColorStop(0, `rgba(255, 250, 248, ${filter.bloom})`);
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
    vigGrad.addColorStop(1, `rgba(15, 10, 14, ${filter.vignette})`);
    ctx.fillStyle = vigGrad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
}

function drawStickerAccent(ctx, label, x, y, isMono, theme, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (isMono) {
    ctx.font = '600 14px "DM Mono", monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 4;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, 0);
  } else {
    const isGlyph = ['✦', '✧', '⋆', '⊹', '♡', '❥'].includes(label);
    ctx.font = isGlyph
      ? '600 22px "Playfair Display", "Plus Jakarta Sans", sans-serif'
      : '26px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.fillStyle = isGlyph ? theme.accent : '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillText(label, 0, 0);
  }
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

  const pad = theme.pattern === 'film' ? 46 : isPolaroid ? 48 : 38;
  const gap = 20;
  const footerH = isPolaroid ? 156 : 132;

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

  // Background fill (solid or gradient)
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

  // Sleek outer border (skip on 35mm film sprocket theme so holes stay clean)
  if (theme.pattern !== 'film') {
    ctx.save();
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = theme.borderStyle === 'double' ? 4 : 3;
    if (theme.borderStyle === 'dashed') {
      ctx.setLineDash([12, 9]);
    }
    drawRoundedRect(ctx, 14, 14, canvasW - 28, canvasH - 28, 18);
    ctx.stroke();

    if (theme.borderStyle === 'double') {
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      drawRoundedRect(ctx, 22, 22, canvasW - 44, canvasH - 44, 13);
      ctx.stroke();
    }
    ctx.restore();
  }

  const loaded = await Promise.all(
    Array.from({ length: count }, (_, idx) => (photos[idx] ? loadImage(photos[idx]) : Promise.resolve(null)))
  );

  for (let i = 0; i < count; i++) {
    const col = isGrid ? i % 2 : 0;
    const row = isGrid ? Math.floor(i / 2) : i;
    const x = pad + col * (photoW + gap);
    const y = pad + row * (photoH + gap);

    ctx.save();
    drawRoundedRect(ctx, x, y, photoW, photoH, 12);
    ctx.clip();

    if (loaded[i]) {
      ctx.filter = filter.css;
      drawCoverImage(ctx, loaded[i], x, y, photoW, photoH);
      ctx.filter = 'none';
      drawPhotoGrading(ctx, filter, x, y, photoW, photoH);
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.fillRect(x, y, photoW, photoH);
    }
    ctx.restore();

    // Subtle crisp inner hairline frame
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, x, y, photoW, photoH, 12);
    ctx.stroke();

    if (stickerPack.emojis.length > 0) {
      const len = stickerPack.emojis.length;
      const e1 = stickerPack.emojis[i % len];
      const e2 = stickerPack.emojis[(i + 1) % len];
      drawStickerAccent(
        ctx,
        e1,
        x + (stickerPack.isMono ? 34 : 24),
        y + 24,
        stickerPack.isMono,
        theme,
        stickerPack.isMono ? 0 : -0.12
      );
      drawStickerAccent(
        ctx,
        e2,
        x + photoW - (stickerPack.isMono ? 34 : 24),
        y + photoH - 22,
        stickerPack.isMono,
        theme,
        stickerPack.isMono ? 0 : 0.12
      );
    }
  }

  // Editorial footer caption & date stamp
  const footerCenterY = canvasH - footerH / 2 - 2;
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px "Playfair Display", Georgia, serif';
  const titleText = caption.trim() || 'LarasSnap Studio';
  ctx.fillText(titleText, canvasW / 2, showDate ? footerCenterY - 16 : footerCenterY);

  if (showDate) {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    ctx.font = '500 15px "DM Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`${yyyy} . ${mm} . ${dd}  •  LARASSNAP`, canvasW / 2, footerCenterY + 22);
  }

  if (stickerPack.emojis.length > 0 && !stickerPack.isMono) {
    const len = stickerPack.emojis.length;
    drawStickerAccent(ctx, stickerPack.emojis[0], pad + 26, footerCenterY, false, theme, -0.1);
    drawStickerAccent(ctx, stickerPack.emojis[1 % len], canvasW - pad - 26, footerCenterY, false, theme, 0.1);
  }

  return canvas.toDataURL('image/png');
}
