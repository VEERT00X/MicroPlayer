const getDominantColor = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();

        img.crossOrigin = "anonymous";

        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                if (!ctx) return reject("No canvas");

                const size = 100;
                canvas.width = size;
                canvas.height = size;

                ctx.drawImage(img, 0, 0, size, size);

                const { data } = ctx.getImageData(0, 0, size, size);

                const map = new Map<string, number>();

                for (let i = 0; i < data.length; i += 4) {
                    const r = Math.round(data[i] / 32) * 32;
                    const g = Math.round(data[i + 1] / 32) * 32;
                    const b = Math.round(data[i + 2] / 32) * 32;

                    const key = `${r},${g},${b}`;
                    map.set(key, (map.get(key) || 0) + 1);
                }

                let dominant = "";
                let max = 0;

                for (const [color, count] of map) {
                    if (count > max) {
                        max = count;
                        dominant = color;
                    }
                }

                const [r, g, b] = dominant.split(",").map(Number);

                resolve(
                    "#" +
                    [r, g, b]
                        .map(v => v.toString(16).padStart(2, "0"))
                        .join("")
                );
            } catch (err) {
                reject(err);
            }
        };

        img.onerror = reject;
        img.src = url;
    });
};

export default getDominantColor;