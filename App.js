"use client"

import { useEffect } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { createStackNavigator } from "@react-navigation/stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { StatusBar } from "expo-status-bar"
import { Provider as PaperProvider } from "react-native-paper"
import { Ionicons } from "@expo/vector-icons"
import * as Notifications from "expo-notifications"

// Import screens
import LoginScreen from "./src/screens/LoginScreen"
import RegisterScreen from "./src/screens/RegisterScreen"
import HomeScreen from "./src/screens/HomeScreen"
import RequestDetailsScreen from "./src/screens/RequestDetailsScreen"
import HistoryScreen from "./src/screens/HistoryScreen"
import ProfileScreen from "./src/screens/ProfileScreen"

// Import context and services
import { AuthProvider, useAuth } from "./src/context/AuthContext"
import { theme } from "./src/theme/theme"
import notificationService from "./src/services/notificationService"

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

const isDevelopment = process.env.NODE_ENV === "development" || !process.env.NODE_ENV

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  )
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline"
          } else if (route.name === "History") {
            iconName = focused ? "time" : "time-outline"
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline"
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: "gray",
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="RequestDetails"
        component={RequestDetailsScreen}
        options={{
          title: "Request Details",
          headerStyle: { backgroundColor: theme.colors.primary },
          headerTintColor: "#fff",
        }}
      />
    </Stack.Navigator>
  )
}

function AppNavigator() {
  const { user, loading } = useAuth()

  useEffect(() => {
    if (user) {
      // Set up notification listeners
      const notificationListener = notificationService.addNotificationReceivedListener((notification) => {
        console.log("Notification received:", notification)
      })

      const responseListener = notificationService.addNotificationResponseListener((response) => {
        console.log("Notification response:", response)
        // Handle notification tap - navigate to relevant screen
        const data = response.notification.request.content.data
        if (data?.type === "emergency_request" && data?.requestId) {
          // Navigate to request details
          // This would need navigation ref to work properly
          console.log("Navigate to request:", data.requestId)
        }
      })

      return () => {
        Notifications.removeNotificationSubscription(notificationListener)
        Notifications.removeNotificationSubscription(responseListener)
      }
    }
  }, [user])

  if (loading) {
    return null // You could add a loading screen here
  }

  return <NavigationContainer>{user ? <AppStack /> : <AuthStack />}</NavigationContainer>
}

export default function App() {
  useEffect(() => {
    // Initialize notification service
    notificationService.setupNotifications()

    // Simulate emergency notifications for demo (remove in production)
    if (isDevelopment) {
      setTimeout(() => {
        notificationService.scheduleEmergencyNotification({
          id: "DEMO_REQ_001",
          bloodType: "O+",
          hospital: "City General Hospital",
          distance: "2.3 km",
        })
      }, 10000) // Show demo notification after 10 seconds
    }
  }, [])

  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <StatusBar style="auto" />
        <AppNavigator />
      </AuthProvider>
    </PaperProvider>
  )
}
