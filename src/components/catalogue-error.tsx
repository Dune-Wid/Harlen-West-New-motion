'use client';

import Link from 'next/link';

export function CatalogueError({ reset }: { reset: () => void }) {
  return (
    <main className="not-found" id="storefront-main">
      <h1 className="display-heading">The catalogue is temporarily unavailable.</h1>
      <p>Please try loading the page again.</p>
      <button className="button button--dark" type="button" onClick={reset}>Try again</button>
      <Link href="/">Back to home</Link>
    </main>
  );
}
