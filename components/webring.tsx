const WEBRING_URL = "https://mac-csse-webring.vercel.app/";
const MY_SITE = "eddiezhuang.com";

export function Webring() {
  return (
    <footer className="mt-16 md:mt-20 flex items-center justify-center gap-2 text-muted">
      <a
        href={`${WEBRING_URL}#${MY_SITE}?nav=prev`}
        className="hover:text-foreground transition-colors"
        title="previous site"
      >
        &larr;
      </a>
      <a
        href={WEBRING_URL}
        title="mcmaster cs & se webring"
        className="leading-none"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${WEBRING_URL}assets/Uni_mcmaster_logo.svg.png`}
          alt="mcmaster cs & se webring"
          className="h-5 w-auto block grayscale invert"
        />
      </a>
      <a
        href={`${WEBRING_URL}#${MY_SITE}?nav=next`}
        className="hover:text-foreground transition-colors"
        title="next site"
      >
        &rarr;
      </a>
    </footer>
  );
}
