import './Login.scss';

import { IconBrandSpotifyFilled } from '@tabler/icons-react';

const Login = () => { 
    return(
        <div id="Login">
            {/* <img src="/logo192.png" alt="MicroPlayer Logo" className='logo' />  */} {/* Placeholder for logo, will be replaced with actual logo */}
            <h2 id='main-title'>MicroPlayer for Spotify</h2>
            <a href="/api/login" className="login-button">
                <IconBrandSpotifyFilled />
                Login with Spotify
            </a>
        </div>
    )
}

export default Login;