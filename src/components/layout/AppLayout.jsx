import { Outlet, useLocation } from "react-router-dom";
import Navigation from "../../Navigation";
import OfflineStatus from "../OfflineStatus";

export default function AppLayout() {
    const { pathname } = useLocation();

    return (
        <div className="flex min-h-screen flex-col bg-paper">
            <a href="#main-content" className="skip-link">
                Skip to content
            </a>
            <div className="sticky top-0 z-50">
                <Navigation />
            </div>
            <OfflineStatus />
            {/* Pages own their <main> landmark; this is only the skip-link target. */}
            <div key={pathname} id="main-content" tabIndex={-1} className="animate-page-enter flex-1 focus:outline-none">
                <Outlet />
            </div>
        </div>
    );
}
