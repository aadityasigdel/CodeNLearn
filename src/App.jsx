import { BrowserRouter, Route, Routes } from "react-router-dom";

import Admin from "./Admin/admin";
import "./App.css";
import Challenges from "./Challenges";
import AppLayout from "./components/layout/AppLayout";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import Home from "./Home";
import Landing from "./Landing";
import Leaderboard from "./Leaderboard";
import Login from "./Login";
import NotFound from "./NotFound";
import Profile from "./Profile";
import Python from "./Python/Python";
import SignUp from "./SignUp";

export function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/admin/*" element={<Admin />} />
            <Route element={<AppLayout />}>
                <Route path="/home" element={<Home />} />
                <Route path="/challenges" element={<Challenges />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/python/*" element={<Python />} />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}

function App() {
    return (
        <BrowserRouter>
            <ErrorBoundary>
                <AppRoutes />
            </ErrorBoundary>
        </BrowserRouter>
    );
}

export default App;
