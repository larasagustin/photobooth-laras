import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Download,
  FlipHorizontal,
  ImagePlus,
  Mail,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  SwitchCamera,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import WelcomeEnvelope from './components/WelcomeEnvelope';
import {
  CAPTION_PRESETS,
  FILTERS,
  FRAME_THEMES,
  LAYOUTS,
  STICKER_PACKS,
} from './data/boothConfig';
import { renderPhotoStrip } from './utils/renderStrip';
import { playBeep, playShutter } from './utils/sound';

const CUSTOMIZER_TABS = [
  { id: 'layout', label: '🎀 Layout' },
  { id: 'frame', label: '🎨 Frame' },
  { id: 'sticker', label: '🧸 Stiker' },
  { id: 'text', label: '💬 Teks' },
];

export default function App() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const nativeCameraRef = useRef(null);

  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState('frame');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState('user');
  const [mirrored, setMirrored] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [timerSec, setTimerSec] = useState(3);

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
  const [canShareFile, setCanShareFile] = useState(false);

  const activeLayout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];
  const activeFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const maxSlots = activeLayout.count;

  useEffect(() => {
    try {
      if (typeof navigator !== 'undefined' && navigator.canShare) {
        const testFile = new File(['x'], 'test.png', { type: 'image/png' });
        setCanShareFile(navigator.canShare({ files: [testFile] }));
      }
    } catch {
      setCanShareFile(false);
    }
  }, []);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const attachStreamToVideo = useCallback(async () => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    if (video.srcObject !== stream) {
      video.srcObject = stream;
    }
    try {
      await video.play();
    } catch {
      // Autoplay fallback handled by playsInline + muted
    }
  }, []);

  const startCamera = useCallback(
    async (requestedFacing = facingMode) => {
      setCameraError('');
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraReady(false);
        setCameraError(
          'Kamera live tidak didukung di browser ini (biasanya karena dibuka dari WhatsApp/IG). Buka lewat Safari/Chrome atau pakai tombol Kamera HP / Upload!'
        );
        return;
      }

      stopCameraStream();

      const hdConstraints = {
        video: {
          facingMode: { ideal: requestedFacing },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      };

      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia(hdConstraints);
        } catch {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: requestedFacing },
              audio: false,
            });
          } catch {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          }
        }

        streamRef.current = stream;
        setCameraReady(true);
        await attachStreamToVideo();
      } catch (err) {
        setCameraReady(false);
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          setCameraError(
            'Izin kamera diblokir. Jika membuka link dari WhatsApp/IG, ketuk ikon Safari/Chrome di pojok bawah lalu pilih Buka di Browser — atau pakai Kamera HP di bawah!'
          );
        } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
          setCameraError('Kamera tidak ditemukan. Kamu tetap bisa pakai Kamera HP atau Upload Foto!');
        } else {
          setCameraError(
            'Kamera belum aktif. Tap Aktifkan Kamera, buka via Safari/Chrome, atau gunakan Kamera HP di bawah!'
          );
        }
      }
    },
    [attachStreamToVideo, facingMode, stopCameraStream]
  );

  // Ensure video element always gets the active stream right after mounting
  useEffect(() => {
    if (!showWelcome && cameraReady) {
      attachStreamToVideo();
    }
  }, [showWelcome, cameraReady, attachStreamToVideo]);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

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

  const handleEnterStudio = () => {
    setShowWelcome(false);
    if (soundOn) playBeep(880, 0.08);
    startCamera(facingMode);
  };

  const handleToggleFacing = () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    setMirrored(next === 'user');
    startCamera(next);
  };

  const snapFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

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

  const waitCountdown = (seconds = timerSec) =>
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
      await waitCountdown(timerSec);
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
    await waitCountdown(timerSec);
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

  const handleShareStrip = async () => {
    if (!stripUrl || !navigator.share) return;
    try {
      const res = await fetch(stripUrl);
      const blob = await res.blob();
      const file = new File([blob], `LarasSnap_${layoutId}.png`, { type: 'image/png' });
      await navigator.share({
        files: [file],
        title: 'LarasSnap Photobooth ✨',
        text: 'Hasil foto strip lucuku dari LarasSnap ♡',
      });
    } catch {
      // User cancelled share sheet
    }
  };

  if (showWelcome) {
    return <WelcomeEnvelope onOpen={handleEnterStudio} />;
  }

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
            onClick={() => setShowWelcome(true)}
            title="Lihat Amplop Pembuka"
          >
            <Mail size={15} />
            <span>Amplop</span>
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={handleToggleFacing}
            title="Ganti Kamera Depan / Belakang"
          >
            <SwitchCamera size={15} />
            <span>{facingMode === 'user' ? 'Depan' : 'Belakang'}</span>
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setMirrored((m) => !m)}
            title="Mirror Kamera"
          >
            <FlipHorizontal size={15} />
            <span>{mirrored ? 'Mirror' : 'Normal'}</span>
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setTimerSec((t) => (t === 3 ? 5 : 3))}
            title="Durasi Hitung Mundur"
          >
            <Timer size={15} />
            <span>{timerSec}s</span>
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setSoundOn((s) => !s)}
            title="Suara Shutter"
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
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
                opacity: cameraReady ? 1 : 0,
                transform: mirrored ? 'scaleX(-1)' : 'none',
                filter: activeFilter.css,
              }}
            />

            {!cameraReady && (
              <div className="camera-placeholder">
                <div className="camera-icon-ring">
                  <Camera size={28} />
                </div>
                <div className="camera-error-text">
                  {cameraError || 'Menghubungkan kamera HD...'}
                </div>
                <div className="placeholder-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => startCamera(facingMode)}
                  >
                    Aktifkan Kamera ✨
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={photos.length >= maxSlots}
                    onClick={() => nativeCameraRef.current?.click()}
                  >
                    <Smartphone size={16} />
                    <span>Kamera HP</span>
                  </button>
                </div>
              </div>
            )}

            <div className="camera-hud-top">
              <div className="pose-badge">
                Pose {Math.min(photos.length, maxSlots)} / {maxSlots}
              </div>
              {cameraReady && (
                <div className="hd-badge">
                  <span className="rec-dot" /> HD LIVE
                </div>
              )}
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
              className="btn btn-primary btn-auto"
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

            {!cameraReady && (
              <button
                type="button"
                className="btn btn-secondary btn-auto"
                disabled={isCapturing || photos.length >= maxSlots}
                onClick={() => nativeCameraRef.current?.click()}
              >
                <Smartphone size={17} />
                <span>Foto Pakai Kamera HP</span>
              </button>
            )}

            {photos.length > 0 && (
              <button
                type="button"
                className="btn btn-soft btn-reset"
                disabled={isCapturing}
                onClick={() => setPhotos([])}
              >
                <RotateCcw size={16} />
                <span>Reset Semua Foto</span>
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
            <input
              ref={nativeCameraRef}
              type="file"
              accept="image/*"
              capture={facingMode === 'environment' ? 'environment' : 'user'}
              hidden
              onChange={handleUploadFiles}
            />
          </div>

          <div className="section-label">✨ Filter Kamera</div>
          <div className="option-grid option-grid-4">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`option-tile ${filterId === f.id ? 'active' : ''}`}
                onClick={() => setFilterId(f.id)}
              >
                {f.name}
              </button>
            ))}
          </div>

          <div className="section-label">
            📸 Slot Foto ({Math.min(photos.length, maxSlots)}/{maxSlots})
          </div>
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

        {/* Right: Organized Tabbed Customizer & Live Preview */}
        <aside className="card">
          <div className="customizer-tabs" role="tablist" aria-label="Pilih kustomisasi strip">
            {CUSTOMIZER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="tab-panel">
            {activeTab === 'layout' && (
              <div className="option-grid option-grid-2">
                {LAYOUTS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`option-tile ${layoutId === l.id ? 'active' : ''}`}
                    onClick={() => setLayoutId(l.id)}
                  >
                    {l.name}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'frame' && (
              <div className="option-grid option-grid-2">
                {FRAME_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-tile ${themeId === t.id ? 'active' : ''}`}
                    onClick={() => setThemeId(t.id)}
                  >
                    <span
                      className="swatch-dot"
                      style={{
                        background: t.bg2 ? `linear-gradient(135deg, ${t.bg}, ${t.bg2})` : t.bg,
                        borderColor: t.border,
                      }}
                    />
                    <span className="tile-label">{t.name}</span>
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'sticker' && (
              <div className="option-grid option-grid-2">
                {STICKER_PACKS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`option-tile ${stickerPackId === s.id ? 'active' : ''}`}
                    onClick={() => setStickerPackId(s.id)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'text' && (
              <div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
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
                    style={{ whiteSpace: 'nowrap', padding: '10px 14px' }}
                  >
                    Tanggal
                  </button>
                </div>

                <div className="option-grid option-grid-2">
                  {CAPTION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`option-tile ${caption === preset ? 'active' : ''}`}
                      onClick={() => setCaption(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="strip-preview-box">
            {stripUrl ? (
              <img src={stripUrl} alt="Live Photo Strip Preview" className="strip-preview-img" />
            ) : (
              <span>Memuat preview...</span>
            )}
          </div>

          <div className="download-actions">
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={photos.length === 0}
              onClick={handleDownload}
            >
              <Download size={18} />
              <span>
                {photos.length === 0
                  ? 'Ambil / Upload Foto Dulu Ya ✨'
                  : 'Download Photo Strip HD (PNG)'}
              </span>
            </button>

            {canShareFile && photos.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={handleShareStrip}
              >
                <Share2 size={17} />
                <span>Simpan ke Galeri / Share 📱</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
