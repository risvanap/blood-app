import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "./App";

const mockDonors = [
  {
    id: "d1",
    name: "Arjun Menon",
    blood: "O+",
    place: "Kozhikode",
    phone: "9876543210",
    createdAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "d2",
    name: "Neha Nair",
    blood: "A-",
    place: "Kochi",
    phone: "9123456780",
    createdAt: "2026-01-02T00:00:00.000Z"
  }
];

const mockSos = [
  {
    id: "sos-1",
    patientName: "ICU Emergency",
    bloodGroup: "O-",
    units: "2",
    hospital: "Govt. Medical College",
    city: "Kozhikode",
    contactPhone: "9000000000",
    urgency: "Critical (Immediate)",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "sos-expired",
    patientName: "Expired Old Case",
    bloodGroup: "AB+",
    units: "1",
    hospital: "Old Hospital",
    city: "Kochi",
    contactPhone: "9000000001",
    urgency: "Needed within 30 mins",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() - 60 * 1000).toISOString()
  }
];

jest.mock("firebase/firestore", () => ({
  getFirestore: () => ({}),
  collection: (_, name) => ({ name }),
  addDoc: async () => ({ id: "new-doc" }),
  updateDoc: async () => {},
  deleteDoc: async () => {},
  doc: (_, col, id) => ({ col, id }),
  getDocs: async (colRef) => {
    const data = colRef.name === "donors" ? mockDonors : mockSos;
    return {
      forEach: (cb) =>
        data.forEach((item) =>
          cb({
            id: item.id,
            data: () => item
          })
        )
    };
  },
  onSnapshot: (colRef, onNext) => {
    const data = colRef.name === "donors" ? mockDonors : mockSos;
    onNext({
      forEach: (cb) =>
        data.forEach((item) =>
          cb({
            id: item.id,
            data: () => item
          })
        )
    });
    return () => {};
  }
}));

function mockViewport(isMobile) {
  window.innerWidth = isMobile ? 390 : 1366;
  window.matchMedia = (query) => ({
    matches: isMobile,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false
  });
}

describe("DYS REDLINK (BLOOD DONATION ARMY) Dual Interface (PC & Mobile)", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  test("renders PC Dashboard shell with sidebar, live SOS rail, and cards/table toggle", () => {
    mockViewport(false);
    const { container } = render(<App />);

    expect(container.querySelector(".pc-shell")).toBeInTheDocument();
    expect(container.querySelector(".mob-shell")).not.toBeInTheDocument();
    expect(container.querySelector(".pc-sidebar")).toBeInTheDocument();
    expect(container.querySelector(".pc-sos-rail")).toBeInTheDocument();
    expect(screen.getByText("Arjun Menon")).toBeInTheDocument();
    expect(screen.getByText("ICU Emergency")).toBeInTheDocument();
    expect(screen.queryByText("Expired Old Case")).not.toBeInTheDocument();

    // Non-admin user sees Edit, NOT Delete
    expect(container.querySelector(".donor-card-edit-btn")).toBeInTheDocument();
    expect(container.querySelector(".donor-card-menu-btn")).not.toBeInTheDocument();

    // Unlock Admin Mode with PIN 300503 -> Delete buttons appear
    fireEvent.click(screen.getByRole("button", { name: /Admin Login/i }));
    fireEvent.change(screen.getByPlaceholderText(/Enter Admin PIN/i), {
      target: { value: "300503" }
    });
    fireEvent.click(screen.getByRole("button", { name: /Unlock Admin Mode/i }));
    expect(container.querySelector(".donor-card-menu-btn")).toBeInTheDocument();

    // Switch to Table view on PC
    fireEvent.click(screen.getByRole("button", { name: /Table/i }));
    expect(container.querySelector(".donor-data-table")).toBeInTheDocument();

    // Navigate to Camp Gallery on PC & open lightbox
    fireEvent.click(screen.getByRole("button", { name: /Camp Gallery/i }));
    expect(
      screen.getByText(/Voluntary Blood Donation Camp — Palamadam/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Official Blood Camp Recognition/i));
    expect(screen.getByLabelText(/Close image preview/i)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close image preview/i));

    // Navigate to Register Donor -> shows live preview panel on PC
    fireEvent.click(screen.getAllByRole("button", { name: /^Register Donor$/i })[0]);
    expect(container.querySelector(".register-preview-panel")).toBeInTheDocument();

    // Open SOS modal -> centered dialog (not mobile bottom sheet)
    fireEvent.click(screen.getByRole("button", { name: /Broadcast SOS/i }));
    expect(container.querySelector(".modal-dialog--sos")).toBeInTheDocument();
    expect(container.querySelector(".modal-sheet")).not.toBeInTheDocument();
  });

  test("renders Mobile App shell with bottom navigation, SOS ticker, guide hub, and bottom sheet", () => {
    mockViewport(true);
    const { container } = render(<App />);

    expect(container.querySelector(".mob-shell")).toBeInTheDocument();
    expect(container.querySelector(".pc-shell")).not.toBeInTheDocument();
    expect(container.querySelector(".mob-bottom-nav")).toBeInTheDocument();
    expect(container.querySelector(".mob-sos-ticker")).toBeInTheDocument();
    expect(screen.getByText("Arjun Menon")).toBeInTheDocument();

    // Navigate to Guide tab -> segmented switch between Compatibility, Checklist & Camp Photos
    fireEvent.click(screen.getByRole("button", { name: /Guide/i }));
    expect(container.querySelector(".segmented-pill-switch")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Checklist/i }));
    expect(screen.getByText(/Blood Donation Eligibility Criteria/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Camp Photos/i }));
    expect(screen.getByText(/Official Blood Camp Recognition/i)).toBeInTheDocument();

    // Navigate back to Donors and open SOS FAB -> renders bottom sheet modal
    fireEvent.click(screen.getByRole("button", { name: /Donors/i }));
    fireEvent.click(screen.getByRole("button", { name: /Broadcast Emergency SOS/i }));
    expect(container.querySelector(".modal-sheet")).toBeInTheDocument();
  });
});
