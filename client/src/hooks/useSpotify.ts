import { useEffect, useRef, useState } from "react";

type SpotifyPlayer = {
    connect: () => Promise<boolean>;
    disconnect: () => void;

    addListener: (
        event:
            | "ready"
            | "not_ready"
            | "initialization_error"
            | "authentication_error"
            | "account_error"
            | "playback_error",
        callback: (data: unknown) => void
    ) => boolean;
};

type SpotifyNamespace = {
    Player: new (options: {
        name: string;
        getOAuthToken: (cb: (token: string) => void) => void;
        volume?: number;
    }) => SpotifyPlayer;
};

type SpotifyPlayerState = {
    player: SpotifyPlayer | null;
    ready: boolean;
    deviceId: string | null;
};

declare global {
    interface Window {
        Spotify: SpotifyNamespace;
        onSpotifyWebPlaybackSDKReady: () => void;
    }
}

export const useSpotify = (
    token: string | null
): SpotifyPlayerState => {
    const [player, setPlayer] = useState<SpotifyPlayer | null>(null);
    const [ready, setReady] = useState(false);
    const [deviceId, setDeviceId] = useState<string | null>(null);

    const tokenRef = useRef<string | null>(token);

    useEffect(() => {
        tokenRef.current = token;
    }, [token]);

    useEffect(() => {
        if (!token) return;

        let mounted = true;
        let spotifyPlayer: SpotifyPlayer | null = null;

        const initializeSpotifyPlayer = async () => {
            if (!document.getElementById("spotify-player-script")) {
                const script = document.createElement("script");

                script.id = "spotify-player-script";
                script.src = "https://sdk.scdn.co/spotify-player.js";
                script.async = true;

                document.body.appendChild(script);
            }

            window.onSpotifyWebPlaybackSDKReady = () => {
                if (!mounted) return;

                spotifyPlayer = new window.Spotify.Player({
                    name: "My Spotify Player",

                    getOAuthToken: (cb) => {
                        if (tokenRef.current) {
                            cb(tokenRef.current);
                        }
                    },

                    volume: 0.5,
                });

                spotifyPlayer.addListener("ready", ({ device_id }: { device_id: string }) => {
                    console.log("Spotify ready:", device_id);

                    setReady(true);
                    setDeviceId(device_id);
                });

                spotifyPlayer.addListener("not_ready", ({ device_id }: { device_id: string }) => {
                    console.log("Spotify offline:", device_id);

                    setReady(false);
                });

                spotifyPlayer.addListener(
                    "initialization_error",
                    ({ message }: { message: string }) => {
                        console.error("Initialization error:", message);
                    }
                );

                spotifyPlayer.addListener(
                    "authentication_error",
                    ({ message }: { message: string }) => {
                        console.error("Authentication error:", message);
                    }
                );

                spotifyPlayer.addListener(
                    "account_error",
                    ({ message }: { message: string }) => {
                        console.error("Account error:", message);
                    }
                );

                spotifyPlayer.addListener(
                    "playback_error",
                    ({ message }: { message: string }) => {
                        console.error("Playback error:", message);
                    }
                );

                spotifyPlayer.connect();

                setPlayer(spotifyPlayer);
            };
        };

        initializeSpotifyPlayer();

        return () => {
            mounted = false;

            setReady(false);
            setDeviceId(null);

            if (spotifyPlayer) {
                spotifyPlayer.disconnect();
            }
        };
    }, [token]);

    return {
        player,
        ready,
        deviceId,
    };
};