import { useEffect, useState } from 'react'
import { AuthContext } from './authContext.js'
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService.js'
import { authStorage } from '../lib/authStorage.js'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadCurrentUser = async () => {
      const token = authStorage.getToken()

      if (!token) {
        setLoading(false)
        return
      }

      try {
        const response = await getCurrentUser()
        setUser(response.data.user)
      } catch {
        authStorage.removeToken()
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    loadCurrentUser()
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
    updateUser: setUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
