import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // minimal self-contained server (.next/standalone) for the Docker image
  output: "standalone",
};

export default nextConfig;
