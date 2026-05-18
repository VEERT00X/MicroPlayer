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
            <span className='info'>
                This web app uses cookies by logging in you aceept the <a href="/Terms-of-service.txt">Terms of Service</a> and the <a href="/Privacy-policy.txt">Privacy Policy</a>.
            </span>
        </div>
    )
}

export default Login;