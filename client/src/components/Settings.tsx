import React, { useContext, useEffect, useState } from "react";
import { IconX } from '@tabler/icons-react';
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
    const settings = useContext(Settings);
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
                    <button className="close-button" onClick={() => setShow(false)}>
                        <IconX />
                    </button>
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
                <div id="settings-options">
                    {Object.entries(settings ?? {}).map(([key, setting]) => (
                        <div key={key} className="setting-option">
                            <label htmlFor={key}>{setting.label || key}</label>
                            {setting.type === "boolean" ? (
                                <input
                                    id={key}
                                    type="checkbox"
                                    checked={setting.value as boolean}
                                    onChange={(e) => setting.setValue(e.target.checked)}
                                />
                            ) : setting.type === "string" ? (   
                                    <input
                                        id={key}
                                        type="text"
                                        value={setting.value as unknown as string}
                                        onChange={(e) => setting.setValue(
                                            {value: e.target.value} as unknown as typeof setting.value
                                        )}
                                    />
                                ) : setting.type === "number" ? (
                                        <input
                                            id={key}
                                            type="number"
                                            value={setting.value as unknown as number}
                                            onChange={(e) => setting.setValue(
                                                { value: Number(e.target.value) } as unknown as typeof setting.value
                                            )}
                                        />
                            ) : null}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );


}

export default SettingsComponent;