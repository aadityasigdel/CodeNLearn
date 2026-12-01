import { Navigate, Route, Routes } from "react-router-dom";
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
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-3 text-sm">
            <strong>Standalone Mode Notice:</strong> Admin management features require the Phase 7 (R6) backend and server-side RBAC. Client routes here are non-authoritative previews.
          </div>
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
