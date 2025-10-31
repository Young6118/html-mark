<template>
  <main>
    <section class="preview-section">
      <div class="preview-container">
        <div class="preview-left">
          <FilePreview
            ref="filePreviewRef"
            :file="uploadedFile"
            default-user="用户"
            @comment-created="handleCommentCreated"
            @file-uploaded="handleFileUploaded"
            @file-error="handleFileError"
          />
        </div>
        <div class="preview-right">
          <CommentPreview
            :comments="comments"
            @locate="handleLocate"
            @order-update="handleOrderUpdate"
          />
        </div>
      </div>
    </section>
    <section class="comments-section">
      <CommentList
        :comments="comments"
        @locate="handleLocate"
        @order-update="handleOrderUpdate"
      />
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { FilePreview, CommentList, CommentPreview } from '@/components'
import type { UploadedFile, FileReadResult } from '@/types/file'
import type { Comment, CommentCreateData } from '@/types/comment'

/**
 * 已上传的文件
 */
const uploadedFile = ref<UploadedFile | null>(null)

/**
 * 评论列表
 */
const comments = ref<Comment[]>([])

/**
 * FilePreview 组件的引用
 */
const filePreviewRef = ref<InstanceType<typeof FilePreview> | null>(null)

/**
 * 处理文件上传成功
 */
function handleFileUploaded(file: FileReadResult): void {
  uploadedFile.value = {
    name: file.name,
    type: file.type,
    content: file.content,
    fileType: file.fileType,
    size: file.size,
  }
  // 切换文件时清空评论
  comments.value = []
}

/**
 * 处理文件上传错误
 */
function handleFileError(error: string): void {
  console.error('文件上传错误:', error)
  // 可以在这里添加错误提示，比如使用 Toast 组件
}

/**
 * 处理评论创建
 */
function handleCommentCreated(data: CommentCreateData): void {
  const newComment: Comment = {
    id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    order: comments.value.length + 1, // 初始化序号为当前评论数量 +1
    category: data.category, // 类别：标题、正文、非正文
    xpath: data.xpath,
    range: data.range, // 框选模式下的多个元素 xpath 数组
    user: data.user,
    content: data.content,
    domSource: data.domSource,
    createdAt: new Date().toISOString(),
  }
  comments.value.push(newComment)
}

/**
 * 处理排序更新
 */
function handleOrderUpdate(updatedComments: Comment[]): void {
  // 更新评论列表（保持顺序和序号）
  comments.value = updatedComments
}

/**
 * 处理定位请求
 */
function handleLocate(xpath: string): void {
  if (filePreviewRef.value) {
    filePreviewRef.value.locateElementByXPath(xpath)
  }
}
</script>

<style scoped>
main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  color: #333;
}

.preview-section {
  margin-top: 0;
}

.preview-container {
  display: flex;
  gap: 1.5rem;
  align-items: stretch;
}

.preview-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.preview-right {
  width: 400px;
  height: min(60vh, 1080px);
  max-height: min(60vh, 1080px);
  display: flex;
  flex-direction: column;
}

.comments-section {
  margin-top: 2rem;
}
</style>
