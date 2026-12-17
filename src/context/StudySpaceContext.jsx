import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
    clearQuizProgress,
    deleteNote,
    exportStudySpace as exportLocalStudySpace,
    importStudySpace,
    loadStudySpace,
    saveCodingAttempt,
    saveInterviewReviewRating,
    saveInterviewTrackProgress,
    saveMockInterview,
    saveNote,
    saveQuizProgress,
    setLessonCompleted,
    toggleBookmark,
} from "../services/storage";
import {
    deleteCloudSnapshot,
    clearLastLogoutMarker,
    getCloudSnapshot,
    getCloudSyncPreference,
    getLastAuthenticatedAccountId,
    getLastLogoutMarker,
    putCloudSnapshot,
    removeCloudSyncPreference,
    saveCloudSyncPreference,
    setLastAuthenticatedAccountId,
    setLastLogoutMarker,
    toStudySpaceBackup,
} from "../services/cloudSync";
import { calculateNextReview } from "../services/reviewScheduler";
import { useAuth } from "./AuthContext";
import { isBackendConfigured } from "../services/apiConfig";

const StudySpaceContext = createContext(null);
const cloudSyncOff = { enabled: false, status: "off", error: "", resolution: null };

// eslint-disable-next-line react/prop-types
export function StudySpaceProvider({ children }) {
    const { user, loading: authLoading } = useAuth();
    const [initialState] = useState(() => loadStudySpace());
    const [studySpace, setStudySpace] = useState(initialState.data);
    const [storageWarning, setStorageWarning] = useState(initialState.warning);
    const [cloudSync, setCloudSync] = useState(cloudSyncOff);
    const studySpaceRef = useRef(studySpace);
    const syncRunRef = useRef(0);
    const previousUserIdRef = useRef(user?.id || null);
    const userId = user?.id || null;

    useEffect(() => {
        studySpaceRef.current = studySpace;
    }, [studySpace]);

    const markLesson = useCallback((lessonId, completed = true) => {
        const updated = setLessonCompleted(lessonId, completed);
        setStudySpace(updated);
        return updated;
    }, []);

    const rateInterviewQuestion = useCallback((questionId, rating) => {
        const current = studySpace.reviewSchedule[questionId];
        const review = calculateNextReview(current, rating);
        const updated = saveInterviewReviewRating(questionId, review);
        setStudySpace(updated);
        return updated;
    }, [studySpace.reviewSchedule]);

    const recordInterviewTrackProgress = useCallback((trackId, progress) => {
        const updated = saveInterviewTrackProgress(trackId, progress);
        setStudySpace(updated);
        return updated;
    }, []);

    const recordMockInterview = useCallback((summary) => {
        const updated = saveMockInterview(summary);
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

    const recordCodingAttempt = useCallback((challengeId, summary) => {
        const updated = saveCodingAttempt(challengeId, summary);
        setStudySpace(updated);
        return updated;
    }, []);

    const exportBackup = useCallback(() => {
        return exportLocalStudySpace();
    }, []);

    const importBackup = useCallback((rawInput, options) => {
        const updated = importStudySpace(rawInput, options);
        setStudySpace(updated);
        setStorageWarning(null);
        return updated;
    }, []);

    const persistSyncSuccess = useCallback((accountId, snapshot, localData) => {
        saveCloudSyncPreference(accountId, {
            enabled: true,
            revision: snapshot.revision,
            syncedLocalUpdatedAt: localData.updatedAt,
            forcePrompt: false,
        });
        setLastAuthenticatedAccountId(accountId);
        clearLastLogoutMarker(accountId);
        setCloudSync({ enabled: true, status: "synced", error: "", resolution: null });
    }, []);

    const handleCloudSyncError = useCallback((error) => {
        if (window.navigator.onLine === false) {
            setCloudSync({ enabled: true, status: "pending", error: "", resolution: null });
            return;
        }
        setCloudSync({ enabled: true, status: "error", error: error.message, resolution: null });
    }, []);

    const reconcileCloudSync = useCallback(
        async (accountId, { forcePrompt = false, accountChanged = false } = {}) => {
            const runId = ++syncRunRef.current;
            setCloudSync((current) => ({ ...current, enabled: true, status: "checking", error: "", resolution: null }));

            try {
                const preference = getCloudSyncPreference(accountId);
                const remote = await getCloudSnapshot();
                if (runId !== syncRunRef.current) return;

                if (!remote || forcePrompt || accountChanged || preference?.forcePrompt || !preference?.revision || !preference.syncedLocalUpdatedAt) {
                    if (forcePrompt || accountChanged) {
                        saveCloudSyncPreference(accountId, {
                            ...(preference || {}),
                            enabled: true,
                            forcePrompt: true,
                        });
                    }
                    setCloudSync({
                        enabled: true,
                        status: "conflict",
                        error: "",
                        resolution: {
                            remote,
                            reason: remote
                                ? "Choose which copy to keep or merge before syncing."
                                : "No cloud copy exists yet. Choose whether to upload this device's Study Space.",
                        },
                    });
                    return;
                }

                const local = studySpaceRef.current;
                const localChanged = local.updatedAt !== preference.syncedLocalUpdatedAt;
                const remoteChanged = remote.revision !== preference.revision;

                if (!localChanged && !remoteChanged) {
                    setCloudSync({ enabled: true, status: "synced", error: "", resolution: null });
                    return;
                }

                if (!localChanged) {
                    const restored = importBackup(toStudySpaceBackup(remote), { mode: "replace" });
                    persistSyncSuccess(accountId, remote, restored);
                    return;
                }

                if (!remoteChanged) {
                    const saved = await putCloudSnapshot(local, remote.revision);
                    if (runId !== syncRunRef.current) return;
                    persistSyncSuccess(accountId, saved, local);
                    return;
                }

                setCloudSync({
                    enabled: true,
                    status: "conflict",
                    error: "",
                    resolution: { remote, reason: "This device and the cloud copy both changed." },
                });
            } catch (error) {
                if (runId !== syncRunRef.current) return;
                if (error.status === 409 && error.code === "SYNC_CONFLICT") {
                    try {
                        const latest = await getCloudSnapshot();
                        if (runId !== syncRunRef.current) return;
                        setCloudSync({
                            enabled: true,
                            status: "conflict",
                            error: "",
                            resolution: {
                                remote: latest,
                                reason: "The cloud copy changed while syncing. Review the latest version.",
                            },
                        });
                        return;
                    } catch (refreshError) {
                        if (runId !== syncRunRef.current) return;
                        handleCloudSyncError(refreshError);
                        return;
                    }
                }
                handleCloudSyncError(error);
            }
        },
        [handleCloudSyncError, importBackup, persistSyncSuccess],
    );

    useEffect(() => {
        if (authLoading) return undefined;
        if (!userId || !isBackendConfigured()) {
            syncRunRef.current += 1;
            setCloudSync(cloudSyncOff);
            return undefined;
        }

        try {
            const previousAccountId = getLastAuthenticatedAccountId();
            const logoutMarker = getLastLogoutMarker();
            setLastAuthenticatedAccountId(userId);
            const preference = getCloudSyncPreference(userId);
            if (!preference?.enabled) {
                setCloudSync(cloudSyncOff);
                return undefined;
            }
            void reconcileCloudSync(userId, {
                accountChanged:
                    Boolean(previousAccountId && previousAccountId !== userId) ||
                    Boolean(logoutMarker?.userId === userId && logoutMarker.updatedAt !== studySpaceRef.current.updatedAt),
            });
        } catch (error) {
            setCloudSync({ enabled: false, status: "error", error: error.message, resolution: null });
        }

        return () => {
            syncRunRef.current += 1;
        };
    }, [authLoading, userId, reconcileCloudSync]);

    useEffect(() => {
        if (authLoading) return;
        const previousUserId = previousUserIdRef.current;
        if (previousUserId && !userId) {
            try {
                setLastLogoutMarker(previousUserId, studySpaceRef.current.updatedAt);
            } catch (error) {
                setCloudSync({ enabled: false, status: "error", error: error.message, resolution: null });
            }
        }
        previousUserIdRef.current = userId;
    }, [authLoading, userId]);

    const enableCloudSync = useCallback(async () => {
        if (!userId || !isBackendConfigured()) return;
        try {
            saveCloudSyncPreference(userId, {
                enabled: true,
                revision: null,
                syncedLocalUpdatedAt: null,
                forcePrompt: true,
            });
            await reconcileCloudSync(userId, { forcePrompt: true });
        } catch (error) {
            setCloudSync({ enabled: true, status: "error", error: error.message, resolution: null });
        }
    }, [userId, reconcileCloudSync]);

    const resolveCloudSync = useCallback(
        async (choice) => {
            if (!userId || cloudSync.status !== "conflict" || !cloudSync.resolution) return;
            const { remote } = cloudSync.resolution;
            const runId = ++syncRunRef.current;
            setCloudSync({ enabled: true, status: "syncing", error: "", resolution: null });

            try {
                let local = studySpaceRef.current;
                let saved;

                if (choice === "remote") {
                    if (!remote) throw new Error("There is no cloud copy to restore.");
                    local = importBackup(toStudySpaceBackup(remote), { mode: "replace" });
                    saved = remote;
                } else if (choice === "merge") {
                    if (!remote) throw new Error("There is no cloud copy to merge.");
                    local = importBackup(toStudySpaceBackup(remote), { mode: "merge" });
                    saved = await putCloudSnapshot(local, remote.revision);
                } else if (choice === "local") {
                    saved = await putCloudSnapshot(local, remote?.revision ?? null);
                } else {
                    throw new Error("Choose a valid cloud sync action.");
                }

                if (runId !== syncRunRef.current) return;
                persistSyncSuccess(userId, saved, local);
            } catch (error) {
                if (runId !== syncRunRef.current) return;
                if (error.status === 409 && error.code === "SYNC_CONFLICT") {
                    try {
                        const latest = await getCloudSnapshot();
                        if (runId !== syncRunRef.current) return;
                        setCloudSync({
                            enabled: true,
                            status: "conflict",
                            error: "",
                            resolution: { remote: latest, reason: "The cloud copy changed while resolving. Review the latest version." },
                        });
                        return;
                    } catch (refreshError) {
                        if (runId !== syncRunRef.current) return;
                        handleCloudSyncError(refreshError);
                        return;
                    }
                }
                handleCloudSyncError(error);
            }
        },
        [cloudSync.resolution, cloudSync.status, handleCloudSyncError, importBackup, persistSyncSuccess, userId],
    );

    const syncNow = useCallback(() => {
        if (userId) return reconcileCloudSync(userId);
        return Promise.resolve();
    }, [reconcileCloudSync, userId]);

    const deferCloudSyncConflict = useCallback(() => {
        setCloudSync((current) => ({ ...current, status: "paused", error: "", resolution: null }));
    }, []);

    const disableCloudSync = useCallback(async () => {
        if (!userId) return;
        const runId = ++syncRunRef.current;
        setCloudSync({ enabled: true, status: "syncing", error: "", resolution: null });
        try {
            await deleteCloudSnapshot();
            if (runId !== syncRunRef.current) return;
            removeCloudSyncPreference(userId);
            setCloudSync(cloudSyncOff);
        } catch (error) {
            if (runId !== syncRunRef.current) return;
            setCloudSync({ enabled: true, status: "error", error: error.message, resolution: null });
        }
    }, [userId]);

    useEffect(() => {
        if (!userId || !cloudSync.enabled || cloudSync.status !== "synced") return undefined;

        let preference;
        try {
            preference = getCloudSyncPreference(userId);
        } catch (error) {
            handleCloudSyncError(error);
            return undefined;
        }
        if (!preference?.enabled || preference.syncedLocalUpdatedAt === studySpace.updatedAt) return undefined;

        const timer = window.setTimeout(async () => {
            const runId = ++syncRunRef.current;
            setCloudSync({ enabled: true, status: "syncing", error: "", resolution: null });
            try {
                const localData = studySpaceRef.current;
                const saved = await putCloudSnapshot(localData, preference.revision);
                if (runId !== syncRunRef.current) return;
                persistSyncSuccess(userId, saved, localData);
            } catch (error) {
                if (runId !== syncRunRef.current) return;
                if (error.status === 409 && error.code === "SYNC_CONFLICT") {
                    try {
                        const remote = await getCloudSnapshot();
                        if (runId !== syncRunRef.current) return;
                        setCloudSync({
                            enabled: true,
                            status: "conflict",
                            error: "",
                            resolution: { remote, reason: "This device and the cloud copy both changed." },
                        });
                        return;
                    } catch (refreshError) {
                        if (runId !== syncRunRef.current) return;
                        handleCloudSyncError(refreshError);
                        return;
                    }
                }
                handleCloudSyncError(error);
            }
        }, 1000);

        return () => window.clearTimeout(timer);
    }, [cloudSync.enabled, cloudSync.status, handleCloudSyncError, persistSyncSuccess, studySpace.updatedAt, userId]);

    useEffect(() => {
        if (!userId || !cloudSync.enabled || cloudSync.status !== "pending") return undefined;
        const handleOnline = () => void syncNow();
        window.addEventListener("online", handleOnline);
        return () => window.removeEventListener("online", handleOnline);
    }, [cloudSync.enabled, cloudSync.status, syncNow, userId]);

    return (
        <StudySpaceContext.Provider
            value={useMemo(() => ({
                studySpace,
                storageWarning,
                cloudSync,
                enableCloudSync,
                resolveCloudSync,
                syncNow,
                deferCloudSyncConflict,
                disableCloudSync,
                markLesson,
                recordQuizScore,
                resetQuizScore,
                upsertNote,
                removeNote,
                toggleSavedBookmark,
                recordCodingAttempt,
                rateInterviewQuestion,
                recordInterviewTrackProgress,
                recordMockInterview,
                exportBackup,
                importBackup,
            }), [
                studySpace,
                storageWarning,
                cloudSync,
                enableCloudSync,
                resolveCloudSync,
                syncNow,
                deferCloudSyncConflict,
                disableCloudSync,
                markLesson,
                recordQuizScore,
                resetQuizScore,
                upsertNote,
                removeNote,
                toggleSavedBookmark,
                recordCodingAttempt,
                rateInterviewQuestion,
                recordInterviewTrackProgress,
                recordMockInterview,
                exportBackup,
                importBackup,
            ])}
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
