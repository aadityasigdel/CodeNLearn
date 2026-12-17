import { Navigate, Route, Routes } from "react-router-dom";
import StatusBanner from "../components/ui/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { isBackendConfigured } from "../services/apiConfig";
import AdminNav from "./AdminNav";
import ChallengesAD from "./ChallangesAd";
import ManageUser from "./manageUser";
import SubmissionsReview from "./SubmissionsReview";

const Admin = () => {
  const { user, loading } = useAuth();

  if (isBackendConfigured() && loading) {
    return <div className="p-8" role="status">Checking administrator access…</div>;
  }
  if (isBackendConfigured() && !user) return <Navigate to="/login" replace />;
  if (isBackendConfigured() && user.role !== "admin") {
    return (
      <main className="mx-auto max-w-2xl p-8">
        <StatusBanner variant="error" title="Administrator access required">
          Your account does not have permission to manage this platform.
        </StatusBanner>
      </main>
    );
  }

  return (
    <>
      <div className="flex min-h-screen w-full bg-paper text-ink">
        <AdminNav />

        <main className="flex-1 overflow-y-auto">
          {!isBackendConfigured() && (
            <StatusBanner variant="warning" className="rounded-none border-l-0 border-b">
              <strong>Standalone Mode:</strong> Admin management requires the Phase 7 backend. When connected, the server enforces authorization on every administrative request.
            </StatusBanner>
          )}
          <div className="p-4 md:p-8">
            <Routes>
              <Route index element={<Navigate to="challanges" replace />} />
              <Route path="challanges" element={<ChallengesAD />} />
              <Route path="manageuser" element={<ManageUser />} />
              <Route path="submissions" element={<SubmissionsReview />} />
              <Route path="*" element={<Navigate to="challanges" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </>
  );
};

export default Admin;
