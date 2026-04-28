const pauseSong = (token: string) => {
    fetch("https://api.spotify.com/v1/me/player/pause", {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    }).catch((err) => {
        console.error("Error pausing playback:", err);
    });
};
    
export default pauseSong;