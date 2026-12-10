import { useState } from 'react';
import { Camera, Heart, MailOpen, Sparkles } from 'lucide-react';

export default function WelcomeEnvelope({ onOpen }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleEnvelopeClick = () => {
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  return (
    <div className="welcome-screen">
      <div className="welcome-sparkles" aria-hidden="true">
        <span className="float-item f1">✨</span>
        <span className="float-item f2">🎀</span>
        <span className="float-item f3">🍓</span>
        <span className="float-item f4">🩷</span>
        <span className="float-item f5">🧸</span>
        <span className="float-item f6">🌸</span>
      </div>

      <div className="welcome-content">
        <div className="welcome-tag">
          <Sparkles size={13} />
          <span>CUTE KOREAN PHOTOBOOTH</span>
        </div>

        <h1 className="welcome-heading">
          Hi! Welcome to <span>LarasSnap ♡</span>
        </h1>
        <p className="welcome-sub">
          Studio foto 4-cut paling gemas dengan filter cantik &amp; frame lucu!
        </p>

        <div
          className={`envelope-scene ${isOpen ? 'is-open' : ''}`}
          onClick={handleEnvelopeClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleEnvelopeClick();
          }}
          aria-label="Buka amplop LarasSnap Photobooth"
        >
          <div className="envelope-back" />

          <div className="letter-card">
            <div className="letter-ribbon">♡ SPECIAL STUDIO INVITE ♡</div>
            <h2 className="letter-title">Siap Foto Gemas Hari Ini? 🎀</h2>
            <p className="letter-desc">
              Ada 8 filter cantik bikin glowing, 12 frame lucu, stiker gemas &amp; bisa langsung simpan ke galeri!
            </p>
            <div className="letter-badges">
              <span>🎞️ 6 Layout</span>
              <span>🎨 12 Frame</span>
              <span>✨ 8 Filter</span>
            </div>
          </div>

          <div className="envelope-pocket">
            <span className="envelope-stamp">🍓</span>
            <span className="envelope-to">For You ♡</span>
          </div>

          <div className="envelope-flap" />

          <div className="wax-seal" aria-hidden="true">
            <Heart size={20} fill="#ffffff" />
          </div>
        </div>

        {!isOpen ? (
          <button
            type="button"
            className="btn btn-primary welcome-cta"
            onClick={() => setIsOpen(true)}
          >
            <MailOpen size={18} />
            <span>Buka Amplop Lucu 💌</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary welcome-cta"
            onClick={onOpen}
          >
            <Camera size={18} />
            <span>Masuk Studio &amp; Mulai Foto ✨</span>
          </button>
        )}

        <p className="welcome-hint">
          {!isOpen
            ? 'Ketuk amplop atau tombol di atas untuk buka surat 💌'
            : 'Klik tombol di atas untuk menyalakan kamera 📸'}
        </p>
      </div>
    </div>
  );
}
