import { useEffect, useState } from "react";
import { useContext } from "react";
import { AuthToken } from "../App";

import { type CurrentTrack } from "../types/Song";
import playSong from "../func/playSong";

import "./Search.scss";

import type { SpotifySearchResponse } from "../types/SearchResoults"; 
import { IconX } from "@tabler/icons-react";

const searchForSongs = async (query: string, token: string) => {
    try {
        const res = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            throw new Error(`Spotify API error: ${res.status} ${res.statusText}`);
        }

        const data = await res.json();
        console.log("Search results:", data);
        return data.tracks.items;
    }
    catch (err) {
        console.error("Error searching for songs:", err);
        return [];
    }
};

interface SearchProps {
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
    setCurrentTrack: React.Dispatch<React.SetStateAction<CurrentTrack | null>>;
}

const Search = ({ setShow, setCurrentTrack }: SearchProps) => { 
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SpotifySearchResponse['tracks']['items']>([]);

    const token = useContext(AuthToken);

    const convertToCurrentTrack = (track: SpotifySearchResponse['tracks']['items'][number]): CurrentTrack => {
        return {
            id: track.id,
            title: track.name,
            artist: track.artists.map((a: unknown) => (a as { name: string }).name).join(', '),
            album: track.album.name,
            duration: track.duration_ms,
            albumArtUrl: track.album.images?.[0]?.url || '',
            progress: 0,
            isPlaying: true,
        };
    };

    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            searchForSongs(query, token!).then(setResults);
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [query, token]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQuery(value);

        if (value.length === 0) {
            setResults([]);
        }
    };
    
    return (
        <div id='Search-Container'>
            <div id='Search-Header'>
                <input type='text' placeholder='Search for songs...' value={query} onChange={(e) => handleChange(e)} />
                <button className="icon-close-search" onClick={() => setShow(false)}><IconX /></button>
            </div>
            {query.length > 0 && results.length > 0 && (
                <div id="Search-Results-Container">
                    <div id='Search-Results'>
                        {results.map((track) => (
                            <div key={track.id} className='Search-Result' onClick={() => {
                                playSong(track.uri, token!).then(() => {
                                    setShow(false);
                                    setCurrentTrack(convertToCurrentTrack(track));
                                });
                            }}>
                                <img src={track.album.images?.[0]?.url} alt='Album Art' />
                                <div className='Info'>
                                    <h2>{track.name}</h2>
                                    <h3>{track.artists.map((a: unknown) => (a as { name: string }).name).join(', ')} ⚬ {track.album.name}</h3>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Search;