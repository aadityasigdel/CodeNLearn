import { createContext, useCallback, useContext, useState } from "react";
import {
    clearQuizProgress,
    deleteNote,
    exportStudySpace,
    importStudySpace,
    loadStudySpace,
    saveNote,
    saveQuizProgress,
    setLessonCompleted,
    toggleBookmark,
} from "../services/storage";

const StudySpaceContext = createContext(null);

// eslint-disable-next-line react/prop-types
export function StudySpaceProvider({ children }) {
    const [initialState] = useState(() => loadStudySpace());
    const [studySpace, setStudySpace] = useState(initialState.data);
    const [storageWarning, setStorageWarning] = useState(initialState.warning);

    const markLesson = useCallback((lessonId, completed = true) => {
        const updated = setLessonCompleted(lessonId, completed);
        setStudySpace(updated);
        return updated;
    }, []);

    const recordQuizScore = useCallback((quizId, { score, total }) => {
        const updated = saveQuizProgress(quizId, { score, total });
        setStudySpace(updated);
        return updated;
    }, []);

    const resetQuizScore = useCallback((quizId) => {
        const updated = clearQuizProgress(quizId);
        setStudySpace(updated);
        return updated;
    }, []);

    const upsertNote = useCallback((itemId, content) => {
        const updated = saveNote(itemId, content);
        setStudySpace(updated);
        return updated;
    }, []);

    const removeNote = useCallback((itemId) => {
        const updated = deleteNote(itemId);
        setStudySpace(updated);
        return updated;
    }, []);

    const toggleSavedBookmark = useCallback((itemId) => {
        const updated = toggleBookmark(itemId);
        setStudySpace(updated);
        return updated;
    }, []);

    const exportBackup = useCallback(() => {
        return exportStudySpace();
    }, []);

    const importBackup = useCallback((rawInput, options) => {
        const updated = importStudySpace(rawInput, options);
        setStudySpace(updated);
        setStorageWarning(null);
        return updated;
    }, []);

    return (
        <StudySpaceContext.Provider
            value={{
                studySpace,
                storageWarning,
                markLesson,
                recordQuizScore,
                resetQuizScore,
                upsertNote,
                removeNote,
                toggleSavedBookmark,
                exportBackup,
                importBackup,
            }}
        >
            {children}
        </StudySpaceContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStudySpace() {
    const ctx = useContext(StudySpaceContext);
    if (!ctx) {
        throw new Error("useStudySpace must be used within a StudySpaceProvider");
    }
    return ctx;
}
