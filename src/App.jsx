import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Download,
  FlipHorizontal,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CAPTION_PRESETS,
  FILTERS,
  FRAME_THEMES,
  LAYOUTS,
  STICKER_PACKS,
} from './data/boothConfig';
import { renderPhotoStrip } from './utils/renderStrip';
import { playBeep, playShutter } from './utils/sound';

export default function App() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [mirrored, setMirrored] = useState(true);
  const [soundOn, setSoundOn] = useState(true);

  const [layoutId, setLayoutId] = useState('4-cut');
  const [themeId, setThemeId] = useState('pastel-pink');
  const [filterId, setFilterId] = useState('soft-glow');
  const [stickerPackId, setStickerPackId] = useState('love');
  const [caption, setCaption] = useState('LarasSnap ♡');
  const [showDate, setShowDate] = useState(true);

  const [photos, setPhotos] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [flash, setFlash] = useState(false);
  const [stripUrl, setStripUrl] = useState('');

  const activeLayout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];
  const activeFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const maxSlots = activeLayout.count;

  const startCamera = useCallback(async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Browser tidak mendukung kamera. Gunakan tombol Upload Foto di bawah!');
      return;
    }
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraReady(true);
    } catch {
      setCameraReady(false);
      setCameraError('Kamera tidak aktif / izin ditolak. Anda tetap bisa Upload Foto!');
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [startCamera]);

  // Regenerate live preview strip whenever photos or styling change
  useEffect(() => {
    let active = true;
    renderPhotoStrip({
      photos,
      layoutId,
      themeId,
      filterId,
      stickerPackId,
      caption,
      showDate,
    }).then((url) => {
      if (active) setStripUrl(url);
    });
    return () => {
      active = false;
    };
  }, [photos, layoutId, themeId, filterId, stickerPackId, caption, showDate]);

  const snapFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');

    if (mirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    setFlash(true);
    setTimeout(() => setFlash(false), 380);
    if (soundOn) playShutter();

    return canvas.toDataURL('image/png');
  }, [mirrored, soundOn]);

  const waitCountdown = (seconds = 3) =>
    new Promise((resolve) => {
      let current = seconds;
      setCountdown(current);
      if (soundOn) playBeep(660, 0.08);

      const timer = setInterval(() => {
        current -= 1;
        if (current <= 0) {
          clearInterval(timer);
          setCountdown(null);
          resolve();
        } else {
          setCountdown(current);
          if (soundOn) playBeep(740, 0.08);
        }
      }, 900);
    });

  const handleAutoSession = async () => {
    if (!cameraReady || isCapturing) return;
    setIsCapturing(true);
    const taken = [];
    setPhotos([]);

    for (let i = 0; i < maxSlots; i++) {
      await waitCountdown(3);
      const shot = snapFrame();
      if (shot) {
        taken.push(shot);
        setPhotos([...taken]);
      }
      if (i < maxSlots - 1) {
        await new Promise((r) => setTimeout(r, 450));
      }
    }
    setIsCapturing(false);
  };

  const handleSingleShot = async () => {
    if (!cameraReady || isCapturing || photos.length >= maxSlots) return;
    setIsCapturing(true);
    await waitCountdown(3);
    const shot = snapFrame();
    if (shot) {
      setPhotos((prev) => [...prev.slice(0, maxSlots - 1), shot]);
    }
    setIsCapturing(false);
  };

  const handleUploadFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    Promise.all(
      files.slice(0, maxSlots).map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(file);
          })
      )
    ).then((imgs) => {
      setPhotos((prev) => [...prev, ...imgs].slice(0, maxSlots));
    });
    e.target.value = '';
  };

  const removeSlot = (idx) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDownload = () => {
    if (!stripUrl) return;
    const a = document.createElement('a');
    a.href = stripUrl;
    a.download = `LarasSnap_${layoutId}_${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">
            <Camera size={22} />
          </div>
          <div>
            <h1 className="brand-title">LarasSnap Photobooth ✨</h1>
            <p className="brand-sub">Cute Korean 4-Cut &amp; Retro Photo Strip Studio</p>
          </div>
        </div>

        <div className="topbar-pills">
          <button
            type="button"
            className="pill-btn"
            onClick={() => setMirrored((m) => !m)}
            title="Mirror Kamera"
          >
            <FlipHorizontal size={16} />
            <span>{mirrored ? 'Mirror ON' : 'Mirror OFF'}</span>
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setSoundOn((s) => !s)}
            title="Suara Shutter"
          >
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{soundOn ? 'Sound' : 'Mute'}</span>
          </button>
        </div>
      </header>

      <div className="studio-grid">
        {/* Left: Live Camera & Capture Controls */}
        <section className="card">
          <div className="camera-stage">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="camera-video"
              style={{
                display: cameraReady ? 'block' : 'none',
                transform: mirrored ? 'scaleX(-1)' : 'none',
                filter: activeFilter.css,
              }}
            />

            {!cameraReady && (
              <div className="camera-placeholder">
                <Camera size={40} style={{ color: '#fb7185' }} />
                <div style={{ fontWeight: 700, fontSize: '0.95rem', maxWidth: '340px' }}>
                  {cameraError || 'Menghubungkan kamera...'}
                </div>
                <button type="button" className="btn btn-primary" onClick={startCamera}>
                  Aktifkan Kamera
                </button>
              </div>
            )}

            <div className="pose-badge">
              Pose {Math.min(photos.length, maxSlots)} / {maxSlots}
            </div>

            {countdown !== null && (
              <div className="countdown-overlay">
                <div key={countdown} className="countdown-num">
                  {countdown}
                </div>
              </div>
            )}

            {flash && <div className="flash-overlay" />}
          </div>

          <div className="controls-row">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!cameraReady || isCapturing}
              onClick={handleAutoSession}
            >
              <Sparkles size={17} />
              <span>{isCapturing ? 'Sedang Memotret...' : `Mulai Otomatis (${maxSlots} Pose)`}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={!cameraReady || isCapturing || photos.length >= maxSlots}
              onClick={handleSingleShot}
            >
              <Camera size={17} />
              <span>Ambil 1 Foto</span>
            </button>

            <button
              type="button"
              className="btn btn-soft"
              disabled={isCapturing || photos.length >= maxSlots}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus size={17} />
              <span>Upload Foto</span>
            </button>

            {photos.length > 0 && (
              <button
                type="button"
                className="btn btn-soft"
                disabled={isCapturing}
                onClick={() => setPhotos([])}
              >
                <RotateCcw size={16} />
                <span>Reset</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleUploadFiles}
            />
          </div>

          <div className="section-label">✨ Filter Kamera</div>
          <div className="chip-grid">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`chip ${filterId === f.id ? 'active' : ''}`}
                onClick={() => setFilterId(f.id)}
              >
                {f.name}
              </button>
            ))}
          </div>

          <div className="section-label">📸 Slot Foto ({Math.min(photos.length, maxSlots)}/{maxSlots})</div>
          <div className="slots-row">
            {Array.from({ length: maxSlots }, (_, idx) => (
              <div key={idx} className={`slot-thumb ${photos[idx] ? 'filled' : ''}`}>
                {photos[idx] ? (
                  <>
                    <img
                      src={photos[idx]}
                      alt={`Pose ${idx + 1}`}
                      style={{ filter: activeFilter.css }}
                    />
                    <button
                      type="button"
                      className="slot-remove"
                      onClick={() => removeSlot(idx)}
                      aria-label={`Hapus pose ${idx + 1}`}
                    >
                      <X size={13} />
                    </button>
                  </>
                ) : (
                  <span>Pose #{idx + 1}</span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Right: Strip Customizer & Download */}
        <aside className="card">
          <div className="section-label" style={{ marginTop: 0 }}>🎀 Layout Strip</div>
          <div className="chip-grid">
            {LAYOUTS.map((l) => (
              <button
                key={l.id}
                type="button"
                className={`chip ${layoutId === l.id ? 'active' : ''}`}
                onClick={() => setLayoutId(l.id)}
              >
                {l.name}
              </button>
            ))}
          </div>

          <div className="section-label">🎨 Tema Frame Lucu</div>
          <div className="theme-swatches">
            {FRAME_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`theme-swatch ${themeId === t.id ? 'active' : ''}`}
                onClick={() => setThemeId(t.id)}
              >
                <span
                  className="swatch-dot"
                  style={{
                    background: t.bg2 ? `linear-gradient(135deg, ${t.bg}, ${t.bg2})` : t.bg,
                    borderColor: t.border,
                  }}
                />
                <span>{t.name}</span>
              </button>
            ))}
          </div>

          <div className="section-label">🧸 Stiker Lucu</div>
          <div className="chip-grid">
            {STICKER_PACKS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip ${stickerPackId === s.id ? 'active' : ''}`}
                onClick={() => setStickerPackId(s.id)}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="section-label">💬 Teks Bawah &amp; Tanggal</div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="text"
              className="input-cute"
              maxLength={28}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Tulis caption lucu..."
            />
            <button
              type="button"
              className={`chip ${showDate ? 'active' : ''}`}
              onClick={() => setShowDate((d) => !d)}
              style={{ whiteSpace: 'nowrap' }}
            >
              Tanggal
            </button>
          </div>

          <div className="chip-grid" style={{ marginTop: '10px' }}>
            {CAPTION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`chip chip-mini ${caption === preset ? 'active' : ''}`}
                onClick={() => setCaption(preset)}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="strip-preview-box">
            {stripUrl ? (
              <img src={stripUrl} alt="Live Photo Strip Preview" className="strip-preview-img" />
            ) : (
              <span>Memuat preview...</span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '16px' }}
            disabled={photos.length === 0}
            onClick={handleDownload}
          >
            <Download size={18} />
            <span>
              {photos.length === 0
                ? 'Ambil / Upload Foto Dulu Ya ✨'
                : 'Download Photo Strip (PNG)'}
            </span>
          </button>
        </aside>
      </div>
    </div>
  );
}
