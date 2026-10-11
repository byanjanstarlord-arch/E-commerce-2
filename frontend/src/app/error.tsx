"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="section empty-state">
      <h1>The studio needs a moment.</h1>
      <p>The collection is temporarily unavailable. Please try again in a moment.</p>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
