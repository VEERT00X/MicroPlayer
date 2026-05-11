import { createContext } from "react";
import { useSettings } from "./hooks/useSettings";


import Dashboard from "./components/Dashboard";
import Footer from "./components/Footer";
import Login from "./components/Login";

import { useAuth } from "./hooks/useAuth";
import { useSpotify } from "./hooks/useSpotify";

const Settings = createContext<ReturnType<typeof useSettings> | null>(null);
const AuthToken = createContext<string | null>(null);
const SpotifyPlayer = createContext<unknown>(null);


const App = () => {
  const settings = useSettings();
  const { token, authenticated, loading } = useAuth();
  const spotify = useSpotify(token);

  if (loading) {
    return <div id="App">Loading...</div>;
  }

  if (!token || !authenticated) {
    return (
      <div id="App">
        <Login />
        <Footer />
      </div>
    );
  }

  return (
    <div id="App">
      <Settings.Provider value={settings}>
        <AuthToken.Provider value={token}>
          <SpotifyPlayer.Provider value={spotify}>
              <Dashboard />
            <Footer />
          </SpotifyPlayer.Provider>
        </AuthToken.Provider>
      </Settings.Provider>
    </div>
  );
};

export default App;

// exports
export { Settings, AuthToken, SpotifyPlayer };