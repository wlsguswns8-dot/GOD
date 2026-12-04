import type { NextConfig } from "next";

/**
 * 모든 페이지에 붙이는 보안 헤더.
 * - 다른 사이트가 이 사이트를 iframe 에 몰래 넣어 클릭을 유도하지 못하게 한다(클릭재킹).
 *   광고처럼 이 사이트 안에 넣는 iframe 은 영향이 없다.
 * - 브라우저가 파일 형식을 멋대로 추측하지 않게 한다.
 * - 다른 사이트로 넘어갈 때 주소 전체(검색어 등)를 넘기지 않는다.
 * - 위치 권한은 '내 근처' 룰렛 때문에 이 사이트에서만 쓰고, 카메라·마이크는 쓰지 않는다.
 */
const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
