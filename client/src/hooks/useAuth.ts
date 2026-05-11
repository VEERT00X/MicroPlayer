import { useState, useEffect, useCallback } from "react";

type AuthState = {
    token: string | null;
    loading: boolean;
    authenticated: boolean;
};

export const useAuth = (): AuthState => {
    const [token, setToken] = useState<string | null>(null);
    const [tokenExpiry, setTokenExpiry] = useState<number | null>(
        document.cookie.split("; ").find((row) => row.startsWith("spotify_token_expiry="))?.split("=")[1]
            ? parseInt(document.cookie.split("; ").find((row) => row.startsWith("spotify_token_expiry="))!.split("=")[1], 10)
            : null
    );
    const [loading, setLoading] = useState(true);

    const refreshToken = useCallback(async () => {
        try {
            const res = await fetch("/api/auth/refresh", {
                credentials: "include",
            });

            if (!res.ok) {
                setToken(null);
                setTokenExpiry(null);
                return;
            }

            const data = await res.json();
            if (data?.access_token && data?.expires_in) {
                setToken(data.access_token);
                setTokenExpiry(Date.now() + data.expires_in * 1000);
            } else {
                setToken(null);
                setTokenExpiry(null);
            }
        } catch (err) {
            console.error("Error refreshing token:", err);
            setToken(null);
            setTokenExpiry(null);
        }
    }, []);

    useEffect(() => {
        if (!token || !tokenExpiry) {
            setLoading(false);
            return;
        }

        const timeout = tokenExpiry - Date.now() - 60 * 1000;
        let timer: ReturnType<typeof setTimeout> | null = null;

        if (timeout <= 0) {
            refreshToken();
        } else {
            timer = setTimeout(refreshToken, timeout);
        }

        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [token, tokenExpiry, refreshToken]);

    useEffect(() => {
        const getAuth = async () => {
            try {
                const res = await fetch("/api/auth/me", {
                    credentials: "include",
                });

                if (!res.ok) {
                    setToken(null);
                    return;
                }

                const data = await res.json();

                if (data?.authenticated && data?.access_token) {
                    setToken(data.access_token);
                } else {
                    setToken(null);
                }
            } catch (err) {
                console.error("Error fetching auth token:", err);
                setToken(null);
            } finally {
                setLoading(false);
            }
        };

        getAuth();
    }, []);

    return {
        token,
        loading,
        authenticated: !!token,
    };
}