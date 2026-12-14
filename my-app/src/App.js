import { useState, useEffect, useMemo, useRef } from "react";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot
} from "firebase/firestore";
import { FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";
import "./App.css";

import {
  BLOOD_GROUPS,
  HOSPITALS_DATA,
  ADMIN_PASSCODE,
  calculateDistance,
  getCoordsForPlace,
  computeSosExpiryIso,
  isSosExpired
} from "./data/bloodData";
import { useViewport } from "./hooks/useViewport";
import DesktopLayout from "./layouts/DesktopLayout";
import MobileLayout from "./layouts/MobileLayout";
import DonorDirectoryView from "./components/DonorDirectoryView";
import SosAlertsView from "./components/SosAlertsView";
import RegisterDonorView from "./components/RegisterDonorView";
import BloodBanksView from "./components/BloodBanksView";
import {
  CompatibilitySection,
  ChecklistSection,
  MobileGuideHub
} from "./components/GuideAndCompatView";
import {
  SosModal,
  DeleteModal,
  EditDonorModal,
  AdminLoginModal
} from "./components/Modals";
import CampGalleryView, { GalleryLightbox } from "./components/CampGalleryView";

function App() {
  const { isMobile } = useViewport(900);

  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("blood_theme") === "dark";
  });

  // Active tab: 'find' | 'sos' | 'register' | 'blood-banks' | 'compatibility' | 'guide'
  const [activeTab, setActiveTab] = useState("find");

  // Desktop view mode: 'grid' | 'table'
  const [viewMode, setViewMode] = useState("grid");

  // Donors & live database state
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & filter state
  const [selectedBlood, setSelectedBlood] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Hospital and blood bank filter state
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [bankSearchQuery, setBankSearchQuery] = useState("");

  // Geolocation & distance sorting state
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [sortBy, setSortBy] = useState("default");

  // Emergency SOS Broadcast state
  const [urgentRequests, setUrgentRequests] = useState([]);
  const [sosSyncRetryKey, setSosSyncRetryKey] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const expiredCleanupIdsRef = useRef(new Set());
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);
  const [isSubmittingSos, setIsSubmittingSos] = useState(false);
  const [sosForm, setSosForm] = useState({
    patientName: "",
    bloodGroup: "O+",
    units: "1",
    hospital: "",
    city: "",
    contactPhone: "",
    urgency: "Critical (Immediate)"
  });

  // Registration form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [blood, setBlood] = useState("");
  const [place, setPlace] = useState("");
  const [consent, setConsent] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // In-App Toast notification system
  const [toasts, setToasts] = useState([]);

  // Delete confirmation dialog modal state
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, donor: null });

  // Admin permission state (Delete is restricted to Admin only)
  const [isAdmin, setIsAdmin] = useState(() => {
    return sessionStorage.getItem("pbda_admin") === "true";
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // Edit Donor & Edit SOS modal states (available to all users)
  const [editingDonorId, setEditingDonorId] = useState(null);
  const [editDonorForm, setEditDonorForm] = useState({
    name: "",
    phone: "",
    blood: "O+",
    place: ""
  });
  const [isSavingDonor, setIsSavingDonor] = useState(false);
  const [editingSos, setEditingSos] = useState(null);

  // 1-Click Copy feedback state
  const [copiedId, setCopiedId] = useState(null);

  // Gallery photo lightbox index (null when closed)
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Apply theme to document element and sync with localStorage
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDarkMode ? "dark" : "light");
    localStorage.setItem("blood_theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  // Toast generator helper
  const showToast = (type, message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Real-time Firestore sync for donors
  useEffect(() => {
    setLoading(true);
    const unsubscribe = onSnapshot(
      collection(db, "donors"),
      (snapshot) => {
        const list = [];
        snapshot.forEach((docSnapshot) => {
          list.push({ ...docSnapshot.data(), id: docSnapshot.id });
        });
        setDonors(list);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore error:", error);
        showToast("error", "Unable to connect to live donor database.");
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Emergency SOS Requests listener (auto-recovers via sosSyncRetryKey)
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "urgent_requests"),
      (snapshot) => {
        const list = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...docSnap.data(), id: docSnap.id });
        });
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setUrgentRequests(list);
      },
      (err) => {
        console.warn("Could not sync urgent requests:", err);
      }
    );
    return () => unsub();
  }, [sosSyncRetryKey]);

  // Refresh SOS list when switching to the SOS tab in case listener was stale
  useEffect(() => {
    if (activeTab !== "sos" || typeof getDocs !== "function") return;
    let cancelled = false;
    getDocs(collection(db, "urgent_requests"))
      .then((snapshot) => {
        if (cancelled || !snapshot) return;
        const list = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...docSnap.data(), id: docSnap.id });
        });
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setUrgentRequests(list);
      })
      .catch((err) => {
        console.warn("SOS tab refresh error:", err);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // Live 30-second clock tick so expired SOS alerts disappear automatically in real time
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Automatically remove expired SOS records from Firestore & local list
  useEffect(() => {
    const expiredDocs = urgentRequests.filter((req) => isSosExpired(req, nowMs));
    if (expiredDocs.length === 0) return;

    expiredDocs.forEach((req) => {
      if (!req.id || expiredCleanupIdsRef.current.has(req.id)) return;
      expiredCleanupIdsRef.current.add(req.id);
      deleteDoc(doc(db, "urgent_requests", req.id)).catch((err) => {
        console.warn("Could not auto-delete expired SOS:", err);
      });
    });

    setUrgentRequests((prev) => prev.filter((req) => !isSosExpired(req, nowMs)));
  }, [urgentRequests, nowMs]);

  // Only active (unexpired) real live SOS alerts from Firestore are shown
  const displaySosRequests = useMemo(() => {
    return urgentRequests.filter((req) => !isSosExpired(req, nowMs));
  }, [urgentRequests, nowMs]);

  // Geolocation detector
  const detectLocation = () => {
    if (!navigator.geolocation) {
      showToast("error", "Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          name: "Your GPS"
        });
        setSortBy("nearest");
        setIsLocating(false);
        showToast("success", "Location detected! Sorting donors by nearest distance.");
      },
      (err) => {
        console.warn("Geolocation fallback:", err);
        setUserLocation({ lat: 11.2588, lng: 75.7804, name: "Calicut Hub" });
        setSortBy("nearest");
        setIsLocating(false);
        showToast("info", "Using Central Calicut for nearest distance sorting.");
      },
      { timeout: 7000 }
    );
  };

  const resetSosForm = () => {
    setSosForm({
      patientName: "",
      bloodGroup: "O+",
      units: "1",
      hospital: "",
      city: "",
      contactPhone: "",
      urgency: "Critical (Immediate)"
    });
  };

  const openCreateSosModal = () => {
    setEditingSos(null);
    resetSosForm();
    setIsSosModalOpen(true);
  };

  const openEditSosModal = (req) => {
    setEditingSos(req);
    setSosForm({
      patientName: req.patientName || "",
      bloodGroup: req.bloodGroup || "O+",
      units: req.units || "1",
      hospital: req.hospital || "",
      city: req.city || "",
      contactPhone: req.contactPhone || "",
      urgency: req.urgency || "Critical (Immediate)"
    });
    setIsSosModalOpen(true);
  };

  // Submit or Edit Emergency SOS Request
  const handlePostSos = async (e) => {
    e?.preventDefault();
    if (!sosForm.patientName || !sosForm.hospital || !sosForm.contactPhone) {
      showToast("error", "Please fill all required SOS fields.");
      return;
    }
    setIsSubmittingSos(true);
    const createdAtIso = editingSos?.createdAt || new Date().toISOString();
    const sosPayload = {
      patientName: sosForm.patientName.trim(),
      bloodGroup: sosForm.bloodGroup,
      units: sosForm.units,
      hospital: sosForm.hospital.trim(),
      city: sosForm.city.trim() || "Kerala",
      contactPhone: sosForm.contactPhone.replace(/\D/g, ""),
      urgency: sosForm.urgency,
      createdAt: createdAtIso,
      expiresAt: computeSosExpiryIso(createdAtIso, sosForm.urgency)
    };
    try {
      if (editingSos?.id) {
        await updateDoc(doc(db, "urgent_requests", editingSos.id), sosPayload);
        setUrgentRequests((prev) =>
          prev.map((item) =>
            item.id === editingSos.id ? { ...sosPayload, id: editingSos.id } : item
          )
        );
        showToast("success", "SOS Alert updated successfully.");
        setEditingSos(null);
      } else {
        const docRef = await addDoc(collection(db, "urgent_requests"), sosPayload);
        const createdId = docRef?.id || `sos-${Date.now()}`;
        setUrgentRequests((prev) => [
          { ...sosPayload, id: createdId },
          ...prev.filter((item) => item.id !== createdId)
        ]);
        setSosSyncRetryKey((k) => k + 1);
        showToast("success", "Urgent SOS Blood Request broadcasted live!");
        setActiveTab("sos");
      }
      setIsSosModalOpen(false);
      resetSosForm();
    } catch (err) {
      console.error("SOS submission error:", err);
      const msg =
        err?.code === "permission-denied"
          ? "Firebase permission denied for 'urgent_requests'. Update Firestore Rules to allow SOS posts."
          : "Failed to save SOS. Check connection.";
      showToast("error", msg);
    } finally {
      setIsSubmittingSos(false);
    }
  };

  // Remove SOS Alert (Admin Only)
  const handleResolveSos = async (req) => {
    if (!isAdmin) {
      showToast("error", "Admin login required to delete SOS alerts.");
      return;
    }
    if (!req?.id || req.isSample) return;
    try {
      await deleteDoc(doc(db, "urgent_requests", req.id));
      setUrgentRequests((prev) => prev.filter((item) => item.id !== req.id));
      showToast("success", `SOS request for ${req.patientName} removed.`);
    } catch (err) {
      console.error("Error resolving SOS:", err);
      showToast("error", "Could not remove SOS request.");
    }
  };

  // Share SOS alert
  const handleShareSos = async (req) => {
    const shareText = `🚨 URGENT BLOOD SOS:\n🩸 Group: ${req.bloodGroup} (${req.units} unit(s))\n🏥 Hospital: ${req.hospital}, ${req.city}\n👤 Patient/Attendant: ${req.patientName}\n📞 Contact: ${req.contactPhone}\nShared via DYS REDLINK (BLOOD DONATION ARMY).`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Urgent ${req.bloodGroup} Blood Needed`,
          text: shareText
        });
      } catch (err) {
        // Cancelled
      }
    } else {
      navigator.clipboard.writeText(shareText);
      showToast("info", "SOS alert copied! Paste in WhatsApp or SMS.");
    }
  };

  // Compute counts per blood group dynamically
  const bloodCounts = useMemo(() => {
    const counts = {};
    BLOOD_GROUPS.forEach((bg) => (counts[bg] = 0));
    donors.forEach((d) => {
      if (d.blood && counts[d.blood] !== undefined) {
        counts[d.blood]++;
      }
    });
    return counts;
  }, [donors]);

  // Filter and sort donors
  const filteredDonors = useMemo(() => {
    let result = donors.filter((d) => {
      const matchesBlood =
        selectedBlood === "ALL" ||
        (d.blood && d.blood.toUpperCase() === selectedBlood.toUpperCase());
      const query = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        (d.place && d.place.toLowerCase().includes(query)) ||
        (d.name && d.name.toLowerCase().includes(query)) ||
        (d.phone && d.phone.includes(query));
      return matchesBlood && matchesQuery;
    });

    result = result.map((d) => {
      let distance = null;
      if (userLocation) {
        const coords = getCoordsForPlace(d.place);
        if (coords) {
          distance = calculateDistance(
            userLocation.lat,
            userLocation.lng,
            coords.lat,
            coords.lng
          );
        }
      }
      return { ...d, distance };
    });

    if (sortBy === "nearest") {
      result.sort((a, b) => {
        if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
        if (a.distance !== null) return -1;
        if (b.distance !== null) return 1;
        return 0;
      });
    } else if (sortBy === "name") {
      result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return result;
  }, [donors, selectedBlood, searchQuery, userLocation, sortBy]);

  // Filter hospitals and certified blood banks
  const filteredHospitals = useMemo(() => {
    return HOSPITALS_DATA.filter((h) => {
      const matchesDistrict =
        selectedDistrict === "All Districts" ||
        h.district.toLowerCase() === selectedDistrict.toLowerCase();
      const query = bankSearchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        h.name.toLowerCase().includes(query) ||
        h.address.toLowerCase().includes(query) ||
        h.district.toLowerCase().includes(query) ||
        h.components.some((c) => c.toLowerCase().includes(query));
      return matchesDistrict && matchesQuery;
    });
  }, [selectedDistrict, bankSearchQuery]);

  // Handle donor registration
  const handleRegister = async (e) => {
    e?.preventDefault();

    if (!name.trim()) {
      showToast("error", "Please enter the donor's full name.");
      return;
    }
    const cleanPhone = phone.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      showToast("error", "Please enter a valid 10-digit phone number.");
      return;
    }
    if (!blood) {
      showToast("error", "Please select your blood group.");
      return;
    }
    if (!place.trim()) {
      showToast("error", "Please enter your city / location.");
      return;
    }
    if (!consent) {
      showToast("error", "Please accept the consent to be contacted in emergencies.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "donors"), {
        name: name.trim(),
        phone: cleanPhone,
        blood: blood.trim(),
        place: place.trim(),
        createdAt: new Date().toISOString()
      });

      showToast("success", `Thank you! ${name.trim()} is now registered as a ${blood} donor.`);
      setName("");
      setPhone("");
      setBlood("");
      setPlace("");
      setActiveTab("find");
      setSelectedBlood(blood.trim());
    } catch (error) {
      console.error("Error adding donor:", error);
      showToast("error", "Failed to register donor. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Admin login/logout handlers
  const handleAdminVerify = (enteredPin) => {
    if (enteredPin === ADMIN_PASSCODE) {
      setIsAdmin(true);
      sessionStorage.setItem("pbda_admin", "true");
      setIsAdminModalOpen(false);
      showToast("success", "Admin Mode unlocked! Delete controls are now enabled.");
      return true;
    }
    return false;
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem("pbda_admin");
    showToast("info", "Admin Mode locked. Only Edit is enabled.");
  };

  // Edit donor handlers (available to all users)
  const openEditDonor = (donor) => {
    setEditingDonorId(donor.id);
    setEditDonorForm({
      name: donor.name || "",
      phone: donor.phone || "",
      blood: donor.blood || "O+",
      place: donor.place || ""
    });
  };

  const handleSaveDonorEdit = async (e) => {
    e?.preventDefault();
    if (!editingDonorId) return;
    const cleanPhone = editDonorForm.phone.replace(/\D/g, "");
    if (!editDonorForm.name.trim()) {
      showToast("error", "Please enter donor's full name.");
      return;
    }
    if (!cleanPhone || cleanPhone.length < 10) {
      showToast("error", "Please enter a valid 10-digit phone number.");
      return;
    }
    if (!editDonorForm.place.trim()) {
      showToast("error", "Please enter city / location.");
      return;
    }

    setIsSavingDonor(true);
    const updatedFields = {
      name: editDonorForm.name.trim(),
      phone: cleanPhone,
      blood: editDonorForm.blood,
      place: editDonorForm.place.trim(),
      updatedAt: new Date().toISOString()
    };
    try {
      await updateDoc(doc(db, "donors", editingDonorId), updatedFields);
      showToast("success", `Updated details for ${updatedFields.name}.`);
      setEditingDonorId(null);
    } catch (err) {
      console.error("Error updating donor:", err);
      showToast("error", "Failed to update donor details.");
    } finally {
      setIsSavingDonor(false);
    }
  };

  // Delete modal handlers (Admin Only)
  const requestDelete = (donor) => {
    if (!isAdmin) {
      showToast("error", "Admin permission required to remove donors.");
      return;
    }
    setDeleteModal({ isOpen: true, donor });
  };

  const confirmDelete = async () => {
    if (!isAdmin || !deleteModal.donor) return;
    const { id, name: donorName } = deleteModal.donor;
    try {
      await deleteDoc(doc(db, "donors", id));
      showToast("info", `Donor record for ${donorName || "User"} removed.`);
    } catch (error) {
      console.error("Error deleting donor:", error);
      showToast("error", "Failed to remove donor record.");
    } finally {
      setDeleteModal({ isOpen: false, donor: null });
    }
  };

  // Copy phone number to clipboard
  const handleCopyPhone = (id, phoneNumber) => {
    navigator.clipboard.writeText(phoneNumber);
    setCopiedId(id);
    showToast("info", `Phone number ${phoneNumber} copied to clipboard.`);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Share donor info
  const handleShare = async (donor) => {
    const shareText = `🚨 Urgent Blood Requirement / Available Donor:\n🩸 Blood Group: ${donor.blood}\n👤 Name: ${donor.name}\n📍 Location: ${donor.place}\n📞 Contact: ${donor.phone}\nShared via DYS REDLINK (BLOOD DONATION ARMY).`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Blood Donor: ${donor.name} (${donor.blood})`,
          text: shareText
        });
      } catch (err) {
        // Cancelled
      }
    } else {
      navigator.clipboard.writeText(shareText);
      showToast("info", "Donor details copied! Paste in your WhatsApp group.");
    }
  };

  // Quick-select blood group from PC sidebar inventory
  const handleQuickSelectBlood = (bg) => {
    setSelectedBlood((prev) => (activeTab === "find" && prev === bg ? "ALL" : bg));
    setActiveTab("find");
  };

  // Render active tab view
  const renderActiveView = () => {
    const effectiveTab = isMobile && activeTab === "compatibility" ? "guide" : activeTab;

    switch (effectiveTab) {
      case "find":
        return (
          <DonorDirectoryView
            isMobile={isMobile}
            donors={donors}
            filteredDonors={filteredDonors}
            loading={loading}
            selectedBlood={selectedBlood}
            setSelectedBlood={setSelectedBlood}
            bloodCounts={bloodCounts}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            userLocation={userLocation}
            isLocating={isLocating}
            detectLocation={detectLocation}
            sortBy={sortBy}
            setSortBy={setSortBy}
            viewMode={viewMode}
            setViewMode={setViewMode}
            isAdmin={isAdmin}
            copiedId={copiedId}
            onCopyPhone={handleCopyPhone}
            onShare={handleShare}
            onEdit={openEditDonor}
            onDelete={requestDelete}
            onNavigateRegister={() => setActiveTab("register")}
            onOpenPhoto={(idx) => setLightboxIndex(idx)}
            onOpenGallery={() => setActiveTab(isMobile ? "guide" : "gallery")}
          />
        );

      case "sos":
        return (
          <SosAlertsView
            isMobile={isMobile}
            sosRequests={displaySosRequests}
            nowMs={nowMs}
            isAdmin={isAdmin}
            onOpenSosModal={openCreateSosModal}
            onShareSos={handleShareSos}
            onEditSos={openEditSosModal}
            onResolveSos={handleResolveSos}
          />
        );

      case "register":
        return (
          <RegisterDonorView
            isMobile={isMobile}
            name={name}
            setName={setName}
            phone={phone}
            setPhone={setPhone}
            blood={blood}
            setBlood={setBlood}
            place={place}
            setPlace={setPlace}
            consent={consent}
            setConsent={setConsent}
            isSubmitting={isSubmitting}
            onSubmit={handleRegister}
          />
        );

      case "blood-banks":
        return (
          <BloodBanksView
            isMobile={isMobile}
            filteredHospitals={filteredHospitals}
            selectedDistrict={selectedDistrict}
            setSelectedDistrict={setSelectedDistrict}
            bankSearchQuery={bankSearchQuery}
            setBankSearchQuery={setBankSearchQuery}
          />
        );

      case "gallery":
        return isMobile ? (
          <MobileGuideHub onOpenPhoto={(idx) => setLightboxIndex(idx)} />
        ) : (
          <CampGalleryView isMobile={false} onOpenPhoto={(idx) => setLightboxIndex(idx)} />
        );

      case "compatibility":
        return <CompatibilitySection isMobile={isMobile} />;

      case "guide":
        return isMobile ? (
          <MobileGuideHub onOpenPhoto={(idx) => setLightboxIndex(idx)} />
        ) : (
          <ChecklistSection />
        );

      default:
        return null;
    }
  };

  return (
    <div className={`app-wrapper ${isMobile ? "app-wrapper--mobile" : "app-wrapper--desktop"}`}>
      {isMobile ? (
        <MobileLayout
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          donorsCount={donors.length}
          displaySosRequests={displaySosRequests}
          nowMs={nowMs}
          isAdmin={isAdmin}
          onOpenAdminModal={() => setIsAdminModalOpen(true)}
          onLogoutAdmin={handleAdminLogout}
          onOpenSosModal={openCreateSosModal}
        >
          {renderActiveView()}
        </MobileLayout>
      ) : (
        <DesktopLayout
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          donorsCount={donors.length}
          filteredDonorsCount={filteredDonors.length}
          filteredHospitalsCount={filteredHospitals.length}
          bloodCounts={bloodCounts}
          selectedBlood={selectedBlood}
          onQuickSelectBlood={handleQuickSelectBlood}
          displaySosRequests={displaySosRequests}
          nowMs={nowMs}
          isAdmin={isAdmin}
          onOpenAdminModal={() => setIsAdminModalOpen(true)}
          onLogoutAdmin={handleAdminLogout}
          onOpenSosModal={openCreateSosModal}
          onShareSos={handleShareSos}
          onEditSos={openEditSosModal}
          onResolveSos={handleResolveSos}
        >
          {renderActiveView()}
        </DesktopLayout>
      )}

      {/* Adaptive Modals (Dialog on PC, Bottom Sheet on Mobile) */}
      <SosModal
        isOpen={isSosModalOpen}
        isMobile={isMobile}
        isEditing={Boolean(editingSos)}
        onClose={() => {
          setIsSosModalOpen(false);
          setEditingSos(null);
        }}
        sosForm={sosForm}
        setSosForm={setSosForm}
        isSubmittingSos={isSubmittingSos}
        onSubmit={handlePostSos}
      />

      <EditDonorModal
        isOpen={Boolean(editingDonorId)}
        isMobile={isMobile}
        donorForm={editDonorForm}
        setDonorForm={setEditDonorForm}
        isSaving={isSavingDonor}
        onClose={() => setEditingDonorId(null)}
        onSubmit={handleSaveDonorEdit}
      />

      <AdminLoginModal
        isOpen={isAdminModalOpen}
        isMobile={isMobile}
        onClose={() => setIsAdminModalOpen(false)}
        onVerify={handleAdminVerify}
      />

      <DeleteModal
        isOpen={deleteModal.isOpen}
        isMobile={isMobile}
        donor={deleteModal.donor}
        onClose={() => setDeleteModal({ isOpen: false, donor: null })}
        onConfirm={confirmDelete}
      />

      <GalleryLightbox
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />

      {/* Toast Notifications */}
      <div className={`toast-container ${isMobile ? "toast-container--mobile" : ""}`}>
        {toasts.map((t) => (
          <div key={t.id} className={`toast-item ${t.type}`}>
            <div className="toast-icon">
              {t.type === "success" && <FiCheckCircle />}
              {t.type === "error" && <FiAlertCircle />}
              {t.type === "info" && <FiInfo />}
            </div>
            <div className="toast-msg">{t.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
