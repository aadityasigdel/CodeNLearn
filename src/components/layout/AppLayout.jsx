import { Outlet } from "react-router-dom";
import Navigation from "../../Navigation";

export default function AppLayout() {
    return (
        <div className="flex min-h-screen flex-col bg-paper">
            <a href="#main-content" className="skip-link">
                Skip to content
            </a>
            <div className="sticky top-0 z-50">
                <Navigation />
            </div>
            {/* Pages own their <main> landmark; this is only the skip-link target. */}
            <div id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                <Outlet />
            </div>
        </div>
    );
}
