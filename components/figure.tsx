import Image from "next/image";

/** An image from public/, with an optional caption. */
export function Figure({
  src,
  alt,
  caption,
  width,
  height,
}: {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}) {
  return (
    <figure>
      <Image src={src} alt={alt} width={width} height={height} />
      {caption && (
        <figcaption className="mt-5 text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
