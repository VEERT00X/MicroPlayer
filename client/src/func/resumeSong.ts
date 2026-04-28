const resumeSong = (token: string) => {
    fetch("https://api.spotify.com/v1/me/player/play", {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    }).catch((err) => {
        console.error("Error resuming playback:", err);
    });
};

export default resumeSong;