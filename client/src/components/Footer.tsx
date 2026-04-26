import { Version } from "../main"
import './Footer.scss';

const Footer = () => {


    return (
        <div id="footer">
            <div className="left">
                <a href="/player">Open Full Player</a>
                <a href="/player-spotify">Open Spotify Player</a>
            </div>
            <div className="right">
                <span>Microplayer v{Version}</span>
                <span>Made by <a href="https://github.com/VEERT00X" target="_blank" rel="noopener noreferrer">@VEERT00X</a></span>
                <span>Source code on <a href="https://github.com/VEERT00X/MicroPlayer" target="_blank" rel="noopener noreferrer">GitHub</a></span>
                <span>Not associated with Spotify</span>
            </div>
        </div>
    )
}


export default Footer;