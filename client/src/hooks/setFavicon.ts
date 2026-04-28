import { useEffect } from "react";

interface Link extends HTMLLinkElement {
  href: string;
  rel: string;
}

const useFavicon = (url: string) => {
  useEffect(() => {
    let link = document.querySelector("link[rel~='icon']") as Link | null;

    if (!link) {
      link = document.createElement("link") as Link;
      link.rel = "icon";
      document.head.appendChild(link);
    }

    link.href = url;
  }, [url]);
};

export default useFavicon;