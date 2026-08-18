// Pagefind 的 JS API 由构建脚本（postbuild）生成到 out/pagefind/pagefind.js，
// 源码中并不存在该文件。加载器在 lib/pagefind.ts 中通过动态 import + webpackIgnore 在运行时引用。
