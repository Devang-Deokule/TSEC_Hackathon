"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, RefreshControl, FlatList } from "react-native"
import { Card, Button, Searchbar, SegmentedButtons } from "react-native-paper"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../context/AuthContext"
import { mockData } from "../services/api"
import { theme } from "../theme/theme"

const HistoryScreen = () => {
  const { user } = useAuth()
  const [refreshing, setRefreshing] = useState(false)
  const [donationHistory, setDonationHistory] = useState([])
  const [filteredHistory, setFilteredHistory] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState("all")

  useEffect(() => {
    loadDonationHistory()
  }, [])

  useEffect(() => {
    filterHistory()
  }, [donationHistory, searchQuery, filterType])

  const loadDonationHistory = async () => {
    try {
      // In a real app, this would fetch from your backend API
      setDonationHistory(mockData.donationHistory)
    } catch (error) {
      console.error("Error loading donation history:", error)
    }
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await loadDonationHistory()
    setRefreshing(false)
  }

  const filterHistory = () => {
    let filtered = donationHistory

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.hospital.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.bloodType.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Filter by type
    if (filterType !== "all") {
      filtered = filtered.filter((item) => item.status.toLowerCase() === filterType)
    }

    setFilteredHistory(filtered)
  }

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "#38A169"
      case "in-progress":
        return "#3182CE"
      case "cancelled":
        return "#E53E3E"
      default:
        return theme.colors.placeholder
    }
  }

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "checkmark-circle"
      case "in-progress":
        return "time"
      case "cancelled":
        return "close-circle"
      default:
        return "help-circle"
    }
  }

  const calculateTotalStats = () => {
    const completed = donationHistory.filter((item) => item.status === "Completed")
    const totalPoints = completed.reduce((sum, item) => sum + item.points, 0)
    return {
      totalDonations: completed.length,
      totalPoints,
      lastDonation: completed.length > 0 ? completed[0].date : "Never",
    }
  }

  const stats = calculateTotalStats()

  const renderHistoryItem = ({ item }) => (
    <Card style={styles.historyCard}>
      <Card.Content>
        <View style={styles.historyHeader}>
          <View style={styles.historyInfo}>
            <View style={styles.bloodTypeContainer}>
              <Text style={styles.bloodType}>{item.bloodType}</Text>
            </View>
            <View style={styles.statusContainer}>
              <Ionicons name={getStatusIcon(item.status)} size={16} color={getStatusColor(item.status)} />
              <Text style={[styles.status, { color: getStatusColor(item.status) }]}>{item.status}</Text>
            </View>
          </View>
          <View style={styles.pointsContainer}>
            <Ionicons name="trophy" size={16} color="#FFD700" />
            <Text style={styles.points}>+{item.points}</Text>
          </View>
        </View>

        <Text style={styles.hospitalName}>{item.hospital}</Text>
        <Text style={styles.donationDate}>
          {new Date(item.date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </Text>

        {item.status === "Completed" && (
          <View style={styles.completedInfo}>
            <Ionicons name="heart" size={14} color={theme.colors.primary} />
            <Text style={styles.completedText}>Thank you for saving lives!</Text>
          </View>
        )}
      </Card.Content>
    </Card>
  )

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="document-text-outline" size={80} color={theme.colors.placeholder} />
      <Text style={styles.emptyTitle}>No Donation History</Text>
      <Text style={styles.emptyText}>
        Your donation history will appear here once you complete your first donation.
      </Text>
      <Button
        mode="contained"
        onPress={() => {
          /* Navigate to home or find donations */
        }}
        style={styles.emptyButton}
      >
        Find Donation Opportunities
      </Button>
    </View>
  )

  return (
    <View style={styles.container}>
      <LinearGradient colors={[theme.colors.primary, "#FF6B6B"]} style={styles.header}>
        <Text style={styles.headerTitle}>Donation History</Text>
        <Text style={styles.headerSubtitle}>Track your life-saving contributions</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalDonations}</Text>
            <Text style={styles.statLabel}>Donations</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalPoints}</Text>
            <Text style={styles.statLabel}>Points Earned</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {stats.lastDonation !== "Never" ? new Date(stats.lastDonation).toLocaleDateString() : "Never"}
            </Text>
            <Text style={styles.statLabel}>Last Donation</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Searchbar
          placeholder="Search by hospital or blood type"
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />

        <SegmentedButtons
          value={filterType}
          onValueChange={setFilterType}
          buttons={[
            { value: "all", label: "All" },
            { value: "completed", label: "Completed" },
            { value: "in-progress", label: "In Progress" },
          ]}
          style={styles.filterButtons}
        />

        <FlatList
          data={filteredHistory}
          renderItem={renderHistoryItem}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={filteredHistory.length === 0 ? styles.emptyContainer : styles.listContainer}
        />
      </View>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    marginBottom: theme.spacing.lg,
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
    fontSize: 20,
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
  searchBar: {
    marginBottom: theme.spacing.md,
    elevation: 2,
  },
  filterButtons: {
    marginBottom: theme.spacing.md,
  },
  listContainer: {
    paddingBottom: theme.spacing.xl,
  },
  historyCard: {
    marginBottom: theme.spacing.md,
    elevation: 4,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  historyInfo: {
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
    fontSize: 14,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  status: {
    fontWeight: "600",
    marginLeft: theme.spacing.xs,
    fontSize: 14,
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  points: {
    fontWeight: "bold",
    color: "#FFD700",
    marginLeft: theme.spacing.xs,
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  donationDate: {
    fontSize: 14,
    color: theme.colors.placeholder,
    marginBottom: theme.spacing.sm,
  },
  completedInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  completedText: {
    fontSize: 14,
    color: theme.colors.primary,
    marginLeft: theme.spacing.xs,
    fontStyle: "italic",
  },
  emptyContainer: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: 16,
    color: theme.colors.placeholder,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: theme.spacing.xl,
  },
  emptyButton: {
    paddingHorizontal: theme.spacing.lg,
  },
})

export default HistoryScreen
