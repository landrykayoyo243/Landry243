import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/communaute",
        destination: "/a-propos",
        permanent: true,
      },
      {
        source: "/inscription",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/connexion",
        destination: "/acces-refuse",
        permanent: true,
      },
      {
        source: "/connexion-requise",
        destination: "/acces-refuse",
        permanent: true,
      },
      {
        source: "/confidentialite",
        destination: "/",
        permanent: true,
      },
      {
        source: "/mentions-legales",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
