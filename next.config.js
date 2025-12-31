


/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    'wagmi', 
    '@wagmi/core', 
    '@rainbow-me/rainbowkit',
    '@base-org/account'
  ],
  experimental: {
    esmExternals: 'loose',
  },
  webpack(config) {
    config.experiments = {
      ...config.experiments,
      topLevelAwait: true,
      asyncWebAssembly: true,
    };
    
    // Handle modern ES modules
    config.resolve.extensionAlias = {
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    };
    
    return config;
  },
};

module.exports = nextConfig;