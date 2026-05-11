import { Version } from "../main"
import { useContext } from "react";
import { AuthToken } from "../App";
import './Footer.scss';
import { IconExternalLink } from '@tabler/icons-react';

const Footer = () => {
    const authToken = useContext(AuthToken);

    return (
        <div id="footer" className={authToken !== null ? "" : "notlogegdin"}>
            <div className="left">
                <a href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">
                    Open Official Player
                    <IconExternalLink size={16} />
                </a>
            </div>
            <div className="right">
                <span className="hide-on-mobile">Microplayer v{Version}</span>
                <span>Made by <a href="https://github.com/VEERT00X" target="_blank" rel="noopener noreferrer">@VEERT00X</a></span>
                <span className="hide-on-mobile">Source code on <a href="https://github.com/VEERT00X/MicroPlayer" target="_blank" rel="noopener noreferrer">GitHub</a></span>
                <span>Not associated with Spotify</span>
            </div>
        </div>
    )
}


export default Footer;