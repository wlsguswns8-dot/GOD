import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

export default function robots(): MetadataRoute.Robots {
  return {
    // 관리자·비밀번호 재설정 화면은 검색에 나올 이유가 없다.
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/reset"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
