/** @type {import('next').NextConfig} */

// GitHub Pages serves a project site from /<repo>, so the app needs a basePath
// when it is built by the Actions workflow. Locally (npm run dev) it stays at /.
const repo = process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "";
const isPages = process.env.GITHUB_ACTIONS === "true" && repo !== "";

const nextConfig = {
  output: "export",
  basePath: isPages ? `/${repo}` : "",
  assetPrefix: isPages ? `/${repo}/` : "",
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
