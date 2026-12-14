import {
  FiSearch,
  FiUserPlus,
  FiMoon,
  FiSun,
  FiUsers,
  FiPhone,
  FiBookOpen,
  FiChevronRight,
  FiLock,
  FiShield
} from "react-icons/fi";
import { FaHospital, FaBroadcastTower, FaWhatsapp } from "react-icons/fa";
import dysRedlinkEmblem from "../assets/dys-redlink-emblem.png";

export default function MobileLayout({
  activeTab,
  setActiveTab,
  isDarkMode,
  setIsDarkMode,
  donorsCount,
  displaySosRequests,
  isAdmin = false,
  onOpenAdminModal,
  onLogoutAdmin,
  onOpenSosModal,
  children
}) {
  const topSos = displaySosRequests[0];

  // Map PC-only tabs ("compatibility" -> "guide") when switching to Mobile
  const normalizedTab = activeTab === "compatibility" ? "guide" : activeTab;

  return (
    <div className="mob-shell">
      {/* --- Compact Native Mobile Top App Bar --- */}
      <header className="mob-header">
        <div className="mob-brand" onClick={() => setActiveTab("find")}>
          <div className="mob-logo-wrap">
            <img
              src={dysRedlinkEmblem}
              alt="DYS REDLINK Logo"
              className="mob-logo-img"
            />
          </div>
          <div className="mob-brand-text">
            <h1 className="mob-brand-title">
              DYS <span>REDLINK</span>
            </h1>
            <div className="mob-brand-sub">
              <span className="live-dot"></span> BLOOD DONATION ARMY
            </div>
          </div>
        </div>

        <div className="mob-header-right">
          <button
            type="button"
            className={`mob-admin-btn ${isAdmin ? "active" : ""}`}
            onClick={isAdmin ? onLogoutAdmin : onOpenAdminModal}
            aria-label={isAdmin ? "Lock Admin Mode" : "Admin Login"}
            title={isAdmin ? "Admin Mode Active (Tap to Lock)" : "Admin Login"}
          >
            {isAdmin ? <FiShield /> : <FiLock />}
            <span>{isAdmin ? "Admin" : ""}</span>
          </button>

          <div className="mob-stats-pill">
            <FiUsers />
            <strong>{donorsCount}</strong>
          </div>
          <button
            type="button"
            className="theme-toggle-btn mob-theme-btn"
            onClick={() => setIsDarkMode(!isDarkMode)}
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <FiSun /> : <FiMoon />}
          </button>
        </div>
      </header>

      {/* --- Mobile Scrollable Main Area --- */}
      <main className="mob-main">
        {/* Compact Emergency SOS Ticker on non-SOS tabs */}
        {normalizedTab !== "sos" && topSos && (
          <div className="mob-sos-ticker" onClick={() => setActiveTab("sos")}>
            <div className="mob-sos-ticker-left">
              <div className="sos-beacon-wrap">
                <span className="sos-beacon-dot"></span>
                <span className="sos-beacon-pulse"></span>
              </div>
              <div className="mob-sos-ticker-text">
                <strong>
                  SOS: {topSos.units}u {topSos.bloodGroup} • {topSos.city}
                </strong>
                <span>
                  {topSos.hospital} ({displaySosRequests.length} active)
                </span>
              </div>
            </div>
            <div className="mob-sos-ticker-actions" onClick={(e) => e.stopPropagation()}>
              <a href={`tel:${topSos.contactPhone}`} className="mob-ticker-call" aria-label="Call SOS">
                <FiPhone />
              </a>
              <button
                type="button"
                className="mob-ticker-more"
                onClick={() => setActiveTab("sos")}
                aria-label="Open SOS Alerts"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}

        {children}

        <footer className="mob-footer">
          <div className="mob-footer-org">DYS REDLINK • BLOOD DONATION ARMY</div>
          <div className="mob-footer-bottom">
            <span className="mob-footer-dev">Rishvan A P</span>
            <a
              href="https://wa.me/+918086380373"
              target="_blank"
              rel="noreferrer"
              className="mob-footer-wa"
            >
              <FaWhatsapp /> Support
            </a>
          </div>
        </footer>
      </main>

      {/* --- Floating SOS Broadcast Button (on Find & Banks tabs) --- */}
      {(normalizedTab === "find" || normalizedTab === "blood-banks") && (
        <button
          type="button"
          className="mob-sos-fab"
          onClick={onOpenSosModal}
          aria-label="Broadcast Emergency SOS"
        >
          <FaBroadcastTower />
          <span>SOS</span>
        </button>
      )}

      {/* --- Native Bottom Navigation Bar (5 Tabs) --- */}
      <nav className="mob-bottom-nav" aria-label="Mobile Navigation">
        <button
          type="button"
          className={`mob-nav-btn ${normalizedTab === "find" ? "active" : ""}`}
          onClick={() => setActiveTab("find")}
        >
          <FiSearch className="mob-nav-icon" />
          <span>Donors</span>
        </button>

        <button
          type="button"
          className={`mob-nav-btn ${normalizedTab === "sos" ? "active" : ""}`}
          onClick={() => setActiveTab("sos")}
        >
          <span className="mob-nav-icon-wrap">
            <FaBroadcastTower className="mob-nav-icon" />
            {displaySosRequests.length > 0 && (
              <span className="mob-nav-badge">{displaySosRequests.length}</span>
            )}
          </span>
          <span>SOS</span>
        </button>

        <button
          type="button"
          className={`mob-nav-btn mob-nav-btn--center ${normalizedTab === "register" ? "active" : ""}`}
          onClick={() => setActiveTab("register")}
        >
          <span className="mob-center-fab">
            <FiUserPlus />
          </span>
          <span>Donate</span>
        </button>

        <button
          type="button"
          className={`mob-nav-btn ${normalizedTab === "blood-banks" ? "active" : ""}`}
          onClick={() => setActiveTab("blood-banks")}
        >
          <FaHospital className="mob-nav-icon" />
          <span>Banks</span>
        </button>

        <button
          type="button"
          className={`mob-nav-btn ${normalizedTab === "guide" ? "active" : ""}`}
          onClick={() => setActiveTab("guide")}
        >
          <FiBookOpen className="mob-nav-icon" />
          <span>Guide</span>
        </button>
      </nav>
    </div>
  );
}
