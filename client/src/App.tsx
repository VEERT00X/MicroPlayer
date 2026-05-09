import { createContext, useState, useEffect } from "react";
import { useSettings } from "./hooks/useSettings";


import Dashboard from "./components/Dashboard";
import SpotifyScript from "./components/SpotifyScript";
import Footer from "./components/Footer";
import Login from "./components/Login";

const Settings = createContext<ReturnType<typeof useSettings> | null>(null);
const AuthToken = createContext<string | null>(null);
const SpotifyPlayer = createContext<unknown>(null);


const App = () => {
  const [token, setToken] = useState<string | null>(null);
  const [token_expiry, setTokenExpiry] = useState<number | null>(null);
  const [spotifyPlayer, setSpotifyPlayer] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);

  const refreshToken = async () => {
    try {
      const res = await fetch("/api/auth/refresh", {
        credentials: "include",
      });

      const data = await res.json();

      if (data?.access_token) {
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
  };

  useEffect(() => {
    if (!token || !token_expiry) return;

    const timeout = token_expiry - Date.now() - 60 * 1000;
    if (timeout <= 0) {
      refreshToken();
    } else {
      const timer = setTimeout(refreshToken, timeout);
      return () => clearTimeout(timer);
    }
  }, [token, token_expiry]);


  const settings = useSettings();

  useEffect(() => {
    const getAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
        });

        const data = await res.json();

        if (data?.authenticated) {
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

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div id="App">
      {token ? (
        <Settings.Provider value={settings}>
          <AuthToken.Provider value={token}>
            {spotifyPlayer === null && (
              <SpotifyScript setplayer={setSpotifyPlayer} player={null} />
            )}

            {spotifyPlayer && (
              <SpotifyPlayer.Provider value={spotifyPlayer}>
                <Dashboard />
              </SpotifyPlayer.Provider>
            )}
          </AuthToken.Provider>
        </Settings.Provider>
      ) : (
        <Login />
      )}
      <AuthToken.Provider value={token}>
        <Footer />
      </AuthToken.Provider>
    </div>
  );
};

export default App;

// exports
export { Settings, AuthToken, SpotifyPlayer };