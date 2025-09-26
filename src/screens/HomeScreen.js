"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, Dimensions } from "react-native"
import { Card, Button, Chip, Switch, Avatar, Badge, FAB } from "react-native-paper"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../context/AuthContext"
import { mockData } from "../services/api"
import { theme } from "../theme/theme"

const { width } = Dimensions.get("window")

const HomeScreen = ({ navigation }) => {
  const { user, updateUser } = useAuth()
  const [refreshing, setRefreshing] = useState(false)
  const [emergencyRequests, setEmergencyRequests] = useState([])
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable || true)

  useEffect(() => {
    loadEmergencyRequests()
  }, [])

  const loadEmergencyRequests = async () => {
    try {
      // In a real app, this would fetch from your backend API
      // For now, we'll use mock data and filter by user's blood type
      const filteredRequests = mockData.emergencyRequests.filter((request) => request.bloodType === user?.bloodType)
      setEmergencyRequests(filteredRequests)
    } catch (error) {
      console.error("Error loading emergency requests:", error)
    }
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await loadEmergencyRequests()
    setRefreshing(false)
  }

  const toggleAvailability = async () => {
    const newAvailability = !isAvailable
    setIsAvailable(newAvailability)

    const result = await updateUser({ isAvailable: newAvailability })
    if (!result.success) {
      // Revert if update failed
      setIsAvailable(!newAvailability)
      Alert.alert("Error", "Failed to update availability")
    }
  }

  const handleAcceptRequest = (requestId) => {
    Alert.alert("Accept Donation Request", "Are you sure you want to accept this donation request?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Accept",
        onPress: () => {
          navigation.navigate("RequestDetails", { requestId })
        },
      },
    ])
  }

  const handleDeclineRequest = (requestId) => {
    Alert.alert("Decline Request", "This request will be offered to other donors.", [{ text: "OK" }])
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

  const renderEmergencyRequest = (request) => (
    <Card key={request.id} style={styles.requestCard}>
      <Card.Content>
        <View style={styles.requestHeader}>
          <View style={styles.requestInfo}>
            <View style={styles.bloodTypeContainer}>
              <Text style={styles.bloodType}>{request.bloodType}</Text>
            </View>
            <View style={styles.urgencyContainer}>
              <Ionicons name={getUrgencyIcon(request.urgency)} size={16} color={getUrgencyColor(request.urgency)} />
              <Text style={[styles.urgency, { color: getUrgencyColor(request.urgency) }]}>{request.urgency}</Text>
            </View>
          </View>
          <Badge style={styles.distanceBadge}>{request.distance}</Badge>
        </View>

        <Text style={styles.hospitalName}>{request.hospital}</Text>
        <Text style={styles.patientInfo}>
          Patient: {request.patientGender}, {request.patientAge} years old
        </Text>
        <Text style={styles.description}>{request.description}</Text>

        <View style={styles.etaContainer}>
          <Ionicons name="time" size={16} color={theme.colors.placeholder} />
          <Text style={styles.eta}>ETA: {request.eta}</Text>
        </View>

        <View style={styles.requestActions}>
          <Button
            mode="outlined"
            onPress={() => handleDeclineRequest(request.id)}
            style={styles.declineButton}
            textColor={theme.colors.placeholder}
          >
            Decline
          </Button>
          <Button mode="contained" onPress={() => handleAcceptRequest(request.id)} style={styles.acceptButton}>
            Accept
          </Button>
        </View>
      </Card.Content>
    </Card>
  )

  return (
    <View style={styles.container}>
      <LinearGradient colors={[theme.colors.primary, "#FF6B6B"]} style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
            <Avatar.Text size={50} label={user?.name?.charAt(0) || "U"} style={styles.avatar} />
            <View style={styles.userDetails}>
              <Text style={styles.greeting}>Hi {user?.name?.split(" ")[0]},</Text>
              <Text style={styles.tagline}>Ready to save lives today?</Text>
            </View>
          </View>

          <View style={styles.availabilityContainer}>
            <Text style={styles.availabilityLabel}>Available</Text>
            <Switch value={isAvailable} onValueChange={toggleAvailability} color="white" />
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user?.points || 0}</Text>
            <Text style={styles.statLabel}>Points</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user?.bloodType}</Text>
            <Text style={styles.statLabel}>Blood Type</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {user?.lastDonation ? new Date(user.lastDonation).toLocaleDateString() : "Never"}
            </Text>
            <Text style={styles.statLabel}>Last Donation</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Emergency Alerts</Text>
          <Chip icon="alert-circle" style={styles.alertChip} textStyle={styles.alertChipText}>
            {emergencyRequests.length} Active
          </Chip>
        </View>

        {emergencyRequests.length > 0 ? (
          emergencyRequests.map(renderEmergencyRequest)
        ) : (
          <Card style={styles.noRequestsCard}>
            <Card.Content style={styles.noRequestsContent}>
              <Ionicons name="heart" size={60} color={theme.colors.placeholder} />
              <Text style={styles.noRequestsTitle}>No Emergency Requests</Text>
              <Text style={styles.noRequestsText}>
                Great! There are currently no emergency requests for your blood type. We'll notify you when help is
                needed.
              </Text>
            </Card.Content>
          </Card>
        )}

        <View style={styles.upcomingSection}>
          <Text style={styles.sectionTitle}>Upcoming Opportunities</Text>
          <Card style={styles.opportunityCard}>
            <Card.Content>
              <View style={styles.opportunityHeader}>
                <Ionicons name="calendar" size={24} color={theme.colors.primary} />
                <Text style={styles.opportunityTitle}>Blood Drive Event</Text>
              </View>
              <Text style={styles.opportunityDate}>Tomorrow, 10:00 AM - 4:00 PM</Text>
              <Text style={styles.opportunityLocation}>Community Center, Main Street</Text>
              <Button
                mode="outlined"
                style={styles.opportunityButton}
                onPress={() => Alert.alert("Info", "Event registration coming soon!")}
              >
                Register Interest
              </Button>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.gamificationSection}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
          <Card style={styles.progressCard}>
            <Card.Content>
              <View style={styles.progressHeader}>
                <Ionicons name="trophy" size={24} color="#FFD700" />
                <Text style={styles.progressTitle}>Life Saver Badge</Text>
              </View>
              <Text style={styles.progressDescription}>
                You're {Math.max(0, 200 - (user?.points || 0))} points away from your next badge!
              </Text>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${Math.min(100, ((user?.points || 0) / 200) * 100)}%` }]}
                />
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>

      <FAB icon="plus" style={styles.fab} onPress={() => Alert.alert("Info", "Quick actions coming soon!")} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingTop: 50,
    paddingBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  userDetails: {
    marginLeft: theme.spacing.md,
  },
  greeting: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },
  tagline: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
  },
  availabilityContainer: {
    alignItems: "center",
  },
  availabilityLabel: {
    color: "white",
    fontSize: 12,
    marginBottom: theme.spacing.xs,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
  },
  statLabel: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: theme.spacing.xs,
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  alertChip: {
    backgroundColor: theme.colors.primary,
  },
  alertChipText: {
    color: "white",
  },
  requestCard: {
    marginBottom: theme.spacing.md,
    elevation: 4,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  requestInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  bloodTypeContainer: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.sm,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    marginRight: theme.spacing.sm,
  },
  bloodType: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  urgencyContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  urgency: {
    fontWeight: "600",
    marginLeft: theme.spacing.xs,
  },
  distanceBadge: {
    backgroundColor: theme.colors.surface,
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  patientInfo: {
    fontSize: 14,
    color: theme.colors.placeholder,
    marginBottom: theme.spacing.xs,
  },
  description: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  etaContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  eta: {
    fontSize: 14,
    color: theme.colors.placeholder,
    marginLeft: theme.spacing.xs,
  },
  requestActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  declineButton: {
    flex: 0.45,
  },
  acceptButton: {
    flex: 0.45,
  },
  noRequestsCard: {
    marginBottom: theme.spacing.lg,
  },
  noRequestsContent: {
    alignItems: "center",
    padding: theme.spacing.lg,
  },
  noRequestsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  noRequestsText: {
    fontSize: 14,
    color: theme.colors.placeholder,
    textAlign: "center",
    lineHeight: 20,
  },
  upcomingSection: {
    marginTop: theme.spacing.lg,
  },
  opportunityCard: {
    marginTop: theme.spacing.md,
  },
  opportunityHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  opportunityTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  opportunityDate: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
  },
  opportunityLocation: {
    fontSize: 14,
    color: theme.colors.placeholder,
    marginBottom: theme.spacing.md,
  },
  opportunityButton: {
    alignSelf: "flex-start",
  },
  gamificationSection: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  progressCard: {
    marginTop: theme.spacing.md,
  },
  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  progressDescription: {
    fontSize: 14,
    color: theme.colors.placeholder,
    marginBottom: theme.spacing.md,
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.surface,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#FFD700",
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
})

export default HomeScreen
