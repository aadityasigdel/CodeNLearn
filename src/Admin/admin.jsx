import { Navigate, Route, Routes } from "react-router-dom";
import BackendConnectionCard from "../components/BackendConnectionCard";
import StatusBanner from "../components/ui/StatusBanner";
import { useAuth } from "../context/AuthContext";
import AdminNav from "./AdminNav";
import ChallengesAD from "./ChallangesAd";
import ManageUser from "./manageUser";
import SubmissionsReview from "./SubmissionsReview";

const Admin = () => {
  const { user, loading, isBackendConnected } = useAuth();

  if (isBackendConnected && loading) {
    return <div className="p-8" role="status">Checking administrator access…</div>;
  }
  if (isBackendConnected && !user) return <Navigate to="/login" replace />;
  if (isBackendConnected && user.role !== "admin") {
    return (
      <main className="mx-auto max-w-2xl p-8">
        <StatusBanner variant="error" title="Administrator access required">
          Your account does not have permission to manage this platform.
        </StatusBanner>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-paper text-ink">
      <AdminNav />

      <main className="flex-1 overflow-y-auto">
        {!isBackendConnected && (
          <div className="space-y-4 border-b border-line p-4 md:p-8">
            <StatusBanner variant="info" title="Connect Backend Server for Live Administration">
              Admin mutations and authorization are strictly enforced on the server. Connect a running backend URL below and sign in with an administrator account.
            </StatusBanner>
            <BackendConnectionCard compact />
          </div>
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
  );
};

export default Admin;
