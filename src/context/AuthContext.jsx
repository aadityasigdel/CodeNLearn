import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import StatusBanner from "../components/ui/StatusBanner";
import { ApiError, apiRequest, refreshAccessToken, setAccessToken } from "../services/apiClient";
import { getApiBaseUrl, isBackendConfigured, subscribeBackendConfig } from "../services/apiConfig";

const AuthContext = createContext(null);
const SESSION_HINT_KEY = "cnl:v1:hasSession";

function hasSessionHint() {
    try {
        return globalThis.localStorage?.getItem(SESSION_HINT_KEY) === "1";
    } catch {
        return false;
    }
}

function setSessionHint(active) {
    try {
        if (active) globalThis.localStorage?.setItem(SESSION_HINT_KEY, "1");
        else globalThis.localStorage?.removeItem(SESSION_HINT_KEY);
    } catch {
        // Ignore storage restrictions.
    }
}

// eslint-disable-next-line react/prop-types
export function AuthProvider({ children }) {
    const [apiBaseUrl, setApiBaseUrl] = useState(() => getApiBaseUrl());
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => isBackendConfigured() && hasSessionHint());
    const [sessionError, setSessionError] = useState("");

    useEffect(() => {
        return subscribeBackendConfig((nextUrl) => {
            setAccessToken(null);
            setSessionHint(false);
            setUser(null);
            setSessionError("");
            setApiBaseUrl(nextUrl);
        });
    }, []);

    useEffect(() => {
        let active = true;
        if ((!apiBaseUrl && !isBackendConfigured()) || !hasSessionHint()) {
            setLoading(false);
            return () => {
                active = false;
            };
        }

        setLoading(true);
        refreshAccessToken()
            .then((token) => {
                if (!token) {
                    setSessionHint(false);
                    return null;
                }
                return apiRequest("/api/users/me");
            })
            .then((result) => {
                if (active) setUser(result?.user || null);
            })
            .catch((error) => {
                setAccessToken(null);
                setSessionHint(false);
                if (active) setSessionError(error.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [apiBaseUrl]);

    const login = useCallback(async (credentials) => {
        const result = await apiRequest("/api/auth/login", {
            method: "POST",
            body: credentials,
            skipRefresh: true,
        });
        if (typeof result?.access_token !== "string" || !result.user) {
            throw new ApiError("The server returned an invalid sign-in response.", { code: "INVALID_RESPONSE" });
        }
        setAccessToken(result.access_token);
        setSessionHint(true);
        setUser(result.user);
        setSessionError("");
        return result.user;
    }, []);

    const signup = useCallback(async (details) => {
        return apiRequest("/api/auth/signup", {
            method: "POST",
            body: details,
            skipRefresh: true,
        });
    }, []);

    const logout = useCallback(async () => {
        let errorMessage = "";
        try {
            await apiRequest("/api/auth/logout", { method: "POST", skipRefresh: true });
        } catch (error) {
            if (error.status !== 401) errorMessage = error.message;
        } finally {
            setAccessToken(null);
            setSessionHint(false);
            setUser(null);
            setSessionError(errorMessage);
        }
        return errorMessage.length === 0;
    }, []);

    const value = useMemo(
        () => ({
            user,
            loading,
            sessionError,
            backendUrl: apiBaseUrl || getApiBaseUrl(),
            isBackendConnected: isBackendConfigured(),
            login,
            signup,
            logout,
        }),
        [user, loading, sessionError, apiBaseUrl, login, signup, logout],
    );

    return (
        <AuthContext.Provider value={value}>
            {sessionError && (
                <StatusBanner variant="error" title="Authentication issue" className="rounded-none">
                    {sessionError}
                </StatusBanner>
            )}
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within AuthProvider");
    return context;
}
