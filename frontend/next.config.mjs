const backend = process.env.BACKEND_URL || "http://localhost:8080";

/** The browser only talks to Next.js, which forwards /api to Spring Boot, so no CORS setup is needed. */
export default {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
  },
};
