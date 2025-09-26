"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, Alert, Linking, Dimensions } from "react-native"
import { Card, Button, Chip, Divider, Avatar } from "react-native-paper"
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps"
import { Ionicons } from "@expo/vector-icons"
import * as Location from "expo-location"
import { useAuth } from "../context/AuthContext"
import { mockData } from "../services/api"
import { theme } from "../theme/theme"

const { width, height } = Dimensions.get("window")

const RequestDetailsScreen = ({ route, navigation }) => {
  const { requestId } = route.params
  const { user } = useAuth()
  const [request, setRequest] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mapRegion, setMapRegion] = useState(null)

  useEffect(() => {
    loadRequestDetails()
    getCurrentLocation()
  }, [])

  const loadRequestDetails = async () => {
    try {
      // In a real app, this would fetch from your backend API
      const foundRequest = mockData.emergencyRequests.find((req) => req.id === requestId)

      if (foundRequest) {
        setRequest(foundRequest)
        setMapRegion({
          latitude: foundRequest.location.latitude,
          longitude: foundRequest.location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        })
      } else {
        Alert.alert("Error", "Request not found")
        navigation.goBack()
      }
    } catch (error) {
      console.error("Error loading request details:", error)
      Alert.alert("Error", "Failed to load request details")
    } finally {
      setLoading(false)
    }
  }

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required for navigation")
        return
      }

      const location = await Location.getCurrentPositionAsync({})
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      })
    } catch (error) {
      console.error("Error getting location:", error)
    }
  }

  const handleConfirmDonation = () => {
    Alert.alert(
      "Confirm Donation",
      "Are you sure you want to proceed with this donation? You will be contacted by the hospital for further instructions.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => {
            Alert.alert(
              "Donation Confirmed!",
              "Thank you for your commitment to save lives. The hospital will contact you shortly with instructions.",
              [
                {
                  text: "OK",
                  onPress: () => navigation.navigate("Home"),
                },
              ],
            )
          },
        },
      ],
    )
  }

  const handleGetDirections = () => {
    if (!request || !userLocation) {
      Alert.alert("Error", "Location information not available")
      return
    }

    const url = `https://www.google.com/maps/dir/${userLocation.latitude},${userLocation.longitude}/${request.location.latitude},${request.location.longitude}`
    Linking.openURL(url)
  }

  const handleCallHospital = () => {
    const phoneNumber = "+1234567890" // Mock hospital phone number
    Linking.openURL(`tel:${phoneNumber}`)
  }

  const getUrgencyColor = (urgency) => {
    switch (urgency.toLowerCase()) {
      case "critical":
        return "#E53E3E"
      case "high":
        return "#FF8C00"
      case "medium":
        return "#38A169"
      default:
        return theme.colors.primary
    }
  }

  const getUrgencyIcon = (urgency) => {
    switch (urgency.toLowerCase()) {
      case "critical":
        return "alert-circle"
      case "high":
        return "warning"
      case "medium":
        return "information-circle"
      default:
        return "help-circle"
    }
  }

  if (loading || !request) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading request details...</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container}>
      {/* Map Section */}
      <View style={styles.mapContainer}>
        {mapRegion && (
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={mapRegion}
            showsUserLocation={true}
            showsMyLocationButton={true}
          >
            <Marker
              coordinate={request.location}
              title={request.hospital}
              description="Hospital Location"
              pinColor={theme.colors.primary}
            />
            {userLocation && (
              <Marker coordinate={userLocation} title="Your Location" description="You are here" pinColor="#4CAF50" />
            )}
          </MapView>
        )}

        <View style={styles.mapOverlay}>
          <Button mode="contained" onPress={handleGetDirections} icon="directions" style={styles.directionsButton}>
            Get Directions
          </Button>
        </View>
      </View>

      {/* Request Details */}
      <View style={styles.content}>
        <Card style={styles.requestCard}>
          <Card.Content>
            <View style={styles.requestHeader}>
              <View style={styles.bloodTypeContainer}>
                <Text style={styles.bloodType}>{request.bloodType}</Text>
              </View>
              <View style={styles.urgencyContainer}>
                <Ionicons name={getUrgencyIcon(request.urgency)} size={20} color={getUrgencyColor(request.urgency)} />
                <Text style={[styles.urgency, { color: getUrgencyColor(request.urgency) }]}>
                  {request.urgency} Priority
                </Text>
              </View>
            </View>

            <Text style={styles.hospitalName}>{request.hospital}</Text>
            <Text style={styles.distance}>
              Distance: {request.distance} • ETA: {request.eta}
            </Text>

            <Divider style={styles.divider} />

            <Text style={styles.sectionTitle}>Patient Information</Text>
            <View style={styles.patientInfo}>
              <View style={styles.patientDetail}>
                <Ionicons name="person" size={16} color={theme.colors.placeholder} />
                <Text style={styles.patientText}>
                  {request.patientGender}, {request.patientAge} years old
                </Text>
              </View>
            </View>

            <Text style={styles.description}>{request.description}</Text>
          </Card.Content>
        </Card>

        {/* Hospital Contact */}
        <Card style={styles.contactCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Hospital Contact</Text>
            <View style={styles.contactInfo}>
              <Avatar.Icon size={40} icon="hospital-building" style={styles.hospitalIcon} />
              <View style={styles.contactDetails}>
                <Text style={styles.contactName}>{request.hospital}</Text>
                <Text style={styles.contactPhone}>Emergency: +1 (555) 123-4567</Text>
              </View>
              <Button mode="outlined" onPress={handleCallHospital} icon="phone" compact>
                Call
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Donation Process */}
        <Card style={styles.processCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>What Happens Next?</Text>
            <View style={styles.processSteps}>
              <View style={styles.processStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={styles.stepText}>Confirm your donation commitment</Text>
              </View>
              <View style={styles.processStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <Text style={styles.stepText}>Hospital will contact you within 15 minutes</Text>
              </View>
              <View style={styles.processStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <Text style={styles.stepText}>Follow directions to the hospital</Text>
              </View>
              <View style={styles.processStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>4</Text>
                </View>
                <Text style={styles.stepText}>Complete the donation process</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Donor Information */}
        <Card style={styles.donorCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Your Information</Text>
            <View style={styles.donorInfo}>
              <Avatar.Text size={50} label={user?.name?.charAt(0) || "U"} style={styles.donorAvatar} />
              <View style={styles.donorDetails}>
                <Text style={styles.donorName}>{user?.name}</Text>
                <Text style={styles.donorId}>Donor ID: {user?.donorId}</Text>
                <View style={styles.donorStats}>
                  <Chip icon="heart" style={styles.statChip}>
                    {user?.bloodType}
                  </Chip>
                  <Chip icon="trophy" style={styles.statChip}>
                    {user?.points} pts
                  </Chip>
                </View>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            textColor={theme.colors.placeholder}
          >
            Go Back
          </Button>
          <Button mode="contained" onPress={handleConfirmDonation} style={styles.confirmButton} icon="heart">
            Confirm Donation
          </Button>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  mapContainer: {
    height: height * 0.3,
    position: "relative",
  },
  map: {
    flex: 1,
  },
  mapOverlay: {
    position: "absolute",
    bottom: theme.spacing.md,
    right: theme.spacing.md,
  },
  directionsButton: {
    backgroundColor: theme.colors.primary,
  },
  content: {
    padding: theme.spacing.md,
  },
  requestCard: {
    marginBottom: theme.spacing.md,
    elevation: 4,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  bloodTypeContainer: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  bloodType: {
    color: "white",
    fontWeight: "bold",
    fontSize: 18,
  },
  urgencyContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  urgency: {
    fontWeight: "600",
    marginLeft: theme.spacing.xs,
    fontSize: 16,
  },
  hospitalName: {
    fontSize: 22,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  distance: {
    fontSize: 16,
    color: theme.colors.placeholder,
    marginBottom: theme.spacing.md,
  },
  divider: {
    marginVertical: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  patientInfo: {
    marginBottom: theme.spacing.md,
  },
  patientDetail: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.xs,
  },
  patientText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  description: {
    fontSize: 16,
    color: theme.colors.text,
    lineHeight: 24,
  },
  contactCard: {
    marginBottom: theme.spacing.md,
    elevation: 4,
  },
  contactInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  hospitalIcon: {
    backgroundColor: theme.colors.primary,
  },
  contactDetails: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  contactPhone: {
    fontSize: 14,
    color: theme.colors.placeholder,
  },
  processCard: {
    marginBottom: theme.spacing.md,
    elevation: 4,
  },
  processSteps: {
    marginTop: theme.spacing.sm,
  },
  processStep: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing.md,
  },
  stepNumberText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.text,
    lineHeight: 22,
  },
  donorCard: {
    marginBottom: theme.spacing.lg,
    elevation: 4,
  },
  donorInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  donorAvatar: {
    backgroundColor: theme.colors.primary,
  },
  donorDetails: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  donorName: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  donorId: {
    fontSize: 14,
    color: theme.colors.placeholder,
    marginBottom: theme.spacing.sm,
  },
  donorStats: {
    flexDirection: "row",
  },
  statChip: {
    marginRight: theme.spacing.sm,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.xl,
  },
  cancelButton: {
    flex: 0.45,
  },
  confirmButton: {
    flex: 0.45,
  },
})

export default RequestDetailsScreen
