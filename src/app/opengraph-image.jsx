import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "GeekCMS — Manage your content with ease";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #09090b 0%, #18181b 100%)",
        color: "#fafafa",
        fontFamily: "sans-serif",
        gap: 32,
      }}
    >
      <div style={{ fontSize: 36, letterSpacing: 6, color: "#a1a1aa" }}>GEEKCMS</div>
      <div
        style={{
          fontSize: 76,
          fontWeight: 800,
          letterSpacing: -2,
          textAlign: "center",
          lineHeight: 1.1,
          maxWidth: 1000,
        }}
      >
        Manage your content with ease
      </div>
      <div style={{ color: "#a1a1aa", fontSize: 30 }}>
        Streamline your content workflow, publish with confidence.
      </div>
    </div>,
    { ...size },
  );
}
