<template>
  <div :class="['file-uploader', { compact }]">
    <input
      ref="fileInputRef"
      type="file"
      accept=".html,.htm,.xml"
      class="file-input"
      @change="handleFileChange"
    />
    <button type="button" class="upload-button" @click="triggerFileSelect">
      {{ buttonText }}
    </button>
    <div v-if="!compact">
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
      <div v-if="hasFile && !errorMessage" class="file-info">
        <p>文件名: {{ fileName }}</p>
        <p>文件大小: {{ fileSize }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { readFileAsText, isSupportedFileType } from '@/utils/file'
import type { FileReadResult } from '@/types/file'

/**
 * 组件 Props 定义
 */
interface Props {
  /**
   * 紧凑模式：只显示按钮，不显示错误信息和文件信息
   */
  compact?: boolean
  /**
   * 外部控制按钮文本（可选），用于外部传入文件状态
   */
  buttonText?: string
  /**
   * 外部是否已有文件（可选），用于控制按钮文本
   */
  hasFile?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  compact: false,
  buttonText: undefined,
  hasFile: undefined,
})

/**
 * 组件事件定义
 */
interface Emits {
  (e: 'file-uploaded', file: FileReadResult): void
  (e: 'file-error', error: string): void
}

const emits = defineEmits<Emits>()

// 文件输入元素引用
const fileInputRef = ref<HTMLInputElement | null>(null)
const errorMessage = ref<string>('')
const fileName = ref<string>('')
const fileSize = ref<string>('')

/**
 * 是否已有文件（优先使用外部传入的 props.hasFile）
 */
const internalHasFile = computed(() => !!fileName.value)
const hasFile = computed(() => props.hasFile ?? internalHasFile.value)

/**
 * 按钮文本（优先使用外部传入的 props.buttonText）
 */
const buttonText = computed(() => {
  if (props.buttonText !== undefined) {
    return props.buttonText
  }
  return hasFile.value ? '重新选择文件' : '选择文件'
})

/**
 * 触发文件选择
 */
function triggerFileSelect(): void {
  fileInputRef.value?.click()
}

/**
 * 格式化文件大小
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) {
    return '0 B'
  }
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

/**
 * 处理文件选择变化
 */
async function handleFileChange(event: Event): Promise<void> {
  errorMessage.value = ''
  fileName.value = ''
  fileSize.value = ''

  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) {
    return
  }

  // 检查文件类型
  if (!isSupportedFileType(file.name)) {
    errorMessage.value = '不支持的文件类型，仅支持 .html、.htm、.xml 文件'
    emits('file-error', errorMessage.value)
    return
  }

  try {
    const result = await readFileAsText(file)
    fileName.value = result.name
    fileSize.value = formatFileSize(result.size)
    emits('file-uploaded', result)
  } catch (error) {
    const message = error instanceof Error ? error.message : '文件读取失败'
    errorMessage.value = message
    emits('file-error', message)
  }

  // 重置 input，允许重新选择同一文件
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}
</script>

<style scoped>
.file-uploader {
  padding: 1.5rem;
  border: 2px dashed #ccc;
  border-radius: 8px;
  text-align: center;
  background-color: #fafafa;
}

.file-uploader.compact {
  padding: 0;
  border: none;
  background-color: transparent;
  text-align: inherit;
}

.file-input {
  display: none;
}

.upload-button {
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  color: #fff;
  background-color: #007bff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.upload-button:hover {
  background-color: #0056b3;
}

.upload-button:active {
  background-color: #004085;
}

.error-message {
  margin-top: 1rem;
  padding: 0.75rem;
  color: #dc3545;
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 4px;
}

.file-info {
  margin-top: 1rem;
  padding: 0.75rem;
  text-align: left;
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
}

.file-info p {
  margin: 0.25rem 0;
  color: #155724;
}
</style>
