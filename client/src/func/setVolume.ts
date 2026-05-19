const setVolume = (volume: number) => {
    fetch('/api/spotify/setVolume', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ volume }),
    })
    .then(response => response.json())
    .catch((error) => {
        console.error('Error setting volume:', error);
    });
};

export default setVolume;