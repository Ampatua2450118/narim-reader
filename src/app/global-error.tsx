"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: "#0B0D12", color: "#F8FAFC", fontFamily: "sans-serif", display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <h1>Something went wrong</h1>
          <button onClick={reset} style={{ padding: "8px 16px", borderRadius: 8 }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
