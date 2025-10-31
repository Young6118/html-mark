/**
 * 拖拽排序功能 Composables
 */

import { ref } from 'vue'
import type { Comment, CommentOrderUpdate } from '@/types/comment'

/**
 * 使用拖拽排序功能
 * @param comments 评论列表（只读，用于查找）
 * @param onOrderUpdate 排序更新回调
 * @returns 拖拽相关的状态和方法
 */
export function useDragAndDrop(
  comments: () => Comment[],
  onOrderUpdate: (data: CommentOrderUpdate) => void
) {
  const draggedItem = ref<string | null>(null)
  const dragOverItem = ref<string | null>(null)

  /**
   * 处理拖拽开始
   */
  function handleDragStart(commentId: string, event: DragEvent): void {
    draggedItem.value = commentId
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', '')
    }
  }

  /**
   * 处理拖拽悬停
   */
  function handleDragOver(commentId: string, event: DragEvent): void {
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move'
    }
    dragOverItem.value = commentId
  }

  /**
   * 处理拖拽放下
   */
  function handleDrop(targetId: string, event: DragEvent): void {
    event.preventDefault()
    if (!draggedItem.value || draggedItem.value === targetId) {
      draggedItem.value = null
      dragOverItem.value = null
      return
    }

    // 获取当前评论列表
    const currentComments = comments()
    // 创建新的评论数组（深拷贝）
    const newComments = [...currentComments]
    const draggedIndex = newComments.findIndex((c) => c.id === draggedItem.value)
    const targetIndex = newComments.findIndex((c) => c.id === targetId)

    if (draggedIndex === -1 || targetIndex === -1) {
      draggedItem.value = null
      dragOverItem.value = null
      return
    }

    // 移除被拖拽的元素
    const draggedComment = newComments.splice(draggedIndex, 1)[0]
    if (!draggedComment) {
      draggedItem.value = null
      dragOverItem.value = null
      return
    }
    // 插入到目标位置
    newComments.splice(targetIndex, 0, draggedComment)

    // 更新 order 字段
    newComments.forEach((comment, index) => {
      comment.order = index + 1
    })

    // 调用回调通知父组件
    onOrderUpdate({
      comments: newComments,
    })

    draggedItem.value = null
    dragOverItem.value = null
  }

  /**
   * 处理拖拽结束
   */
  function handleDragEnd(): void {
    draggedItem.value = null
    dragOverItem.value = null
  }

  return {
    draggedItem,
    dragOverItem,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  }
}

