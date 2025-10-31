/**
 * API 接口定义
 */

import { config } from '@/config'

/**
 * 请求配置
 */
interface RequestOptions {
  method?: string
  headers?: Record<string, string>
  body?: unknown
}

/**
 * 基础请求函数
 */
async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const url = `${config.apiBaseUrl}${endpoint}`
  const { method = 'GET', headers = {}, body } = options

  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return (await response.json()) as T
  } catch (error) {
    console.error('Request failed:', error)
    throw error
  }
}

export { request }
