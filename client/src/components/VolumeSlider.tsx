import { useState, useEffect } from 'react';
import setVolume from '../func/setVolume.ts';

import './VolumeSlider.scss';

import { IconVolume, IconVolumeOff } from '@tabler/icons-react';


interface VolumeIconProps {
    volume: number;
    toggleMute: () => void;
}
const VolumeIcon = ({ volume, toggleMute }: VolumeIconProps) => {

    if (volume === 0) {
        return <IconVolumeOff className="vol-icon" onClick={toggleMute}/>;
    }
    return <IconVolume className="vol-icon" onClick={toggleMute}/>;
}

const VolumeSlider = () => {
    const [localVolume, setLocalVolume] = useState<number>(() => {
        const stored = localStorage.getItem('volume');
        if (stored !== null) {
            const parsed = parseInt(stored, 10);
            return isNaN(parsed) ? 50 : parsed;
        }
        return 50;
    });

    const [beforeMuteVolume, setBeforeMuteVolume] = useState<number>(localVolume);
    const [isMuted, setIsMuted] = useState<boolean>(localVolume === 0);

    const toggleMute = () => {
        if (isMuted) {
            setVolume(beforeMuteVolume);
            setLocalVolume(beforeMuteVolume);
        }
        else {
            setBeforeMuteVolume(localVolume);
            setVolume(0);
            setLocalVolume(0);
        }
        setIsMuted(!isMuted);
    }


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLocalVolume(parseInt(e.target.value, 10));
    };

    useEffect(() => {
        setVolume(localVolume);
        localStorage.setItem('volume', localVolume.toString());
    }, [localVolume]);


    return (
        <div id="Volume">
            <VolumeIcon volume={localVolume} toggleMute={toggleMute} />
            <span className="vol-control">0%</span>
            <input
                type="range"
                min={0}
                max={100}
                value={localVolume}
                onChange={handleChange}
            />
            <span className="vol-control">100%</span>
        </div>
    );
};

export default VolumeSlider;