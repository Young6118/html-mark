/**
 * 项目类型定义
 */

// 示例：用户信息类型
export interface UserInfo {
  id: string
  name: string
  email: string
}

// 导出文件相关类型
export type { UploadedFile, SupportedFileType, FileReadResult } from './file'

// 导出评论相关类型
export type { Comment, CommentCreateData } from './comment'
