import { APK_URL } from '@/config';
import { Icon } from './Icons';
import { PhoneMockup } from './PhoneMockup';
import { PhoneTilt } from './PhoneTilt';

export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-shell">
        <div className="hero-copy-wrap">
          <div className="hero-copy">
            <h1 className="hero-title">
              <span>Split the bill.</span>
              <span>Keep the memories.</span>
            </h1>

            <p className="hero-lede">
              Splivia is an Android app for splitting expenses with friends and roommates. Track shared bills, see who owes whom and settle up.
            </p>

            <div className="hero-actions">
              <a
                href={APK_URL}
                className="btn btn-primary"
                title="Download"
              >
                <Icon name="download" size={17} />
                Download
              </a>
              <a href="#features" className="hero-link">
                See how it works
                <Icon name="arrow-right" size={16} />
              </a>
            </div>

            <p className="hero-status">
              Latest release · Android 7.0+ · Direct APK, no Play Store needed.
            </p>
          </div>
        </div>

        <div className="hero-stage">
          <span className="stage-figure" aria-hidden="true">
            ₹3,480
          </span>
          <div className="hero-phone">
            <PhoneTilt>
              <PhoneMockup />
            </PhoneTilt>
          </div>
        </div>
      </div>
    </section>
  );
}
