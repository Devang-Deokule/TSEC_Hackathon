"use client"

import { createContext, useContext, useState, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in on app start
    checkAuthState()
  }, [])

  const checkAuthState = async () => {
    try {
      const userData = await AsyncStorage.getItem("user")
      if (userData) {
        setUser(JSON.parse(userData))
      }
    } catch (error) {
      console.error("Error checking auth state:", error)
    } finally {
      setLoading(false)
    }
  }

  const login = async (userData) => {
    try {
      await AsyncStorage.setItem("user", JSON.stringify(userData))
      setUser(userData)
      return { success: true }
    } catch (error) {
      console.error("Error logging in:", error)
      return { success: false, error: error.message }
    }
  }

  const register = async (userData) => {
    try {
      // Generate unique donor ID
      const donorId = `DONOR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const userWithId = { ...userData, donorId, points: 0, lastDonation: null }

      await AsyncStorage.setItem("user", JSON.stringify(userWithId))
      setUser(userWithId)
      return { success: true, user: userWithId }
    } catch (error) {
      console.error("Error registering:", error)
      return { success: false, error: error.message }
    }
  }

  const logout = async () => {
    try {
      await AsyncStorage.removeItem("user")
      setUser(null)
    } catch (error) {
      console.error("Error logging out:", error)
    }
  }

  const updateUser = async (updatedData) => {
    try {
      const updatedUser = { ...user, ...updatedData }
      await AsyncStorage.setItem("user", JSON.stringify(updatedUser))
      setUser(updatedUser)
      return { success: true }
    } catch (error) {
      console.error("Error updating user:", error)
      return { success: false, error: error.message }
    }
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
