import { Navigate, Route, Routes } from "react-router-dom";
import StatusBanner from "../components/ui/StatusBanner";
import AdminNav from "./AdminNav";
import ChallengesAD from "./ChallangesAd";
import ManageUser from "./manageUser";
import SubmissionsReview from "./SubmissionsReview";

const Admin = () => {
  return (
    <>
      <div className="flex w-full min-h-screen">
        <AdminNav />

        
        <div className="flex-1 overflow-y-auto">
          <StatusBanner variant="warning" className="rounded-none border-l-0 border-b border-amber-200">
            <strong>Standalone Mode Notice:</strong> Admin management features require the Phase 7 (R6) backend and server-side RBAC. Client routes here are non-authoritative previews.
          </StatusBanner>
          <Routes>
            <Route index element={<Navigate to="challanges" replace />} />
            <Route path="challanges" element={<ChallengesAD />} />
            <Route path="manageuser" element={<ManageUser />} />
            <Route path="submissions" element={<SubmissionsReview />} />
            <Route path="*" element={<Navigate to="challanges" replace />} />
          </Routes>
        </div>
      </div>
    </>
  );
};

export default Admin;
