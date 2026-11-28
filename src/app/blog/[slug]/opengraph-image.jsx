import { getPublishedPost } from "@/lib/posts";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "GeekCMS blog post";

export default async function OpengraphImage({ params }) {
  const { slug } = await params;

  let post = null;
  try {
    post = await getPublishedPost(slug);
  } catch {
    // DB unreachable — render the site-brand fallback card instead of failing
  }

  const title = post?.title ?? "GeekCMS";
  const excerpt = post?.excerpt?.slice(0, 140) ?? "";
  const cat = post?.catSlug ? `#${post.catSlug}` : "GeekCMS";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "linear-gradient(135deg, #09090b 0%, #18181b 100%)",
        padding: "60px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ color: "#a1a1aa", fontSize: 28, letterSpacing: 2 }}>GEEKCMS</div>
        <div
          style={{
            color: "#d4d4d8",
            fontSize: 22,
            background: "#27272a",
            padding: "8px 20px",
            borderRadius: 999,
          }}
        >
          {cat}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            color: "#fafafa",
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: -1,
          }}
        >
          {title}
        </div>
        {excerpt ? (
          <div style={{ color: "#a1a1aa", fontSize: 28, lineHeight: 1.4 }}>{excerpt}</div>
        ) : null}
      </div>
    </div>,
    { ...size },
  );
}
