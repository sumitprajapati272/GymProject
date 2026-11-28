import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

export async function fetcher(path) {
  const response = await api.get(path)
  return response.data
}

export function apiError(error, fallback = 'The request could not be completed.') {
  return error?.response?.data?.error || error?.response?.data?.message || error?.message || fallback
}
