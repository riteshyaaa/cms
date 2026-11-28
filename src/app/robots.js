import { siteUrl } from "@/lib/site";

export default function robots() {
  const baseUrl = siteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/draft", "/dashboard", "/posts", "/users", "/categories", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
