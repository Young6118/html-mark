/**
 * 评论相关工具函数
 */

import type { Comment, CommentCategory } from '@/types/comment'

/**
 * 类别标签映射
 */
const CATEGORY_LABEL_MAP: Record<CommentCategory, string> = {
  title: '标题',
  body: '正文',
  'non-body': '非正文',
}

/**
 * 获取类别标签
 * @param category 类别
 * @returns 类别标签
 */
export function getCategoryLabel(category: CommentCategory): string {
  return CATEGORY_LABEL_MAP[category] || category
}

/**
 * 按序号排序评论列表
 * @param comments 评论列表
 * @returns 排序后的评论列表
 */
export function sortCommentsByOrder(comments: Comment[]): Comment[] {
  return [...comments].sort((a, b) => a.order - b.order)
}

/**
 * 格式化时间戳为相对时间
 * @param timestamp ISO 时间字符串
 * @returns 相对时间字符串
 */
export function formatTime(timestamp: string): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)

  if (minutes < 1) {
    return '刚刚'
  }
  if (minutes < 60) {
    return `${minutes} 分钟前`
  }
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours} 小时前`
  }
  const days = Math.floor(hours / 24)
  return `${days} 天前`
}

/**
 * 生成评论列表的 JSON 字符串
 * @param comments 评论列表
 * @returns JSON 字符串
 */
export function generateCommentsJSON(comments: Comment[]): string {
  return JSON.stringify(
    comments.map((comment) => ({
      order: comment.order,
      category: comment.category,
      xpath: comment.xpath,
      range: comment.range,
      user: comment.user,
      content: comment.content,
      domSource: comment.domSource,
    })),
    null,
    2
  )
}

