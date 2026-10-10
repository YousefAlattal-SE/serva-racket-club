import { useEffect, useState } from 'react'
import api from './api'
import { AuthContext } from './auth'

// This file exports only a component, which keeps fast refresh (and ESLint) happy
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!localStorage.getItem('token'))

  // On page load, check the stored token is still valid
  useEffect(() => {
    if (!localStorage.getItem('token')) return
    api.get('/auth/me')
        .then((res) => setUser(res.data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false))
  }, [])

  async function authenticate(path, body) {
    const { data } = await api.post(path, body)
    localStorage.setItem('token', data.token)
    setUser(data.user)
    return data.user
  }

  const login = (email, password) => authenticate('/auth/login', { email, password })
  const register = (form) => authenticate('/auth/register', form)
  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
      <AuthContext.Provider value={{ user, loading, login, register, logout }}>
        {children}
      </AuthContext.Provider>
  )
}