import {
  FiSearch,
  FiUserPlus,
  FiDroplet,
  FiInfo,
  FiUsers,
  FiMoon,
  FiSun,
  FiPhone,
  FiArrowRight,
  FiAward,
  FiLock,
  FiUnlock
} from "react-icons/fi";
import { FaHospital, FaBroadcastTower, FaWhatsapp } from "react-icons/fa";
import dysRedlinkEmblem from "../assets/dys-redlink-emblem.png";
import { BLOOD_GROUPS, EMERGENCY_HELPLINES } from "../data/bloodData";
import { CAMP_GALLERY_ITEMS } from "../components/CampGalleryView";
import { SosRequestCard } from "../components/SosAlertsView";

const PAGE_META = {
  find: {
    title: "Find Blood Donors",
    subtitle: "Search verified voluntary donors by blood group, city, or GPS distance"
  },
  sos: {
    title: "Live Emergency SOS",
    subtitle: "Critical blood requirements broadcasted live across the network"
  },
  register: {
    title: "Donor Registration",
    subtitle: "Join the DYS REDLINK (BLOOD DONATION ARMY) voluntary network and help save lives"
  },
  "blood-banks": {
    title: "Blood Banks & Hospitals",
    subtitle: "Certified 24/7 blood centres, component availability & emergency helplines"
  },
  compatibility: {
    title: "Compatibility Matrix",
    subtitle: "Interactive donor & recipient blood group matching guide"
  },
  guide: {
    title: "Donor Eligibility Checklist",
    subtitle: "Essential medical criteria and pre-donation care instructions"
  },
  gallery: {
    title: "Blood Camp Gallery & Recognition",
    subtitle: "Dhanya Yuvajana Samithy Palamadam • Voluntary Blood Donation Camp (27 Donors)"
  }
};

