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
        <span className="float-item f4">💌</span>
        <span className="float-item f5">🧸</span>
        <span className="float-item f6">🌸</span>
      </div>

      <div className="welcome-content">
        <div className="welcome-tag">
          <Sparkles size={14} />
          <span>Special Studio Invitation</span>
        </div>

        <h1 className="welcome-heading">
          Hi! Welcome to <span>LarasSnap ♡</span>
        </h1>
        <p className="welcome-sub">
          Cute Korean 4-Cut &amp; Retro Photo Strip Studio
        </p>

        <div
          className={`envelope-scene ${isOpen ? 'is-open' : ''}`}
          onClick={handleEnvelopeClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleEnvelopeClick();
          }}
          aria-label="Amplop pembuka LarasSnap Photobooth"
        >
          <div className="envelope-back" />

          <div className="letter-card">
            <div className="letter-ribbon">♡ SURAT UNDANGAN STUDIO ♡</div>
            <h2 className="letter-title">Siap Foto Gemas Hari Ini? ✨</h2>
            <p className="letter-desc">
              Pilih layout 4-cut, frame lucu, stiker gemas &amp; simpan hasil HD langsung ke galeri!
            </p>
            <div className="letter-badges">
              <span>🎞️ 6 Layout</span>
              <span>🎨 12 Frame</span>
              <span>🧸 10 Stiker</span>
            </div>
          </div>

          <div className="envelope-pocket">
            <span className="envelope-stamp">🍓</span>
            <span className="envelope-to">To: You ♡</span>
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
            <MailOpen size={19} />
            <span>Buka Amplop Lucu 💌</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary welcome-cta"
            onClick={onOpen}
          >
            <Camera size={19} />
            <span>Masuk Studio &amp; Mulai Foto ✨</span>
          </button>
        )}

        <p className="welcome-hint">
          {!isOpen
            ? 'Ketuk amplop atau tombol di atas untuk membuka surat 💌'
            : 'Ketuk tombol di atas untuk mengaktifkan kamera 📸'}
        </p>
      </div>
    </div>
  );
}
