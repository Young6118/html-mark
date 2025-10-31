/**
 * 日志工具函数
 * 开发环境输出日志，生产环境不输出
 */

const isDevelopment = import.meta.env.DEV

/**
 * 调试日志（仅开发环境）
 */
export function debugLog(...args: unknown[]): void {
  if (isDevelopment) {
    // eslint-disable-next-line no-console
    console.log(...args)
  }
}

/**
 * 调试警告（仅开发环境）
 */
export function debugWarn(...args: unknown[]): void {
  if (isDevelopment) {
    // eslint-disable-next-line no-console
    console.warn(...args)
  }
}

/**
 * 错误日志（始终输出）
 */
export function errorLog(...args: unknown[]): void {
  // eslint-disable-next-line no-console
  console.error(...args)
}

