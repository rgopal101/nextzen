import { useEffect } from "react";
import { useSiteSettings } from "@/hooks/use-site-settings";

const DynamicFavicon = () => {
  const { data: settings } = useSiteSettings();
  const favicon = settings?.branding?.favicon;

  useEffect(() => {
    if (!favicon) return;
    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = favicon;
  }, [favicon]);

  return null;
};

export default DynamicFavicon;
