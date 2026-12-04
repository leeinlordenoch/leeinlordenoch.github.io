import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-page px-5 py-24 sm:px-8">
      <p className="ui text-ui text-ink-3">Page not found</p>
      <h1 className="mt-3 text-[2.5rem] leading-tight text-ink">This page does not exist.</h1>
      <p className="mt-4 max-w-measure text-ink-2">
        The address may have changed. The projects are listed on the{" "}
        <Link href="/#projects" className="link">
          homepage
        </Link>
        .
      </p>
    </div>
  );
}
