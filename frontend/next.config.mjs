const backend = process.env.API_ORIGIN || "http://127.0.0.1:8000";
const config = {
  trailingSlash: true,
  async rewrites() {
    return [{ source: "/api/v1/:path*/", destination: `${backend}/api/v1/:path*/` }, { source: "/media/:path*", destination: `${backend}/media/:path*` }];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
    ] }];
  }
};
export default config;
