import { FiUserPlus, FiUsers, FiPhone, FiMapPin, FiShield, FiCheckCircle } from "react-icons/fi";
import { BLOOD_GROUPS, POPULAR_LOCATIONS } from "../data/bloodData";

export default function RegisterDonorView({
  isMobile,
  name,
  setName,
  phone,
  setPhone,
  blood,
  setBlood,
  place,
  setPlace,
  consent,
  setConsent,
  isSubmitting,
  onSubmit
}) {
  const formContent = (
    <div className="register-main-card">
      <div className="register-card-header">
        <div className="reg-icon-badge">
          <FiUserPlus />
        </div>
        <h2 className="reg-title">Register as a Life Saver</h2>
        <p className="reg-subtitle">
          Your registration can help save a life in medical emergencies. Fill in your details below.
        </p>
      </div>

      <form onSubmit={onSubmit} className="form-body">
        {/* Visual Blood Group Selector Grid */}
        <div>
          <label className="form-group-label">
            Select Your Blood Group <span>*</span>
          </label>
          <div className="blood-selector-grid">
            {BLOOD_GROUPS.map((bg) => (
              <button
                type="button"
                key={bg}
                className={`blood-select-tile ${blood === bg ? "selected" : ""}`}
                onClick={() => setBlood(bg)}
              >
                <span>{bg}</span>
                <span className="tile-sub">
                  {bg === "O-" ? "Universal" : bg === "AB+" ? "Recipient" : "Group"}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Form Input Fields Grid */}
        <div className="form-inputs-grid">
          <div className="input-field-wrap">
            <label className="form-group-label">
              Full Name <span>*</span>
            </label>
            <div className="input-with-icon">
              <FiUsers className="field-icon" />
              <input
                type="text"
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-field-wrap">
            <label className="form-group-label">
              Phone Number <span>*</span>
            </label>
            <div className="input-with-icon">
              <FiPhone className="field-icon" />
              <input
                type="tel"
                inputMode="tel"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={10}
                required
              />
            </div>
          </div>
        </div>

        {/* City / Place Input */}
        <div className="input-field-wrap">
          <label className="form-group-label">
            City / Location <span>*</span>
          </label>
          <div className="input-with-icon">
            <FiMapPin className="field-icon" />
            <input
              type="text"
              placeholder="e.g. Calicut / Kochi"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              required
            />
          </div>

          {/* Popular Location Quick Tags */}
          <div className="quick-places-row">
            <span className="quick-places-label">Quick select:</span>
            {POPULAR_LOCATIONS.map((loc) => (
              <button
                type="button"
                key={loc}
                className={`quick-place-tag ${place.toLowerCase() === loc.toLowerCase() ? "active" : ""}`}
                onClick={() => setPlace(loc)}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* Consent Checkbox */}
        <label className="consent-checkbox-wrap">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span className="consent-text">
            I agree to be listed in the public directory and contacted by patients or hospitals in emergencies.
          </span>
        </label>

        {/* Submit Button */}
        <button type="submit" className="btn-submit-register" disabled={isSubmitting}>
          {isSubmitting ? (
            "Registering Donor..."
          ) : (
            <>
              <FiShield /> Complete Registration
            </>
          )}
        </button>
      </form>
    </div>
  );

  if (isMobile) {
    return <section className="register-card-container register-card-container--mobile">{formContent}</section>;
  }

  // PC Split View: Form on left + Live Donor Badge Preview & Pledge on right
  return (
    <section className="register-desktop-split">
      <div>{formContent}</div>

      <aside className="register-preview-panel">
        <div className="preview-card-shell">
          <div className="preview-eyebrow">LIVE DONOR CARD PREVIEW</div>
          <div className="donor-card donor-card--preview">
            <div className="donor-card-top">
              <div className="donor-blood-badge">{blood || "?"}</div>
              <div className="donor-profile-info">
                <div className="donor-name-row">
                  <h3 className="donor-name">{name.trim() || "Your Full Name"}</h3>
                  <FiCheckCircle className="verified-icon" />
                </div>
                <span className="donor-location-tag">
                  <FiMapPin className="icon-pin" />
                  <span>{place.trim() || "Your City / Hub"}</span>
                </span>
              </div>
            </div>
            <div className="donor-contact-box">
              <span className="phone-display">
                <FiPhone /> +91 {phone.trim() || "9876543210"}
              </span>
            </div>
          </div>
        </div>

        <div className="preview-tips-card">
          <h4>Before You Register</h4>
          <ul>
            <li>Age between 18 – 65 years & weight ≥ 50 kg</li>
            <li>Minimum 90 days since last whole blood donation</li>
            <li>Your phone is used solely for urgent blood requests</li>
          </ul>
        </div>
      </aside>
    </section>
  );
}
