interface Track {
    id: string;
    title: string;
    artist: string;
    album: string;
    duration: number;
    albumArtUrl: string;
}

interface CurrentTrack extends Track {
    progress: number;
    isPlaying: boolean;
}

export type { Track, CurrentTrack };