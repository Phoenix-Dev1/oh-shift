import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Profile photos from Google and GitHub sign-in.
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default nextConfig;
