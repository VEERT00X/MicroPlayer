import './Dashboard.scss';
import React, { useContext, useEffect, useState } from 'react';
import { AuthToken, Settings } from '../App.tsx';

import Search from './Search.tsx';
import SettingsComponent from './Settings.tsx';

import useFavicon from '../hooks/setFavicon.ts';

import {
    IconSettings,
    IconSearch, IconPlayerTrackNextFilled, IconPlayerTrackPrevFilled, IconPlayerPlayFilled, IconPlayerPauseFilled,
    IconLoader2,
} from '@tabler/icons-react';

import { useSpotify } from '../hooks/useSpotify.ts';
import useDeviceType from "../hooks/useDeviceType.ts";
import getDominantColor from '../func/getDominatColor.ts';
import resumeSong from '../func/resumeSong.ts';
import pauseSong from '../func/pauseSong.ts';

import type { CurrentTrack } from '../types/Song.ts';
import formatTime from '../func/formatTime.ts';
import VolumeSlider from './VolumeSlider.tsx';

const CURRENT_TRACK_POLL_INTERVAL = 3000;

interface PlayPauseButtonProps {
    isPlaying: boolean;
    onPlay: () => void;
    onPause: () => void;
    setIsPlaying: (isPlaying: boolean) => void;
}
const PlayPauseButton = ({ isPlaying, onPlay, onPause, setIsPlaying }: PlayPauseButtonProps) => {
    const handleClick = ({ func }: { func: () => void }) => {
        setIsPlaying(!isPlaying);
        func();
    }

    return (
        <button onClick={isPlaying ? () => handleClick({ func: onPause }) : () => handleClick({ func: onPlay })}>
            {isPlaying ? <IconPlayerPauseFilled /> : <IconPlayerPlayFilled />}
        </button>
    );
};

interface ProgressBarProps {
    progress: number;
    setProgress: React.Dispatch<React.SetStateAction<number>>;
    duration: number;
}
const ProgressBar = ({ progress, setProgress, duration }: ProgressBarProps) => {
    const progressPercent = (progress / duration) * 100;
    const token = useContext(AuthToken);

    const onClick = (e: React.MouseEvent<HTMLInputElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const newProgressPercent = clickX / rect.width;
        const newProgress = newProgressPercent * duration;

        setProgress(newProgress);
        fetch(`https://api.spotify.com/v1/me/player/seek?position_ms=${Math.floor(newProgress)}`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }).catch(err => console.error("Error seeking song:", err));
    };

    return (
        <div id='Progress'>
            <span className='vol-control'>{formatTime(progress)}</span>
            <input type='range' min={0} max={100} value={progressPercent} readOnly step={1} onClick={onClick} />
            <span className='vol-control'>{formatTime(duration)}</span>
        </div>
    );
};

