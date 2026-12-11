import { useEffect, useState } from "react";

const REPO = "LightHoouse/LightHouse-App";
/** Always valid: GitHub redirects this to the newest published release. */
export const RELEASES_URL = `https://github.com/${REPO}/releases/latest`;
const CACHE_KEY = "lighthouse-latest-release";

export type LatestRelease = { version: string | null; url: string };

const fallback: LatestRelease = { version: null, url: RELEASES_URL };
let pending: Promise<LatestRelease> | undefined;

async function fetchLatest(): Promise<LatestRelease> {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) return JSON.parse(cached) as LatestRelease;
  } catch {}
  const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) return fallback;
  const release = (await response.json()) as {
    tag_name?: string;
    assets?: { name: string; browser_download_url: string }[];
  };
  const installer = release.assets?.find((asset) => /^Lighthouse[ .-]Setup.*\.exe$/i.test(asset.name));
  const result: LatestRelease = {
    version: release.tag_name?.replace(/^v/, "") ?? null,
    url: installer?.browser_download_url ?? RELEASES_URL,
  };
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(result));
  } catch {}
  return result;
}

/** Resolves the latest release once per page load; never rejects. */
export function getLatestRelease(): Promise<LatestRelease> {
  pending ??= fetchLatest().catch(() => fallback);
  return pending;
}

/** Latest Windows installer from GitHub Releases, falling back to the releases page. */
export function useLatestRelease(): LatestRelease {
  const [release, setRelease] = useState(fallback);
  useEffect(() => {
    let active = true;
    getLatestRelease().then((value) => active && setRelease(value));
    return () => {
      active = false;
    };
  }, []);
  return release;
}
