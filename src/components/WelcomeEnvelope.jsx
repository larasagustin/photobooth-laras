import { useState } from 'react';
import { ArrowRight, Camera, MailOpen, Sparkles } from 'lucide-react';

export default function WelcomeEnvelope({ onOpen }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleEnvelopeClick = () => {
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  return (
    <div className="welcome-screen">
      <div className="welcome-glow" aria-hidden="true" />

      <div className="welcome-content">
        <div className="welcome-tag">
          <Sparkles size={13} />
          <span>SELF-PORTRAIT 4-CUT STUDIO</span>
        </div>

        <h1 className="welcome-heading">
          Hi, Welcome to <em>LarasSnap</em>
        </h1>
        <p className="welcome-sub">
          Korean-style photo strips, film presets &amp; instant HD keepsakes.
        </p>

        <div
          className={`envelope-scene ${isOpen ? 'is-open' : ''}`}
          onClick={handleEnvelopeClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleEnvelopeClick();
          }}
          aria-label="Buka undangan studio LarasSnap"
        >
          <div className="envelope-back" />

          <div className="letter-card">
            <div className="letter-ribbon">PRIVATE STUDIO PASS • 2026</div>
            <h2 className="letter-title">
              Your <em>4-Cut Session</em> Awaits
            </h2>
            <p className="letter-desc">
              Curated film filters, minimalist &amp; chic frames, and crisp print-ready PNG exports directly from your browser.
            </p>
            <div className="letter-badges">
              <span>8 Film Filters</span>
              <span>12 Studio Frames</span>
              <span>HD Export</span>
            </div>
          </div>

          <div className="envelope-pocket">
            <span className="envelope-stamp">SEOUL • 04</span>
            <span className="envelope-to">For You ♡</span>
          </div>

          <div className="envelope-flap" />

          <div className="wax-seal" aria-hidden="true">
            <span className="wax-monogram">L</span>
          </div>
        </div>

        {!isOpen ? (
          <button
            type="button"
            className="btn btn-primary welcome-cta"
            onClick={() => setIsOpen(true)}
          >
            <MailOpen size={18} />
            <span>Open Invitation</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary welcome-cta"
            onClick={onOpen}
          >
            <Camera size={18} />
            <span>Enter Photo Studio</span>
            <ArrowRight size={17} />
          </button>
        )}

        <p className="welcome-hint">
          {!isOpen
            ? 'Tap the envelope to reveal your studio pass'
            : 'Camera permission will be requested next'}
        </p>
      </div>
    </div>
  );
}
