const playSong = async (songUri: string, token: string) => {
    try {
        const res = await fetch("https://api.spotify.com/v1/me/player/play", {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                uris: [songUri],
            }),
        });
        
        if (!res.ok) {
            throw new Error(`Spotify API error: ${res.status} ${res.statusText}`);
        }
    } catch (err) {
        console.error("Error playing song:", err);
    }
};

export default playSong;