const Dashboard = () => {
    const token = useContext(AuthToken);
    const [searchMode, setSearchMode] = useState(false);
    const [currentTrack, setCurrentTrack] = useState<CurrentTrack | null>(null);
    const [currentTrackLoading, setCurrentTrackLoading] = useState(true);

    const [bgColor, setBgColor] = useState<string>('#000');

    const { loading } = useSpotify(token);

    const isAppLoading = loading || currentTrackLoading;

    // Settings
    const [settingsShow, setSettingsShow] = useState(false);
    const settings = useContext(Settings);
    const showImageBackground = settings && settings["show-image-background"] ? settings["show-image-background"].value : false;
    const [isPlaying, setIsPlaying] = useState(false);

    // Progress bar logic
    const [progress, setProgress] = useState(0);

    const deviceType = useDeviceType();

    useEffect(() => {
        if (isPlaying && currentTrack) {
            const interval = setInterval(() => {
                setProgress(prev => {
                    if (prev + 1000 >= currentTrack.duration) {
                        clearInterval(interval);
                        return currentTrack.duration;
                    }
                    return prev + 1000;
                });
            }, 1000);
            return () => clearInterval(interval);
        } else {
            setProgress(currentTrack?.progress || 0);
        }
    }, [isPlaying, currentTrack]);

    useEffect(() => {
        if (currentTrack?.albumArtUrl) {
            getDominantColor(currentTrack.albumArtUrl)
                .then(setBgColor)
                .catch(err => {
                    console.error("Error getting dominant color:", err);
                    setBgColor('#000');
                });
        } else {
            setBgColor('#000');
        }
    }, [currentTrack?.albumArtUrl]);

    useEffect(() => {
        const fetchCurrentTrack = async () => {
            try {
                const res = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (res.status === 204) {
                    setCurrentTrack(null);
                    return;
                }
                if (!res.ok) {
                    throw new Error(`Spotify API error: ${res.status} ${res.statusText}`);
                }

                const data = await res.json();

                if (data && data.item) {
                    const track = data.item;
                    setCurrentTrack({
                        id: track.id,
                        title: track.name,
                        artist: track.artists.map((a: unknown) => (a as { name: string }).name).join(', '),
                        album: track.album.name,
                        duration: track.duration_ms,
                        albumArtUrl: track.album.images[0]?.url || '',
                        progress: data.progress_ms,
                        isPlaying: data.is_playing,
                    });
                    setIsPlaying(data.is_playing);
                    setProgress(data.progress_ms);

                    console.log("Fetched current track:", {
                        title: track.name,
                        artist: track.artists.map((a: unknown) => (a as { name: string }).name).join(', '),
                        album: track.album.name,
                    });
                } else {
                    setCurrentTrack(null);
                }
            } catch (err) {
                console.error("Error fetching current track:", err);
                setCurrentTrack(null);
            } finally {
                setCurrentTrackLoading(false);
            }
        };
        fetchCurrentTrack();
        const interval = setInterval(fetchCurrentTrack, CURRENT_TRACK_POLL_INTERVAL);
        return () => clearInterval(interval);
    }, [token]);

    useEffect(() => {
        if (currentTrack) {
            document.title = `${currentTrack.title} - ${currentTrack.artist}`;
        } else {
            document.title = 'MicroPlayer';
        }
    }, [currentTrack]);

    const HandleLogOut = async () => {
        setCurrentTrack(null);
        setCurrentTrackLoading(true);
        setSearchMode(false);
        setSettingsShow(false);

        try {
            const res = await fetch("/api/logout", {
                method: "GET",
                credentials: "include",
            });

            if (!res.ok) {
                throw new Error(`Logout failed: ${res.status} ${res.statusText}`);
            }

            window.location.href = "/";
        }
        catch (err) {
            console.error("Error during logout:", err);
        }

    };

    useFavicon(currentTrack?.albumArtUrl || '/favicon.svg');

    return (
        <div id='Dashboard-Container'>
            <div id='Background' style={{ backgroundColor: bgColor }} />

            {showImageBackground && currentTrack?.albumArtUrl && (
                <div id='Overlay' style={{ backgroundImage: `url(${currentTrack?.albumArtUrl})` }} />
            )}

            {isAppLoading || !currentTrack ? (
                <div id='Dashboard' className='loading'>
                    <div id='Loading'>
                        <IconLoader2 className='spinner' />
                    </div>
                </div>
            ) : (
                <>
                    {searchMode ? (
                        <Search setShow={setSearchMode} setCurrentTrack={setCurrentTrack} />
                    ) : (
                        <>
                            <SettingsComponent
                                HandleLogOut={HandleLogOut}
                                show={settingsShow}
                                setShow={setSettingsShow}
                            />

                            {!settingsShow && (
                                <>
                                    <div id='top-header'>
                                        <div id='top-header-content'>
                                            <div className='left'>
                                                <button onClick={() => setSettingsShow(true)}>
                                                    <IconSettings />
                                                </button>
                                            </div>
                                            <VolumeSlider />
                                            <div className='right'>
                                                <button onClick={() => setSearchMode(true)}>
                                                    <IconSearch />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div id='Dashboard'>
                                        <div id='Header'>
                                            <img src={currentTrack?.albumArtUrl} alt='Album Art' />
                                            <div id='Info'>
                                                <h2>{currentTrack?.title}</h2>
                                                <h3>
                                                    {deviceType === 'mobile' ? (
                                                        <>
                                                            {currentTrack?.artist}
                                                        </>
                                                    ) : (
                                                        <>
                                                            {currentTrack?.album} ⚬ {currentTrack?.artist}
                                                        </>
                                                    )}
                                                </h3>
                                            </div>
                                        </div>

                                        <div id="Body">
                                            <div id='Controls'>
                                                <button className='tba'><IconPlayerTrackPrevFilled /></button>

                                                {token && (
                                                    <PlayPauseButton
                                                        isPlaying={isPlaying}
                                                        onPlay={() => resumeSong(token)}
                                                        onPause={() => pauseSong(token)}
                                                        setIsPlaying={setIsPlaying}
                                                    />
                                                )}

                                                <button className='tba'><IconPlayerTrackNextFilled /></button>
                                            </div>

                                            {currentTrack?.duration ? (
                                                <ProgressBar
                                                    progress={progress}
                                                    setProgress={setProgress}
                                                    duration={currentTrack.duration}
                                                />
                                            ) : (
                                                <div id='Progress'>
                                                    <span className='vol-control'>0:00</span>
                                                    <input type='range' min={0} max={100} value={0} readOnly />
                                                    <span className='vol-control'>0:00</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );

}

export default Dashboard;   