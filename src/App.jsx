import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import Admin from "./Admin/admin";
import Challenges from "./Challenges";
import AppLayout from "./components/layout/AppLayout";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import { AuthProvider } from "./context/AuthContext";
import { StudySpaceProvider } from "./context/StudySpaceContext";
import Container from "./components/ui/Container";
import Home from "./Home";
const Interview = lazy(() => import("./pages/Interview"));
const Practice = lazy(() => import("./pages/Practice"));
import Landing from "./Landing";
import Leaderboard from "./Leaderboard";
import Lessons from "./pages/Lessons";
import Login from "./Login";
import NotFound from "./NotFound";
import StudySpace from "./pages/StudySpace";
import Profile from "./Profile";
import Python from "./Python/Python";
import SignUp from "./SignUp";

export function AppRoutes() {
    const interviewPage = (
        <Suspense fallback={<Container as="main" className="py-8 text-muted">Loading Interview Academy…</Container>}>
            <Interview />
        </Suspense>
    );

    return (
        <AuthProvider>
            <StudySpaceProvider>
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/admin/*" element={<Admin />} />
                    <Route element={<AppLayout />}>
                        <Route path="/home" element={<Home />} />
                        <Route path="/study" element={<StudySpace />} />
                        <Route
                            path="/practice"
                            element={
                                <Suspense fallback={<Container as="main" className="py-8 text-muted">Loading Practice…</Container>}>
                                    <Practice />
                                </Suspense>
                            }
                        />
                        <Route path="/interview" element={interviewPage} />
                        <Route path="/interview/:trackId" element={interviewPage} />
                        <Route path="/challenges" element={<Challenges />} />
                        <Route path="/leaderboard" element={<Leaderboard />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/lessons" element={<Lessons />} />
                        <Route path="/lessons/:courseSlug" element={<Lessons />} />
                        <Route path="/lessons/:courseSlug/:slug" element={<Lessons />} />
                        <Route path="/python/*" element={<Python />} />
                        <Route path="*" element={<NotFound />} />
                    </Route>
                </Routes>
            </StudySpaceProvider>
        </AuthProvider>
    );
}

function App() {
    return (
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <ErrorBoundary>
                <AppRoutes />
            </ErrorBoundary>
        </BrowserRouter>
    );
}

export default App;
