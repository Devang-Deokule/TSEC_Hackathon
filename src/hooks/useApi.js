"use client"

import { useState, useCallback } from "react"
import { Alert } from "react-native"
import { apiService } from "../services/api"

export const useApi = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const callApi = useCallback(async (apiFunction, ...args) => {
    setLoading(true)
    setError(null)

    try {
      const response = await apiFunction(...args)
      return response.data
    } catch (err) {
      const errorMessage = err.message || "An unexpected error occurred"
      setError(errorMessage)

      // Show error alert for critical operations
      if (err.message?.includes("network") || err.message?.includes("timeout")) {
        Alert.alert("Connection Error", "Please check your internet connection and try again.", [{ text: "OK" }])
      }

      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Specific API methods
  const getEmergencyRequests = useCallback(
    (bloodType) => callApi(apiService.getEmergencyRequests, bloodType),
    [callApi],
  )

  const acceptRequest = useCallback(
    (requestId, donorId) => callApi(apiService.acceptRequest, requestId, donorId),
    [callApi],
  )

  const declineRequest = useCallback(
    (requestId, donorId) => callApi(apiService.declineRequest, requestId, donorId),
    [callApi],
  )

  const getDonationHistory = useCallback((donorId) => callApi(apiService.getDonationHistory, donorId), [callApi])

  const updateDonorProfile = useCallback(
    (donorId, updates) => callApi(apiService.updateDonorProfile, donorId, updates),
    [callApi],
  )

  const getRankboard = useCallback(() => callApi(apiService.getRankboard), [callApi])

  const chatbot = useCallback((query, donorId) => callApi(apiService.chatbot, query, donorId), [callApi])

  return {
    loading,
    error,
    getEmergencyRequests,
    acceptRequest,
    declineRequest,
    getDonationHistory,
    updateDonorProfile,
    getRankboard,
    chatbot,
  }
}
