import { useEffect, useState } from 'react'
import { AuthContext } from './authContext.js'
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService.js'
import { authStorage } from '../../../lib/authStorage.js'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const loadCurrentUser = async () => {
      const token = authStorage.getToken()

      if (!token) {
        setLoading(false)
        return
      }

      try {
        const response = await getCurrentUser()
        if (active) setUser(response.data.user)
      } catch {
        if (!active) return
        authStorage.removeToken()
        setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    const expireSession = () => setUser(null)
    window.addEventListener('auth-session-expired', expireSession)
    loadCurrentUser()
    return () => {
      window.removeEventListener('auth-session-expired', expireSession)
      active = false
    }
  }, [])

  const register = async (userData) => {
    const response = await registerUser(userData)
    const { user: registeredUser, token } = response.data

    authStorage.setToken(token)
    setUser(registeredUser)

    return registeredUser
  }

  const login = async (credentials) => {
    const response = await loginUser(credentials)
    const { user: loggedInUser, token } = response.data

    authStorage.setToken(token)
    setUser(loggedInUser)

    return loggedInUser
  }

  const logout = async () => {
    try {
      await logoutUser()
    } finally {
      authStorage.removeToken()
      setUser(null)
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
    updateUser: (profile) =>
      setUser((current) => (current?.id === profile.id ? profile : current)),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
