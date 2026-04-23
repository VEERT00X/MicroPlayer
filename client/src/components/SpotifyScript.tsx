import { useEffect, useRef, useContext } from "react";
import { AuthToken } from "../App";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SpotifyScript = ({ setplayer }: any) => {
    const token = useContext(AuthToken);

    const scriptLoaded = useRef(false);
    const playerCreated = useRef(false);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const playerRef = useRef<any>(null);

    // Load SDK once
    useEffect(() => {
        if (scriptLoaded.current) return;

        const script = document.createElement("script");
        script.src = "https://sdk.scdn.co/spotify-player.js";
        script.async = true;

        document.body.appendChild(script);
        scriptLoaded.current = true;
    }, []);

    // Create player when token is available
    useEffect(() => {
        if (!token) return;
        if (playerCreated.current) return;

        // @ts-expect-error - Spotify SDK adds this to the window object
        window.onSpotifyWebPlaybackSDKReady = () => {
            if (playerCreated.current) return;

            // @ts-expect-error - Spotify does not provide types for the Player constructor
            const player = new Spotify.Player({
                name: "MicroPlayer",
                getOAuthToken: (cb: (t: string) => void) => {
                    cb(token);
                },
                volume: 1,
            });

            player.addListener("initialization_error", console.error);
            player.addListener("authentication_error", console.error);
            player.addListener("account_error", console.error);
            player.addListener("playback_error", console.error);

            player.addListener("ready", async ({ device_id }) => {
                console.log("Device ID:", device_id);

                try {
                    // Step 1: Transfer playback to Web Player
                    await fetch("https://api.spotify.com/v1/me/player", {
                        method: "PUT",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            device_ids: [device_id],
                            play: false,
                        }),
                    });
                } catch (err) {
                    console.error("Error transferring playback:", err)
                }
            });

            player.connect();

            playerRef.current = player;
            setplayer(player);

            playerCreated.current = true;
        };

        window.onclose = () => {
            if (playerRef.current) {
                playerRef.current.disconnect();
            }
        };

        window.onreset = () => {
            if (playerRef.current) {
                playerRef.current.disconnect();
            }
        };

    }, [token, setplayer]);

    return null;
};

export default SpotifyScript;