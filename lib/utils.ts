/** 通用工具函数 */

/** 去掉 Markdown 语法标记，得到纯文本（用于摘要、阅读时长统计） */
export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ') // 代码块
    .replace(/`([^`]+)`/g, '$1') // 行内代码
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // 图片
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // 链接
    .replace(/^#{1,6}\s+/gm, '') // 标题标记
    .replace(/^>\s?/gm, '') // 引用
    .replace(/[*_~]{1,3}([^*_~]+)[*_~]{1,3}/g, '$1') // 加粗/斜体/删除线
    .replace(/^\s*[-+*]\s+/gm, '') // 无序列表
    .replace(/^\s*\d+[.、]\s+/gm, '') // 有序列表
    .replace(/[|]/g, ' ') // 表格分隔
    .replace(/\s+/g, ' ')
    .trim();
}

/** 把数值钳制到 [min, max] */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * 安全地 URL 解码一次动态路由参数。
 * Next.js dev 模式会把参数原样（仍带百分号编码）传入，生产模式可能已解码，
 * 此函数对两者都安全：已解码的字符串没有 % 序列，解码是无操作；解码失败（非法序列）时原样返回。
 */
export function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
