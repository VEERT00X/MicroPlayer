import React, { useContext, useEffect, useState } from "react";
import { Settings } from "../App";

import './Settings.scss';

interface Account {
    display_name: string;
    email: string;
    profilePicture: string | null;
}


interface SettingsComponentProps {
    HandleLogOut: () => void;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}


const SettingsComponent = ({ HandleLogOut, show, setShow }: SettingsComponentProps) => {
    const _settings = useContext(Settings);
    const [account, setAccount] = useState<Account | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAccount = async () => {
            try {
                const res = await fetch("/api/account", {
                    credentials: "include",
                });
                if (!res.ok) {
                    throw new Error(`Failed to fetch account info: ${res.status} ${res.statusText}`);
                }
                const data = await res.json();
                setAccount(data);
            }
            catch (err) {
                console.error("Error fetching account info:", err);
            }
            finally {
                setLoading(false);
            }
        }
        fetchAccount();
    }, []);


    if (!show) return null;

    return (
        <div id="settings-container">
            <div id="settings">
                <div id="settings-header">
                    <h2>Settings</h2>
                    <button className="close-button" onClick={() => setShow(false)}>X</button>
                </div>
                {loading ? (
                    <p>Loading account information...</p>
                ) : account ? (
                        <div id="account-info">
                            <div id="account-details">
                                <div className="left">
                                    {account.profilePicture && (
                                        <img src={account.profilePicture} alt="Profile" />
                                    )}
                                </div>
                                <div className="right">
                                    <p><strong>Display Name:</strong> {account.display_name}</p>
                                    <p><strong>Email:</strong> {account.email}</p>
                                    <button onClick={() => HandleLogOut()} className="logout-button">Logout</button>
                                </div>
                        </div>
                    </div>
                ) : (
                    <p>Loading account information...</p>
                )}
                <div id="seperator" />
            </div>
        </div>
    );


}

export default SettingsComponent;