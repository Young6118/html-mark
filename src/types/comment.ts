/**
 * 评论相关类型定义
 */

/**
 * 评论类别类型
 */
export type CommentCategory = 'title' | 'body' | 'non-body'

/**
 * 评论数据结构
 */
export interface Comment {
  id: string
  order: number // 序号，用于排序
  category: CommentCategory // 类别：标题、正文、非正文
  xpath: string // 单个元素的 xpath（向后兼容）
  range?: string[] // 框选模式下的多个元素 xpath 数组
  user: string
  content: string
  domSource?: string // DOM 节点源码（单个元素）
  createdAt: string
}

/**
 * 评论创建数据（不包含id和createdAt）
 */
export interface CommentCreateData {
  xpath: string // 单个元素的 xpath（向后兼容）
  range?: string[] // 框选模式下的多个元素 xpath 数组
  user: string
  content: string
  category: CommentCategory // 类别：标题、正文、非正文
  domSource?: string // DOM 节点源码（单个元素）
}

/**
 * 评论排序更新数据
 */
export interface CommentOrderUpdate {
  comments: Comment[] // 更新后的评论列表（已重新排序）
}
