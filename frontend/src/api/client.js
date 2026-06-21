import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5 * 60 * 1000, // video analysis can take a while
})

function unwrapError(error) {
  const message =
    error?.response?.data?.error ||
    error?.message ||
    'Something went wrong talking to the server.'
  const wrapped = new Error(message)
  wrapped.status = error?.response?.status
  return wrapped
}

export async function analyzeVideo(file, onUploadProgress) {
  const formData = new FormData()
  formData.append('video', file)
  try {
    const { data } = await api.post('/api/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (!onUploadProgress || !evt.total) return
        onUploadProgress(Math.round((evt.loaded / evt.total) * 100))
      },
    })
    return data // { id, result }
  } catch (error) {
    throw unwrapError(error)
  }
}

export async function regenerateHooks(id) {
  try {
    const { data } = await api.post('/api/regenerate/hooks', { id })
    return data.hooks
  } catch (error) {
    throw unwrapError(error)
  }
}

export async function regenerateCaptions(id) {
  try {
    const { data } = await api.post('/api/regenerate/captions', { id })
    return data.captions
  } catch (error) {
    throw unwrapError(error)
  }
}

export async function fetchHistory() {
  try {
    const { data } = await api.get('/api/history')
    return data.history
  } catch (error) {
    throw unwrapError(error)
  }
}

export async function fetchHistoryEntry(id) {
  try {
    const { data } = await api.get(`/api/history/${id}`)
    return data
  } catch (error) {
    throw unwrapError(error)
  }
}

export async function deleteHistoryEntry(id) {
  try {
    const { data } = await api.delete(`/api/history/${id}`)
    return data
  } catch (error) {
    throw unwrapError(error)
  }
}

export function videoStreamUrl(id) {
  return `${API_BASE_URL}/api/video/${id}`
}

export async function checkHealth() {
  try {
    const { data } = await api.get('/api/health')
    return data
  } catch (error) {
    throw unwrapError(error)
  }
}
