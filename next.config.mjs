/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 静态导出：为 Pagefind 提供可索引的静态 HTML（out/ 目录）
  output: 'export',
  // 与 Pagefind 生成的 URL（末尾带斜杠）保持一致
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
