import { useEffect } from "react";
import {
  FiAward,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiMapPin,
  FiUsers,
  FiX,
  FiZoomIn
} from "react-icons/fi";

import campCertificateImg from "../assets/gallery/camp-certificate.jpg";
import campTrophyImg from "../assets/gallery/camp-trophy.jpg";
import campCertHandoverImg from "../assets/gallery/camp-cert-handover.jpg";
import campTeamAwardImg from "../assets/gallery/camp-team-award.jpg";

export const CAMP_GALLERY_ITEMS = [
  {
    id: "camp-cert",
    src: campCertificateImg,
    orientation: "landscape",
    badge: "KSACS / KSBTC Certificate",
    title: "Official Blood Camp Recognition",
    caption:
      "Certified by Kerala State AIDS Control Society & KSBTC for organizing the Voluntary Blood Donation Camp at Palamadam on 07.06.2026 with 27 donors."
  },
  {
    id: "camp-handover",
    src: campCertHandoverImg,
    orientation: "landscape",
    badge: "Certificate Presentation",
    title: "Receiving Camp Appreciation Certificate",
    caption:
      "Dhanya Yuvajana Samithy Palamadam organizers receiving the official KSBTC Blood Donation Camp certificate from Blood Centre officials."
  },
  {
    id: "camp-trophy",
    src: campTrophyImg,
    orientation: "portrait",
    badge: "Memento & Honour",
    title: "Blood Centre Appreciation Trophy",
    caption:
      "Presented by Blood Centre, Govt. District Hospital Perinthalmanna for outstanding efforts in organizing life-saving blood donation volunteers."
  },
  {
    id: "camp-team",
    src: campTeamAwardImg,
    orientation: "portrait",
    badge: "Volunteer Team",
    title: "Palamadam Blood Donation Army Volunteers",
    caption:
      "DYS Palamadam team and volunteers honoured with the appreciation trophy and certificates for the 27-donor voluntary blood camp."
  }
];

export function GalleryLightbox({ activeIndex, onClose, onSelectIndex }) {
  useEffect(() => {
    if (activeIndex === null || activeIndex === undefined) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        onSelectIndex((activeIndex + 1) % CAMP_GALLERY_ITEMS.length);
      }
      if (e.key === "ArrowLeft") {
        onSelectIndex((activeIndex - 1 + CAMP_GALLERY_ITEMS.length) % CAMP_GALLERY_ITEMS.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, onClose, onSelectIndex]);

  if (activeIndex === null || activeIndex === undefined) return null;
  const item = CAMP_GALLERY_ITEMS[activeIndex];
  if (!item) return null;

  const prevIndex = (activeIndex - 1 + CAMP_GALLERY_ITEMS.length) % CAMP_GALLERY_ITEMS.length;
  const nextIndex = (activeIndex + 1) % CAMP_GALLERY_ITEMS.length;

  return (
    <div className="lightbox-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-topbar">
          <span className="lightbox-counter">
            {activeIndex + 1} / {CAMP_GALLERY_ITEMS.length} • {item.badge}
          </span>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close image preview"
          >
            <FiX />
          </button>
        </div>

        <div className="lightbox-stage">
          <button
            type="button"
            className="lightbox-nav-btn lightbox-nav-btn--prev"
            onClick={() => onSelectIndex(prevIndex)}
            aria-label="Previous photo"
          >
            <FiChevronLeft />
          </button>

          <img src={item.src} alt={item.title} className="lightbox-img" />

          <button
            type="button"
            className="lightbox-nav-btn lightbox-nav-btn--next"
            onClick={() => onSelectIndex(nextIndex)}
            aria-label="Next photo"
          >
            <FiChevronRight />
          </button>
        </div>

        <div className="lightbox-caption">
          <h4>{item.title}</h4>
          <p>{item.caption}</p>
        </div>
      </div>
    </div>
  );
}

export function CampSpotlightStrip({ onOpenPhoto, onOpenGalleryTab }) {
  return (
    <section className="camp-spotlight-card">
      <div className="camp-spotlight-header">
        <div>
          <span className="camp-spotlight-eyebrow">
            <FiAward /> Camp Recognition • 07 Jun 2026
          </span>
          <h3 className="camp-spotlight-title">
            Dhanya Yuvajana Samithy Palamadam • 27 Donors
          </h3>
        </div>
        {onOpenGalleryTab && (
          <button type="button" className="camp-spotlight-btn" onClick={onOpenGalleryTab}>
            View All
          </button>
        )}
      </div>

      <div className="camp-spotlight-thumbs">
        {CAMP_GALLERY_ITEMS.map((item, idx) => (
          <button
            type="button"
            key={item.id}
            className="camp-thumb-btn"
            onClick={() => onOpenPhoto(idx)}
            title={item.title}
          >
            <img src={item.src} alt={item.title} loading="lazy" />
            <span className="camp-thumb-zoom">
              <FiZoomIn />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function CampGalleryView({ isMobile, onOpenPhoto }) {
  return (
    <section className={`camp-gallery-section ${isMobile ? "camp-gallery-section--mobile" : ""}`}>
      {/* Recognition Banner */}
      <div className="camp-hero-card">
        <div className="camp-hero-badge">
          <FiAward /> KSACS & KSBTC Certified Camp
        </div>
        <h2 className="camp-hero-title">
          Voluntary Blood Donation Camp — Palamadam
        </h2>
        <p className="camp-hero-desc">
          Successfully organized by <strong>Dhanya Yuvajana Samithy Palamadam</strong> with the support of{" "}
          <strong>Blood Centre, Govt. District Hospital Perinthalmanna</strong>.
        </p>

        <div className="camp-stats-row">
          <div className="camp-stat-pill">
            <FiUsers />
            <span>
              <strong>27</strong> Voluntary Donors
            </span>
          </div>
          <div className="camp-stat-pill">
            <FiCalendar />
            <span>07 June 2026</span>
          </div>
          <div className="camp-stat-pill">
            <FiMapPin />
            <span>Palamadam • DH Perinthalmanna</span>
          </div>
        </div>
      </div>

      {/* 2x2 Balanced Photo Grid (Row 1 Landscape 4:3, Row 2 Portrait 3:4) */}
      <div className="camp-gallery-grid">
        {CAMP_GALLERY_ITEMS.map((item, idx) => (
          <article
            key={item.id}
            className={`camp-photo-card camp-photo-card--${item.orientation}`}
            onClick={() => onOpenPhoto(idx)}
          >
            <div className="camp-photo-frame">
              <img src={item.src} alt={item.title} loading="lazy" />
              <span className="camp-photo-badge">{item.badge}</span>
              <span className="camp-photo-zoom-pill">
                <FiZoomIn /> View
              </span>
            </div>
            <div className="camp-photo-body">
              <h3>{item.title}</h3>
              <p>{item.caption}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
