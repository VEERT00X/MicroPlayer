import { useState, useEffect } from "react";
const STORAGE_KEY = "app_settings";

type SettingValue = boolean | string | number;

interface BaseSetting<T extends SettingValue> {
    value: T;
    label?: string;
    type?: "boolean" | "string" | "number";
}

type SettingsSchema = {
    "show-image-background": BaseSetting<boolean>;
};

type SettingsState = {
    [K in keyof SettingsSchema]: SettingsSchema[K] & {
        setValue: (value: SettingsSchema[K]["value"]) => void;
    };
};

const loadSettings = (): Partial<Record<keyof SettingsSchema, SettingValue>> => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        return JSON.parse(raw);
    } catch (err) {
        console.error("Failed to load settings:", err);
        return {};
    }
};

export const useSettings = (): SettingsState => {
    const stored = loadSettings();

    const [values, setValues] = useState(() => ({
        "show-image-background":
            (stored["show-image-background"] as boolean) ?? true,
    }));

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    }, [values]);

    const createSetter =
        <K extends keyof typeof values>(key: K) =>
            (value: typeof values[K]) => {
                setValues((prev) => ({
                    ...prev,
                    [key]: value,
                }));
            };

    return {
        "show-image-background": {
            value: values["show-image-background"],
            setValue: createSetter("show-image-background"),
            label: "Show Image Background",
            type: "boolean",
        },
    };
};