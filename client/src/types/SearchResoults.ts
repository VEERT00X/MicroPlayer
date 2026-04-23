export interface SpotifySearchResponse {
    tracks: SpotifyTracks;
}

export interface SpotifyTracks {
    href: string;
    items: SpotifyTrack[];
    limit: number;
    next: string | null;
    offset: number;
    previous: string | null;
    total: number;
}

export interface SpotifyTrack {
    id: string;
    name: string;
    uri: string;
    type: "track";
    duration_ms: number;
    explicit: boolean;
    popularity: number;
    preview_url: string | null;
    track_number: number;
    disc_number: number;
    is_local: boolean;
    is_playable: boolean;

    href: string;
    external_urls: {
        spotify: string;
    };
    external_ids: {
        isrc: string;
    };

    artists: SpotifyArtist[];
    album: SpotifyAlbum;
    available_markets: string[];
}

export interface SpotifyArtist {
    id?: string;
    name: string;
    href?: string;
    type?: "artist";
    uri?: string;
    external_urls?: {
        spotify: string;
    };
}

export interface SpotifyAlbum {
    id: string;
    name: string;
    album_type: string;
    total_tracks?: number;

    href: string;
    uri: string;

    artists: SpotifyArtist[];
    available_markets: string[];

    external_urls: {
        spotify: string;
    };

    images?: SpotifyImage[];
}

export interface SpotifyImage {
    url: string;
    height: number;
    width: number;
}