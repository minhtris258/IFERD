import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function applyFavicon(url) {
  if (!url) return;
  let link = document.querySelector("link[rel='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = url;
  link.removeAttribute('type');
}

export function useSiteSetting() {
  const [setting, setSetting] = useState(null);

  useEffect(() => {
    let active = true;

    fetch(`${API_BASE}/public/site-setting`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        const data = json.data;
        setSetting(data);

        if (data.siteFullName || data.siteName) {
          document.title = data.siteName
            ? `${data.siteName} – ${data.siteFullName || ''}`.trim()
            : data.siteFullName;
        }
        if (data.favicon?.url) {
          applyFavicon(data.favicon.url);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return setting;
}