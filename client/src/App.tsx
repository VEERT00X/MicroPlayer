import { createContext, useState, useEffect } from "react";

import Dashboard from "./components/Dashboard";
import SpotifyScript from "./components/SpotifyScript";
import Footer from "./components/Footer";
import Login from "./components/Login";

const Settings = createContext({});
const AuthToken = createContext<string | null>(null);
const SpotifyPlayer = createContext<unknown>(null);

const App = () => {
  const [token, setToken] = useState<string | null>(null);
  const [spotifyPlayer, setSpotifyPlayer] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);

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
        <Settings.Provider value={{}}>
          <AuthToken.Provider value={token}>
            {token && spotifyPlayer === null && (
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
      <Footer />
    </div>
  );
};

export default App;

export { Settings, AuthToken, SpotifyPlayer };