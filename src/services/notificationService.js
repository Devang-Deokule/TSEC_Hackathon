import * as Notifications from "expo-notifications"
import { Platform } from "react-native"

class NotificationService {
  constructor() {
    this.setupNotifications()
  }

  async setupNotifications() {
    // Configure notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    })

    // Request permissions
    await this.requestPermissions()
  }

  async requestPermissions() {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync()
      let finalStatus = existingStatus

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync()
        finalStatus = status
      }

      if (finalStatus !== "granted") {
        console.log("Notification permissions not granted")
        return false
      }

      // Get push token for production use
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("emergency", {
          name: "Emergency Alerts",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#E53E3E",
        })
      }

      return true
    } catch (error) {
      console.error("Error requesting notification permissions:", error)
      return false
    }
  }

  async scheduleEmergencyNotification(request) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `🚨 Emergency: ${request.bloodType} Blood Needed`,
          body: `${request.hospital} needs ${request.bloodType} blood urgently. Distance: ${request.distance}`,
          data: {
            requestId: request.id,
            type: "emergency_request",
            hospital: request.hospital,
            bloodType: request.bloodType,
          },
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Show immediately
      })
    } catch (error) {
      console.error("Error scheduling emergency notification:", error)
    }
  }

  async scheduleReminderNotification(title, body, triggerDate) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: "default",
        },
        trigger: {
          date: triggerDate,
        },
      })
    } catch (error) {
      console.error("Error scheduling reminder notification:", error)
    }
  }

  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync()
    } catch (error) {
      console.error("Error canceling notifications:", error)
    }
  }

  // Listen for notification responses
  addNotificationResponseListener(callback) {
    return Notifications.addNotificationResponseReceivedListener(callback)
  }

  // Listen for notifications received while app is in foreground
  addNotificationReceivedListener(callback) {
    return Notifications.addNotificationReceivedListener(callback)
  }
}

export default new NotificationService()
