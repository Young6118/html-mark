/**
 * 项目配置文件
 */

export const config = {
  appTitle: import.meta.env.VITE_APP_TITLE || 'html-mark',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
} as const