export default function DesktopLayout({
  activeTab,
  setActiveTab,
  isDarkMode,
  setIsDarkMode,
  donorsCount,
  filteredDonorsCount,
  filteredHospitalsCount,
  bloodCounts,
  selectedBlood,
  onQuickSelectBlood,
  displaySosRequests,
  nowMs,
  isAdmin = false,
  onOpenAdminModal,
  onLogoutAdmin,
  onOpenSosModal,
  onShareSos,
  onEditSos,
  onResolveSos,
  children
}) {
  const meta = PAGE_META[activeTab] || PAGE_META.find;
  const showRightRail = activeTab !== "sos";

  const navItems = [
    { id: "find", label: "Find Donors", icon: <FiSearch />, badge: filteredDonorsCount },
    { id: "sos", label: "Live SOS Alerts", icon: <FaBroadcastTower />, badge: displaySosRequests.length, isSos: true },
    { id: "register", label: "Register Donor", icon: <FiUserPlus /> },
    { id: "blood-banks", label: "Blood Banks", icon: <FaHospital />, badge: filteredHospitalsCount },
    { id: "gallery", label: "Camp Gallery", icon: <FiAward />, badge: CAMP_GALLERY_ITEMS.length },
    { id: "compatibility", label: "Compatibility", icon: <FiDroplet /> },
    { id: "guide", label: "Donor Checklist", icon: <FiInfo /> }
  ];

  return (
    <div className="pc-shell">
      {/* --- Left Fixed Navigation Sidebar --- */}
      <aside className="pc-sidebar">
        <div className="pc-sidebar-top">
          <div className="brand-section" onClick={() => setActiveTab("find")}>
            <div className="brand-logo-wrap">
              <img
                src={dysRedlinkEmblem}
                alt="DYS REDLINK Logo"
                className="brand-logo-img"
              />
            </div>
            <div className="brand-info">
              <h1 className="brand-title">
                DYS <span>REDLINK</span>
              </h1>
              <div className="brand-subtitle">
                <span className="live-dot"></span> BLOOD DONATION ARMY
              </div>
            </div>
          </div>

          <nav className="pc-nav-list" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`pc-nav-item ${activeTab === item.id ? "active" : ""} ${
                  item.isSos ? "pc-nav-item--sos" : ""
                }`}
                onClick={() => setActiveTab(item.id)}
              >
                <span className="pc-nav-icon">{item.icon}</span>
                <span className="pc-nav-label">{item.label}</span>
                {item.badge !== undefined && (
                  <span className={`pc-nav-badge ${item.isSos ? "sos" : ""}`}>{item.badge}</span>
                )}
              </button>
            ))}
          </nav>

          {/* Live Blood Inventory Quick Filter */}
          <div className="pc-sidebar-inventory">
            <div className="pc-sidebar-section-title">Live Donor Availability</div>
            <div className="pc-mini-blood-grid">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  type="button"
                  key={bg}
                  className={`pc-mini-blood-tile ${
                    activeTab === "find" && selectedBlood === bg ? "active" : ""
                  }`}
                  onClick={() => onQuickSelectBlood(bg)}
                  title={`Filter ${bg} donors`}
                >
                  <span className="pc-mini-bg">{bg}</span>
                  <span className="pc-mini-count">{bloodCounts[bg] || 0}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pc-sidebar-footer">
          {isAdmin ? (
            <button
              type="button"
              className="pc-admin-btn active"
              onClick={onLogoutAdmin}
              title="Lock Admin Mode"
            >
              <FiUnlock />
              <span>Admin Active (Lock)</span>
            </button>
          ) : (
            <button
              type="button"
              className="pc-admin-btn"
              onClick={onOpenAdminModal}
              title="Admin Login for Delete Permission"
            >
              <FiLock />
              <span>Admin Login</span>
            </button>
          )}

          <button
            type="button"
            className="pc-theme-btn"
            onClick={() => setIsDarkMode(!isDarkMode)}
          >
            {isDarkMode ? <FiSun /> : <FiMoon />}
            <span>{isDarkMode ? "Light Theme" : "Dark Theme"}</span>
          </button>

          <a
            href="https://wa.me/+918086380373"
            target="_blank"
            rel="noreferrer"
            className="pc-dev-link"
          >
            <FaWhatsapp /> Contact Developer
          </a>
        </div>
      </aside>

      {/* --- Center Workspace + Right Live SOS Rail --- */}
      <div className="pc-workspace">
        {/* Top Command Header */}
        <header className="pc-topbar">
          <div className="pc-topbar-title-area">
            <h2 className="pc-page-title">{meta.title}</h2>
            <p className="pc-page-subtitle">{meta.subtitle}</p>
          </div>

          <div className="pc-topbar-actions">
            <div className="stats-pill" title="Total registered life savers">
              <FiUsers />
              <span>
                Active Donors: <strong>{donorsCount}</strong>
              </span>
            </div>

            {activeTab !== "register" && (
              <button
                type="button"
                className="pc-btn-secondary"
                onClick={() => setActiveTab("register")}
              >
                <FiUserPlus /> Register Donor
              </button>
            )}

            <button type="button" className="btn-open-sos" onClick={onOpenSosModal}>
              <FaBroadcastTower /> Broadcast SOS
            </button>
          </div>
        </header>

        {/* Content + Right Rail Grid */}
        <div className={`pc-content-grid ${showRightRail ? "with-rail" : "full-width"}`}>
          <main className="pc-main-pane">
            {children}

            <footer className="pc-inline-footer">
              <div className="pc-footer-stack">
                <strong className="pc-footer-org">DYS REDLINK • BLOOD DONATION ARMY</strong>
                <div className="pc-footer-bottom">
                  <span>
                    Rishvan A P
                  </span>
                  <div className="pc-footer-right">
                    <a
                      href="https://wa.me/+918086380373"
                      target="_blank"
                      rel="noreferrer"
                      className="mob-footer-wa"
                    >
                      <FaWhatsapp /> Support
                    </a>
                    <span className="footer-badge">PC Interface • v2.1</span>
                  </div>
                </div>
              </div>
            </footer>
          </main>

          {/* Right Live SOS Rail */}
          {showRightRail && (
            <aside className="pc-sos-rail">
              <div className="pc-rail-card">
                <div className="pc-rail-header">
                  <div className="pc-rail-title-wrap">
                    <span className="sos-beacon-dot"></span>
                    <h3>Live SOS Feed</h3>
                  </div>
                  <button
                    type="button"
                    className="pc-rail-link"
                    onClick={() => setActiveTab("sos")}
                  >
                    View All ({displaySosRequests.length}) <FiArrowRight />
                  </button>
                </div>

                <div className="pc-rail-list">
                  {displaySosRequests.length > 0 ? (
                    displaySosRequests.slice(0, 4).map((req) => (
                      <SosRequestCard
                        key={req.id}
                        req={req}
                        nowMs={nowMs}
                        isAdmin={isAdmin}
                        onShareSos={onShareSos}
                        onEditSos={onEditSos}
                        onResolveSos={onResolveSos}
                        compact={true}
                      />
                    ))
                  ) : (
                    <div className="pc-rail-empty">
                      <p>No active emergency SOS requests right now.</p>
                      <small>Live requests posted by attendants will appear here immediately.</small>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn-open-sos pc-rail-post-btn"
                  onClick={onOpenSosModal}
                >
                  <FaBroadcastTower /> Post Urgent Blood Need
                </button>
              </div>

              <div className="pc-rail-card pc-rail-helplines">
                <div className="pc-rail-header">
                  <h3>24/7 Helplines</h3>
                </div>
                <div className="pc-rail-helpline-list">
                  {EMERGENCY_HELPLINES.map((h) => (
                    <a key={h.id} href={`tel:${h.phone}`} className="pc-rail-helpline-item">
                      <div>
                        <strong>{h.title}</strong>
                        <span>{h.subtitle}</span>
                      </div>
                      <span className="pc-rail-dial">
                        <FiPhone /> {h.phone}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
