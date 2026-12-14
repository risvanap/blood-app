import { useState } from "react";
import { FiAward, FiDroplet, FiCheckCircle, FiUsers, FiHeart, FiShield } from "react-icons/fi";
import { COMPATIBILITY_DATA, BLOOD_GROUPS } from "../data/bloodData";
import CampGalleryView from "./CampGalleryView";

export function CompatibilitySection({ isMobile }) {
  const [selectedGroup, setSelectedGroup] = useState(null);
  const activeRow = COMPATIBILITY_DATA.find((r) => r.group === selectedGroup);

  return (
    <div className="guide-card">
      <h3 className="guide-card-title">
        <FiDroplet style={{ color: "var(--primary)" }} /> Blood Type Compatibility Guide
      </h3>
      <p className="guide-card-desc">
        Select any blood group below to inspect donor and recipient compatibility instantly.
      </p>

      {/* Interactive Quick Selector */}
      <div className="compat-quick-picker">
        {BLOOD_GROUPS.map((bg) => (
          <button
            type="button"
            key={bg}
            className={`blood-chip-btn ${selectedGroup === bg ? "active" : ""}`}
            onClick={() => setSelectedGroup(selectedGroup === bg ? null : bg)}
          >
            {bg}
          </button>
        ))}
      </div>

      {activeRow && (
        <div className="compat-highlight-banner">
          <div>
            <span className="compat-highlight-label">Selected Group:</span>
            <strong className="compat-highlight-group">{activeRow.group}</strong>
          </div>
          <div className="compat-highlight-cols">
            <div>
              <small>Can Donate To</small>
              <p>{activeRow.canGive}</p>
            </div>
            <div>
              <small>Can Receive From</small>
              <p>{activeRow.canReceive}</p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile renders stacked cards; PC renders full matrix table */}
      {isMobile ? (
        <div className="compat-mobile-cards">
          {COMPATIBILITY_DATA.map((row) => (
            <div
              key={row.group}
              className={`compat-mobile-card ${selectedGroup === row.group ? "selected" : ""}`}
              onClick={() => setSelectedGroup(selectedGroup === row.group ? null : row.group)}
            >
              <div className="compat-mobile-top">
                <span
                  className={`pill-type ${row.group === "O-" || row.group === "AB+" ? "universal" : ""}`}
                >
                  {row.group}
                </span>
                <span className="compat-role-tag">
                  {row.group === "O-"
                    ? "Universal Donor"
                    : row.group === "AB+"
                    ? "Universal Recipient"
                    : "Standard Match"}
                </span>
              </div>
              <div className="compat-mobile-rows">
                <div>
                  <span className="compat-sub-label">Gives to:</span>
                  <div>
                    {row.canGive.split(", ").map((item, i) => (
                      <span key={i} className="compat-pill">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="compat-sub-label">Receives from:</span>
                  <div>
                    {row.canReceive.split(", ").map((item, i) => (
                      <span key={i} className="compat-pill">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="matrix-table-wrap">
          <table className="matrix-table">
            <thead>
              <tr>
                <th>Blood Group</th>
                <th>Can Donate To (Give)</th>
                <th>Can Receive Blood From</th>
                <th>Special Category</th>
              </tr>
            </thead>
            <tbody>
              {COMPATIBILITY_DATA.map((row) => (
                <tr
                  key={row.group}
                  className={selectedGroup === row.group ? "matrix-row-selected" : ""}
                  onClick={() => setSelectedGroup(selectedGroup === row.group ? null : row.group)}
                  style={{ cursor: "pointer" }}
                >
                  <td>
                    <span
                      className={`pill-type ${row.group === "O-" || row.group === "AB+" ? "universal" : ""}`}
                    >
                      {row.group}
                    </span>
                  </td>
                  <td>
                    {row.canGive.split(", ").map((item, i) => (
                      <span key={i} className="compat-pill">
                        {item}
                      </span>
                    ))}
                  </td>
                  <td>
                    {row.canReceive.split(", ").map((item, i) => (
                      <span key={i} className="compat-pill">
                        {item}
                      </span>
                    ))}
                  </td>
                  <td>
                    {row.group === "O-" && <strong>Universal Donor</strong>}
                    {row.group === "AB+" && <strong>Universal Recipient</strong>}
                    {row.group !== "O-" && row.group !== "AB+" && "Standard Match"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function ChecklistSection() {
  return (
    <div className="guide-card">
      <h3 className="guide-card-title">
        <FiCheckCircle style={{ color: "var(--accent-success)" }} /> Blood Donation Eligibility Criteria
      </h3>
      <p className="guide-card-desc">
        Before donating blood, please review the standard medical checklist below to ensure safety for both the donor and recipient.
      </p>

      <div className="checklist-grid">
        <div className="checklist-item-card">
          <div className="checklist-icon">
            <FiUsers />
          </div>
          <div className="checklist-content">
            <h4>Age & Weight</h4>
            <p>Must be between 18 to 65 years old and have a minimum body weight of 50 kg (110 lbs).</p>
          </div>
        </div>

        <div className="checklist-item-card">
          <div className="checklist-icon">
            <FiHeart />
          </div>
          <div className="checklist-content">
            <h4>Health & Vitals</h4>
            <p>
              Hemoglobin level should be at least 12.5 g/dL. Normal blood pressure and temperature required.
            </p>
          </div>
        </div>

        <div className="checklist-item-card">
          <div className="checklist-icon">
            <FiShield />
          </div>
          <div className="checklist-content">
            <h4>Interval Between Donations</h4>
            <p>
              At least 3 months (90 days) for men and 4 months (120 days) for women between whole blood donations.
            </p>
          </div>
        </div>

        <div className="checklist-item-card">
          <div className="checklist-icon">
            <FiDroplet />
          </div>
          <div className="checklist-content">
            <h4>Pre-Donation Care</h4>
            <p>
              Drink plenty of fluids (500ml of water), eat a wholesome low-fat meal, and avoid smoking/alcohol 24 hours prior.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MobileGuideHub({ onOpenPhoto }) {
  const [subTab, setSubTab] = useState("compatibility");

  return (
    <section className="mobile-guide-hub">
      <div className="segmented-pill-switch segmented-pill-switch--three">
        <button
          type="button"
          className={`segmented-pill-btn ${subTab === "compatibility" ? "active" : ""}`}
          onClick={() => setSubTab("compatibility")}
        >
          <FiDroplet /> Compatibility
        </button>
        <button
          type="button"
          className={`segmented-pill-btn ${subTab === "checklist" ? "active" : ""}`}
          onClick={() => setSubTab("checklist")}
        >
          <FiCheckCircle /> Checklist
        </button>
        <button
          type="button"
          className={`segmented-pill-btn ${subTab === "camp" ? "active" : ""}`}
          onClick={() => setSubTab("camp")}
        >
          <FiAward /> Camp Photos
        </button>
      </div>

      {subTab === "compatibility" && <CompatibilitySection isMobile={true} />}
      {subTab === "checklist" && <ChecklistSection />}
      {subTab === "camp" && <CampGalleryView isMobile={true} onOpenPhoto={onOpenPhoto} />}
    </section>
  );
}
