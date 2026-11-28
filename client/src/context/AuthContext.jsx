import { createContext, useCallback, useContext, useMemo } from 'react'
import useSWR from 'swr'
import { api, fetcher } from '../lib/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { data, error, isLoading, mutate } = useSWR('/auth/me', async (path) => {
    try {
      const result = await fetcher(path)
      return result.user
    } catch (requestError) {
      if (requestError?.response?.status === 401) return null
      throw requestError
    }
  }, { shouldRetryOnError: false, revalidateOnFocus: false })

  const login = useCallback(async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    await mutate(response.data.user, false)
    return response.data.user
  }, [mutate])

  const register = useCallback(async (details) => {
    const response = await api.post('/auth/register', details)
    await mutate(response.data.user, false)
    return response.data.user
  }, [mutate])

  const logout = useCallback(async () => {
    await api.post('/auth/logout')
    await mutate(null, false)
  }, [mutate])

  const value = useMemo(() => ({ user: data || null, isLoading: isLoading && !error, login, register, logout, refreshUser: mutate }), [data, error, isLoading, login, logout, mutate, register])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}
