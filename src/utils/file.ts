/**
 * 文件处理工具函数
 */

import type { FileReadResult, SupportedFileType } from '@/types/file'

/**
 * 检查文件类型是否支持
 */
export function isSupportedFileType(fileName: string): boolean {
  const extension = fileName.split('.').pop()?.toLowerCase()
  return extension === 'html' || extension === 'htm' || extension === 'xml'
}

/**
 * 获取文件类型
 */
export function getFileType(fileName: string): SupportedFileType | null {
  const extension = fileName.split('.').pop()?.toLowerCase()
  if (extension === 'html' || extension === 'htm') {
    return 'html'
  }
  if (extension === 'xml') {
    return 'xml'
  }
  return null
}

/**
 * 读取文件内容
 */
export function readFileAsText(file: File): Promise<FileReadResult> {
  return new Promise((resolve, reject) => {
    const fileType = getFileType(file.name)
    if (!fileType) {
      reject(new Error('不支持的文件类型'))
      return
    }

    const reader = new FileReader()

    reader.onload = (event) => {
      const content = event.target?.result as string
      resolve({
        name: file.name,
        type: file.type,
        content,
        fileType,
        size: file.size,
      })
    }

    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }

    reader.readAsText(file, 'UTF-8')
  })
}
