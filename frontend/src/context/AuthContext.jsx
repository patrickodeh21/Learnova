import { createContext, useContext, useReducer, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

const initialState = {
  user: null,
  loading: true,
  error: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, loading: false, error: null }
    case 'LOGOUT':
      return { ...state, user: null, loading: false }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    case 'SET_LOADING':
      return { ...state, loading: true }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Check if user is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      api
        .get('/auth/me/')
        .then(({ data }) => {
          dispatch({ type: 'SET_USER', payload: data })
        })
        .catch((err) => {
          console.error('Failed to fetch user:', err)
          localStorage.clear()
          dispatch({ type: 'LOGOUT' })
        })
    } else {
      dispatch({ type: 'LOGOUT' })
    }
  }, [])

  const login = async (username, password) => {
    dispatch({ type: 'SET_LOADING' })
    try {
      const { data } = await api.post('/auth/login/', { username, password })
      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)

      const meResponse = await api.get('/auth/me/')
      dispatch({ type: 'SET_USER', payload: meResponse.data })
      return meResponse.data
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.detail || 'Login failed' })
      throw error
    }
  }

  const register = async (userData) => {
    dispatch({ type: 'SET_LOADING' })
    try {
      const { data } = await api.post('/auth/register/', userData)
      // Auto-login after registration
      return await login(userData.username, userData.password)
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.detail || 'Registration failed' })
      throw error
    }
  }

  const logout = () => {
    localStorage.clear()
    dispatch({ type: 'LOGOUT' })
  }

  const value = {
    ...state,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
