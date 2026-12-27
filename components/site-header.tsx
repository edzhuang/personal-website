import Link from "next/link";

export function SiteHeader() {
  return (
    <header>
      <p className="font-semibold">
        <Link href="/">eddie zhuang</Link>
      </p>
      <p className="text-muted">cs @ mcmaster</p>
    </header>
  );
}
