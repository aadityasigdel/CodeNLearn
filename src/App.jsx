import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import Challenges from "./Challenges";
import CommandPalette from "./components/CommandPalette";
import AppLayout from "./components/layout/AppLayout";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import { PageSkeleton } from "./components/ui/Skeleton";
import { AuthProvider } from "./context/AuthContext";
import { StudySpaceProvider } from "./context/StudySpaceContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import Home from "./Home";
import Landing from "./Landing";
import Leaderboard from "./Leaderboard";
import Login from "./Login";
import NotFound from "./NotFound";
import Privacy from "./pages/Privacy";
import Settings from "./pages/Settings";
import Terms from "./pages/Terms";
import Profile from "./Profile";
import Python from "./Python/Python";
import SignUp from "./SignUp";

const Admin = lazy(() => import("./Admin/admin"));
const Interview = lazy(() => import("./pages/Interview"));
const Lessons = lazy(() => import("./pages/Lessons"));
const Practice = lazy(() => import("./pages/Practice"));
const StudySpace = lazy(() => import("./pages/StudySpace"));

export function AppRoutes() {
    const interviewPage = (
        <Suspense fallback={<PageSkeleton label="Loading Interview Academy" />}>
            <Interview />
        </Suspense>
    );

    const lessonsPage = (
        <Suspense fallback={<PageSkeleton label="Loading Lessons" />}>
            <Lessons />
        </Suspense>
    );

    return (
        <ThemeProvider>
            <ToastProvider>
                <AuthProvider>
                    <StudySpaceProvider>
                        <CommandPalette />
                        <Routes>
                        <Route path="/" element={<Landing />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<SignUp />} />
                        <Route
                            path="/admin/*"
                            element={
                                <Suspense fallback={<PageSkeleton label="Loading Admin" />}>
                                    <Admin />
                                </Suspense>
                            }
                        />
                        <Route element={<AppLayout />}>
                            <Route path="/home" element={<Home />} />
                            <Route
                                path="/study"
                                element={
                                    <Suspense fallback={<PageSkeleton label="Loading Study Space" />}>
                                        <StudySpace />
                                    </Suspense>
                                }
                            />
                            <Route
                                path="/practice"
                                element={
                                    <Suspense fallback={<PageSkeleton label="Loading Practice" />}>
                                        <Practice />
                                    </Suspense>
                                }
                            />
                            <Route path="/interview" element={interviewPage} />
                            <Route path="/interview/:trackId" element={interviewPage} />
                            <Route path="/challenges" element={<Challenges />} />
                            <Route path="/leaderboard" element={<Leaderboard />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/lessons" element={lessonsPage} />
                            <Route path="/lessons/:courseSlug" element={lessonsPage} />
                            <Route path="/lessons/:courseSlug/:slug" element={lessonsPage} />
                            <Route path="/python/*" element={<Python />} />
                            <Route path="/privacy" element={<Privacy />} />
                            <Route path="/settings" element={<Settings />} />
                            <Route path="/terms" element={<Terms />} />
                            <Route path="*" element={<NotFound />} />
                        </Route>
                    </Routes>
                </StudySpaceProvider>
            </AuthProvider>
        </ToastProvider>
        </ThemeProvider>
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
