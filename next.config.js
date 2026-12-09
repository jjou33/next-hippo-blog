/* eslint-disable @typescript-eslint/no-var-requires */
const withBundleAnalyzer = require('@next/bundle-analyzer')

const withPlugins = require('next-compose-plugins')
const CompressionPlugin = require('compression-webpack-plugin')

const bundleAnalyzer = withBundleAnalyzer({
  compress: true,
  enabled: process.env.ANALYZE === 'true',
  openAnalyzer: process.env.ANALYZE === 'true',
})

const nextConfig = {
  reactStrictMode: false,
  async headers() {
    return [
      {
        // 글을 새 블로그(hippo-devlog)로 옮겨 이 사이트는 검색 결과에 노출하지 않는다
        // robots.txt 로 크롤링을 막으면 noindex 를 읽지 못해 기존 노출이 지워지지 않으므로 크롤링은 허용한다
        source: '/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
        ],
      },
      {
        source: '/static/media/(.woff2)',
        // 폰트와 관련된 파일의 경우 1년간 Edge 에서 캐싱하며, 조건부 확인 없이 무조건 로컬캐시사용
        // 배포 시 Vercel 에서 자동으로 캐시무효화 및 최신화 진행
        headers: [
          {
            key: 'Cache-Control',
            value: 's-maxage=31536000, immutable',
          },
        ],
      },
      {
        source: '/manifest.json',
        headers: [
          {
            key: 'Cache-Control',
            value: 'max-age=0, s-maxage=86400',
          },
        ],
      },
      {
        source: '/favicon.ico',
        headers: [
          {
            key: 'Cache-Control',
            value: 'max-age=0, s-maxage=86400',
          },
        ],
      },
      {
        source: '/static/images/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'max-age=0, s-maxage=86400',
          },
        ],
      },
    ]
  },
  swcMinify: true,
  images: {
    // Vercel Image Optimization 을 쓰지 않고 원본 이미지를 그대로 내려준다
    // 캐시 만료 후 크롤러가 올 때마다 변환이 새로 집계되어 무료 한도(월 5,000건)를 거의 소진했기 때문
    unoptimized: true,
  },
  compiler: {
    styledComponents: true,
    removeConsole: process.env.NODE_ENV === 'production',
  },
  webpack: config => {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: ['@svgr/webpack'],
    })
    config.plugins.push(new CompressionPlugin())
    return config
  },
}
module.exports = withPlugins([bundleAnalyzer], nextConfig)
