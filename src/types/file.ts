/**
 * 文件相关类型定义
 */

/**
 * 支持的文件类型
 */
export type SupportedFileType = 'html' | 'htm' | 'xml'

/**
 * 上传的文件信息
 */
export interface UploadedFile {
  name: string
  type: string
  content: string
  fileType: SupportedFileType
  size: number
}

/**
 * 文件读取结果
 */
export interface FileReadResult {
  name: string
  type: string
  content: string
  fileType: SupportedFileType
  size: number
}
