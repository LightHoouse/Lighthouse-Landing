import { useEffect, useState } from "react";
import { Logo } from "./components/Logo";
import { getLatestRelease, RELEASES_URL, type LatestRelease } from "./lib/latestRelease";

/** /download: starts the latest Windows installer download straight from GitHub Releases. */
export function DownloadPage() {
  const [release, setRelease] = useState<LatestRelease | null>(null);

  useEffect(() => {
    document.title = "Download Lighthouse for Windows";
    let active = true;
    getLatestRelease().then((latest) => {
      if (!active) return;
      setRelease(latest);
      window.location.replace(latest.url);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-b from-white via-[#eef5ff] to-white px-6 text-center">
      <Logo />
      <h1 className="text-[28px] font-bold leading-[1.2] text-ink sm:text-[36px]">
        {release ? "Your download is starting" : "Finding the latest version"}
      </h1>
      <p className="max-w-[520px] text-[17px] font-medium leading-[1.5] text-ink-2">
        {release?.version
          ? `Lighthouse ${release.version} for Windows is downloading from GitHub.`
          : "Lighthouse for Windows downloads from the official GitHub release."}{" "}
        If nothing happens, use the button below.
      </p>
      <a
        href={release?.url ?? RELEASES_URL}
        className="rounded-full bg-gradient-to-b from-[#3380ff] to-[#8cc4ff] px-7 py-4 text-[17px] font-bold text-white shadow-[0_10px_24px_0_#3380ff59]"
      >
        Download Lighthouse
      </a>
      <a href="/" className="text-[15px] font-semibold text-blue-text underline-offset-4 hover:underline">
        Back to the home page
      </a>
    </main>
  );
}
