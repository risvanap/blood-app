import {
  FiPhone,
  FiMapPin,
  FiEdit2,
  FiTrash2,
  FiShare2,
  FiCopy,
  FiCheck,
  FiCheckCircle,
  FiMessageSquare,
  FiCompass
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

export default function DonorCard({
  donor,
  isAdmin = false,
  copiedId,
  onCopyPhone,
  onShare,
  onEdit,
  onDelete,
  variant = "desktop"
}) {
  const cleanPhone = (donor.phone || "").toString().replace(/\D/g, "");
  const waHref = `https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(
    donor.name || ""
  )},%20we%20found%20your%20contact%20on%20DYS%20REDLINK%20(BLOOD%20DONATION%20ARMY).%20There%20is%20an%20urgent%20need%20for%20${encodeURIComponent(
    donor.blood || ""
  )}%20blood%20in%20${encodeURIComponent(donor.place || "")}.%20Could%20you%20please%20help?`;
  const smsHref = `sms:${cleanPhone}?body=URGENT%20BLOOD%20REQUEST:%20Need%20${encodeURIComponent(
    donor.blood || ""
  )}%20blood%20in%20${encodeURIComponent(donor.place || "")}.%20Patient%20in%20critical%20need.%20Can%20you%20please%20help?`;

  return (
    <article className={`donor-card donor-card--${variant}`}>
      <div className="donor-card-top">
        <div className="donor-blood-badge">{donor.blood}</div>

        <div className="donor-profile-info">
          <div className="donor-name-row">
            <h3 className="donor-name" title={donor.name}>
              {donor.name}
            </h3>
            <FiCheckCircle className="verified-icon" title="Voluntary Donor" />
          </div>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(donor.place || "")}`}
            target="_blank"
            rel="noreferrer"
            className="donor-location-tag"
            title="View on Google Maps"
          >
            <FiMapPin className="icon-pin" />
            <span>{donor.place}</span>
          </a>

          {donor.distance !== null && donor.distance !== undefined && (
            <div>
              <span className="distance-badge" title="Calculated distance from your location">
                <FiCompass /> ~{donor.distance} km away
              </span>
            </div>
          )}
        </div>

        <div className="card-top-actions">
          <button
            type="button"
            className="donor-card-edit-btn"
            onClick={() => onEdit(donor)}
            title="Edit Donor Details"
            aria-label={`Edit ${donor.name}`}
          >
            <FiEdit2 />
          </button>

          {isAdmin && (
            <button
              type="button"
              className="donor-card-menu-btn"
              onClick={() => onDelete(donor)}
              title="Remove Donor Record (Admin)"
              aria-label={`Remove ${donor.name}`}
            >
              <FiTrash2 />
            </button>
          )}
        </div>
      </div>

      {/* Contact display box */}
      <div className="donor-contact-box">
        <span className="phone-display">
          <FiPhone /> +91 {donor.phone}
        </span>
        <button
          type="button"
          className={`copy-phone-btn ${copiedId === donor.id ? "copied" : ""}`}
          onClick={() => onCopyPhone(donor.id, donor.phone)}
          title="Copy Number"
        >
          {copiedId === donor.id ? (
            <>
              <FiCheck /> Copied
            </>
          ) : (
            <>
              <FiCopy /> Copy
            </>
          )}
        </button>
      </div>

      {/* Action Buttons: Direct Call, WhatsApp, SMS & Share */}
      <div className="donor-action-buttons">
        <a href={`tel:${donor.phone}`} className="btn-action-call" title="Call Donor Directly">
          <FiPhone /> Call
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="btn-action-wa"
          title="Chat on WhatsApp"
        >
          <FaWhatsapp /> WhatsApp
        </a>

        <a href={smsHref} className="btn-action-sms" title="Send Instant SMS Alert">
          <FiMessageSquare /> SMS
        </a>

        <button
          type="button"
          className="btn-action-share"
          onClick={() => onShare(donor)}
          title="Share Donor Contact"
          aria-label="Share Donor Contact"
        >
          <FiShare2 />
        </button>
      </div>
    </article>
  );
}
