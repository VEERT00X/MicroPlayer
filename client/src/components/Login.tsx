import './Login.scss';

import { IconBrandSpotifyFilled } from '@tabler/icons-react';

const Login = () => { 
    return(
        <div id="Login">
            <img src="/logo192.png" alt="MicroPlayer Logo" className='logo' />
            <a href="/api/login" className="login-button">
                <IconBrandSpotifyFilled />
                Login with Spotify
            </a>
        </div>
    )
}

export default Login;