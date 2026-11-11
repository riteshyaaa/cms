"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="w-full min-h-[50vh] flex flex-col items-center justify-center gap-4 text-center p-8">
      <h2 className="text-2xl font-bold text-gray-200">Something went wrong</h2>
      <p className="text-gray-400 max-w-md">An unexpected error occurred. Please try again.</p>
      <button
        onClick={() => reset()}
        className="bg-gray-800 hover:bg-gray-700 transition-colors px-4 py-2 rounded font-semibold"
      >
        Try again
      </button>
    </div>
  );
}
