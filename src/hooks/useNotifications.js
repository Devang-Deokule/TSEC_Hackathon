"use client"

import { useState, useEffect } from "react"
import { Alert } from "react-native"
import notificationService from "../services/notificationService"
import { apiService } from "../services/api"
import { useAuth } from "../context/AuthContext"

export const useNotifications = () => {
  const { user } = useAuth()
  const [notificationPermission, setNotificationPermission] = useState(null)

  useEffect(() => {
    checkNotificationPermission()
  }, [])

  const checkNotificationPermission = async () => {
    try {
      const hasPermission = await notificationService.requestPermissions()
      setNotificationPermission(hasPermission)
    } catch (error) {
      console.error("Error checking notification permission:", error)
    }
  }

  const scheduleEmergencyAlert = async (request) => {
    try {
      if (!notificationPermission) {
        Alert.alert("Notifications Disabled", "Please enable notifications to receive emergency alerts.", [
          { text: "Cancel", style: "cancel" },
          { text: "Enable", onPress: checkNotificationPermission },
        ])
        return
      }

      await notificationService.scheduleEmergencyNotification(request)
    } catch (error) {
      console.error("Error scheduling emergency alert:", error)
    }
  }

  const scheduleReminder = async (title, body, date) => {
    try {
      if (!notificationPermission) {
        return
      }

      await notificationService.scheduleReminderNotification(title, body, date)
    } catch (error) {
      console.error("Error scheduling reminder:", error)
    }
  }

  const updateNotificationPreferences = async (preferences) => {
    try {
      if (!user?.donorId) return

      await apiService.updateNotificationPreferences(user.donorId, preferences)
    } catch (error) {
      console.error("Error updating notification preferences:", error)
      throw error
    }
  }

  return {
    notificationPermission,
    scheduleEmergencyAlert,
    scheduleReminder,
    updateNotificationPreferences,
    checkNotificationPermission,
  }
}
