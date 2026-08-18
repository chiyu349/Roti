import { stripMarkdown } from './utils';

/**
 * 预估阅读时长：中文约 300 字/分钟，英文约 200 词/分钟，取整，最少 1 分钟。
 */
export function estimateReadingTime(content: string): number {
  const text = stripMarkdown(content);
  const cjkChars = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g) || []).length;
  const latinWords = (text.match(/[A-Za-z0-9]+/g) || []).length;
  const minutes = Math.ceil(cjkChars / 300 + latinWords / 200);
  return Math.max(1, minutes);
}
