import axios from "axios"
import AsyncStorage from "@react-native-async-storage/async-storage"

const isDev = process.env.NODE_ENV === "development" || !process.env.NODE_ENV

// Base API configuration
const API_BASE_URL = isDev ? "http://localhost:3000/api" : "https://your-production-api.com/api"

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
})

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  try {
    const user = await AsyncStorage.getItem("user")
    if (user) {
      const userData = JSON.parse(user)
      config.headers.Authorization = `Bearer ${userData.token || "mock-token"}`
      config.headers["X-Donor-ID"] = userData.donorId
    }
  } catch (error) {
    console.error("Error adding auth token:", error)
  }
  return config
})

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.log("Unauthorized access - redirecting to login")
    }
    return Promise.reject(error)
  },
)

// API endpoints
export const apiService = {
  // Authentication
  login: async (credentials) => {
    try {
      // Mock login for development
      if (isDev) {
        return {
          data: {
            success: true,
            user: {
              id: "user_123",
              donorId: "DONOR_123456789",
              name: credentials.email.split("@")[0],
              email: credentials.email,
              phone: "+1234567890",
              bloodType: "O+",
              organType: "Kidney",
              points: 150,
              lastDonation: "2024-01-15",
              isAvailable: true,
              token: "mock-jwt-token",
            },
          },
        }
      }
      return await api.post("/auth/login", credentials)
    } catch (error) {
      throw new Error(error.response?.data?.message || "Login failed")
    }
  },

  register: async (userData) => {
    try {
      // Mock registration for development
      if (isDev) {
        const donorId = `DONOR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        return {
          data: {
            success: true,
            user: {
              ...userData,
              id: `user_${Date.now()}`,
              donorId,
              points: 0,
              lastDonation: null,
              token: "mock-jwt-token",
            },
          },
        }
      }
      return await api.post("/auth/register", userData)
    } catch (error) {
      throw new Error(error.response?.data?.message || "Registration failed")
    }
  },

  // Donor endpoints
  getDonorProfile: async (donorId) => {
    try {
      if (isDev) {
        const user = await AsyncStorage.getItem("user")
        return { data: JSON.parse(user) }
      }
      return await api.get(`/donors/${donorId}`)
    } catch (error) {
      throw new Error("Failed to fetch donor profile")
    }
  },

  updateDonorProfile: async (donorId, updates) => {
    try {
      if (isDev) {
        const user = await AsyncStorage.getItem("user")
        const userData = JSON.parse(user)
        const updatedUser = { ...userData, ...updates }
        await AsyncStorage.setItem("user", JSON.stringify(updatedUser))
        return { data: updatedUser }
      }
      return await api.put(`/donors/${donorId}`, updates)
    } catch (error) {
      throw new Error("Failed to update donor profile")
    }
  },

  // Request endpoints
  getEmergencyRequests: async (bloodType) => {
    try {
      if (isDev) {
        // Return mock data filtered by blood type
        const filtered = mockData.emergencyRequests.filter((request) => request.bloodType === bloodType)
        return { data: filtered }
      }
      return await api.get(`/requests/emergency?bloodType=${bloodType}`)
    } catch (error) {
      throw new Error("Failed to fetch emergency requests")
    }
  },

  getRequestById: async (requestId) => {
    try {
      if (isDev) {
        const request = mockData.emergencyRequests.find((req) => req.id === requestId)
        return { data: request }
      }
      return await api.get(`/requests/${requestId}`)
    } catch (error) {
      throw new Error("Failed to fetch request details")
    }
  },

  acceptRequest: async (requestId, donorId) => {
    try {
      if (isDev) {
        console.log(`Mock: Donor ${donorId} accepted request ${requestId}`)
        return { data: { success: true, message: "Request accepted successfully" } }
      }
      return await api.post(`/requests/${requestId}/accept`, { donorId })
    } catch (error) {
      throw new Error("Failed to accept request")
    }
  },

  declineRequest: async (requestId, donorId) => {
    try {
      if (isDev) {
        console.log(`Mock: Donor ${donorId} declined request ${requestId}`)
        return { data: { success: true, message: "Request declined" } }
      }
      return await api.post(`/requests/${requestId}/decline`, { donorId })
    } catch (error) {
      throw new Error("Failed to decline request")
    }
  },

  // History endpoints
  getDonationHistory: async (donorId) => {
    try {
      if (isDev) {
        return { data: mockData.donationHistory }
      }
      return await api.get(`/history/${donorId}`)
    } catch (error) {
      throw new Error("Failed to fetch donation history")
    }
  },

  // Rankboard endpoints
  getRankboard: async () => {
    try {
      if (isDev) {
        return { data: mockData.rankboard }
      }
      return await api.get("/rankboard")
    } catch (error) {
      throw new Error("Failed to fetch rankboard")
    }
  },

  // Chatbot endpoint
  chatbot: async (query, donorId) => {
    try {
      if (isDev) {
        // Mock chatbot responses
        const responses = {
          eligibility:
            "You are eligible to donate blood if you are 18-65 years old, weigh at least 50kg, and have not donated in the last 8 weeks.",
          process:
            "The donation process takes about 45 minutes including registration, health screening, donation (10-15 mins), and recovery.",
          preparation:
            "Before donating: eat a healthy meal, drink plenty of water, get good sleep, and bring a valid ID.",
          after:
            "After donation: rest for 15 minutes, drink fluids, avoid heavy lifting for 24 hours, and eat iron-rich foods.",
        }

        const lowerQuery = query.toLowerCase()
        let response =
          "I can help you with information about blood donation eligibility, process, preparation, and aftercare. What would you like to know?"

        for (const [key, value] of Object.entries(responses)) {
          if (lowerQuery.includes(key)) {
            response = value
            break
          }
        }

        return { data: { response } }
      }
      return await api.post("/chatbot", { query, donorId })
    } catch (error) {
      throw new Error("Failed to get chatbot response")
    }
  },

  // Notification endpoints
  registerForNotifications: async (donorId, pushToken) => {
    try {
      if (isDev) {
        console.log(`Mock: Registered donor ${donorId} for notifications with token ${pushToken}`)
        return { data: { success: true } }
      }
      return await api.post("/notifications/register", { donorId, pushToken })
    } catch (error) {
      throw new Error("Failed to register for notifications")
    }
  },

  updateNotificationPreferences: async (donorId, preferences) => {
    try {
      if (isDev) {
        console.log(`Mock: Updated notification preferences for donor ${donorId}`, preferences)
        return { data: { success: true } }
      }
      return await api.put(`/notifications/preferences/${donorId}`, preferences)
    } catch (error) {
      throw new Error("Failed to update notification preferences")
    }
  },
}

// Mock data for development
export const mockData = {
  emergencyRequests: [
    {
      id: "REQ_001",
      bloodType: "O+",
      urgency: "Critical",
      hospital: "City General Hospital",
      distance: "2.3 km",
      eta: "15 mins",
      patientAge: "45",
      patientGender: "Male",
      location: {
        latitude: 37.7749,
        longitude: -122.4194,
      },
      description: "Emergency surgery patient needs immediate blood transfusion",
      createdAt: new Date().toISOString(),
    },
    {
      id: "REQ_002",
      bloodType: "A-",
      urgency: "High",
      hospital: "Memorial Medical Center",
      distance: "4.1 km",
      eta: "25 mins",
      patientAge: "32",
      patientGender: "Female",
      location: {
        latitude: 37.7849,
        longitude: -122.4094,
      },
      description: "Post-operative patient requires blood replacement",
      createdAt: new Date().toISOString(),
    },
    {
      id: "REQ_003",
      bloodType: "B+",
      urgency: "Medium",
      hospital: "St. Mary's Hospital",
      distance: "6.8 km",
      eta: "35 mins",
      patientAge: "28",
      patientGender: "Male",
      location: {
        latitude: 37.7649,
        longitude: -122.4294,
      },
      description: "Scheduled surgery preparation",
      createdAt: new Date().toISOString(),
    },
  ],

  donationHistory: [
    {
      id: "HIST_001",
      date: "2024-01-15",
      hospital: "City General Hospital",
      bloodType: "O+",
      status: "Completed",
      points: 50,
      requestId: "REQ_HIST_001",
    },
    {
      id: "HIST_002",
      date: "2023-12-10",
      hospital: "Memorial Medical Center",
      bloodType: "O+",
      status: "Completed",
      points: 50,
      requestId: "REQ_HIST_002",
    },
    {
      id: "HIST_003",
      date: "2023-11-05",
      hospital: "St. Mary's Hospital",
      bloodType: "O+",
      status: "Completed",
      points: 50,
      requestId: "REQ_HIST_003",
    },
  ],

  rankboard: [
    { rank: 1, name: "John Smith", points: 500, donations: 10, donorId: "DONOR_001" },
    { rank: 2, name: "Sarah Johnson", points: 450, donations: 9, donorId: "DONOR_002" },
    { rank: 3, name: "Mike Wilson", points: 400, donations: 8, donorId: "DONOR_003" },
    { rank: 4, name: "Emily Davis", points: 350, donations: 7, donorId: "DONOR_004" },
    { rank: 5, name: "Current User", points: 150, donations: 3, donorId: "DONOR_123456789" },
  ],
}

export default apiService
