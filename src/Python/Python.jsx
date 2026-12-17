/* eslint-disable react/prop-types */
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import LessonRenderer from "../components/learning/LessonRenderer.jsx";
import QuizRunner from "../components/learning/QuizRunner.jsx";
import { getLessonBySlug, getQuizBySlug } from "../data/courses/index.js";
import NotFound from "../NotFound.jsx";
import PyNav from "./pyNav.jsx";

// Sidebar plus the page's <main> landmark (lessons and quizzes render inside it).
function PythonShell({ children }) {
    return (
        <div className="flex min-h-screen flex-col bg-paper md:flex-row">
            <PyNav />
            <main className="flex min-w-0 flex-1 flex-col">{children}</main>
        </div>
    );
}

function PythonTopicRoute() {
    const { slug } = useParams();
    const lesson = getLessonBySlug(slug);
    if (lesson) {
        return (
            <PythonShell>
                <LessonRenderer lesson={lesson} />
            </PythonShell>
        );
    }

    const quiz = getQuizBySlug(slug);
    if (quiz) {
        return (
            <PythonShell>
                <QuizRunner quiz={quiz} />
            </PythonShell>
        );
    }

    return <NotFound />;
}

export default function Python() {
    return (
        <Routes>
            <Route index element={<Navigate to="pythonIntro" replace />} />
            <Route path=":slug" element={<PythonTopicRoute />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}
