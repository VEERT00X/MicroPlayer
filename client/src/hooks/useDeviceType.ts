import { useState, useEffect } from 'react';

const useDeviceType = () => {
    const [deviceType, setDeviceType] = useState<'mobile' | 'desktop'>('desktop');
    
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth <= 660) {
                setDeviceType('mobile');
            }
            else {
                setDeviceType('desktop');
            }
        };
        
        handleResize();
        window.addEventListener('resize', handleResize);
        
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);
    
    return deviceType;
};


export default useDeviceType;