import type { MetadataRoute } from "next";
import { APP_URL } from "@/constants/api";

// GET /robots.txt → what Google can visit. This is NOT security: the private pages are protected in proxy.ts
export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/api/", "/admin", "/teacher/", "/student/", "/account/", "/learn/"],
        },
        sitemap: `${APP_URL}/sitemap.xml`,
    };
}
