import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useInterviewStore = defineStore('interview', () => {
  // реактивные значения
  const mediaStream = ref<MediaStream | null>(null)
  const recordedChunks = ref<Blob[]>([])

  // методы
  const setStream = (stream: MediaStream) => {
    mediaStream.value = stream
  }

  const setChunks = (chunks: Blob[]) => {
    recordedChunks.value = chunks
  }

  const clear = () => {
    mediaStream.value = null
    recordedChunks.value = []
  }

  // экспортируем всё, что нужно другим компонентам
  return { mediaStream, recordedChunks, setStream, setChunks, clear }
})
