import { Outlet } from "react-router-dom";
import Navigation from "../../Navigation";

export default function AppLayout() {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <div className="sticky top-0 z-50 bg-white shadow-sm">
                <Navigation />
            </div>
            <div className="flex-1">
                <Outlet />
            </div>
        </div>
    );
}
