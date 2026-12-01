import { Navigate, Route, Routes, useParams } from "react-router-dom";
import LessonRenderer from "../components/learning/LessonRenderer.jsx";
import QuizRunner from "../components/learning/QuizRunner.jsx";
import { getLessonBySlug, getQuizBySlug } from "../data/courses/index.js";
import NotFound from "../NotFound.jsx";
import PyNav from "./pyNav.jsx";

function PythonTopicRoute() {
    const { slug } = useParams();
    const lesson = getLessonBySlug(slug);
    if (lesson) {
        return (
            <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
                <PyNav />
                <LessonRenderer lesson={lesson} />
            </div>
        );
    }

    const quiz = getQuizBySlug(slug);
    if (quiz) {
        return (
            <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
                <PyNav />
                <QuizRunner quiz={quiz} />
            </div>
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
