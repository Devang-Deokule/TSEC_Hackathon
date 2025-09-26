"use client"

import { useState } from "react"
import { View, Text, StyleSheet, ScrollView, Alert } from "react-native"
import { Card, Button, Avatar, List, Switch, Divider, TextInput, Dialog, Portal } from "react-native-paper"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../context/AuthContext"
import { theme } from "../theme/theme"

const ProfileScreen = () => {
  const { user, updateUser, logout } = useAuth()
  const [editDialogVisible, setEditDialogVisible] = useState(false)
  const [editField, setEditField] = useState("")
  const [editValue, setEditValue] = useState("")
  const [notifications, setNotifications] = useState(true)
  const [emergencyAlerts, setEmergencyAlerts] = useState(true)

  const handleEditProfile = (field, currentValue) => {
    setEditField(field)
    setEditValue(currentValue)
    setEditDialogVisible(true)
  }

  const handleSaveEdit = async () => {
    if (!editValue.trim()) {
      Alert.alert("Error", "Please enter a valid value")
      return
    }

    const result = await updateUser({ [editField]: editValue })
    if (result.success) {
      setEditDialogVisible(false)
      Alert.alert("Success", "Profile updated successfully")
    } else {
      Alert.alert("Error", "Failed to update profile")
    }
  }

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        onPress: logout,
        style: "destructive",
      },
    ])
  }

  const handleDeleteAccount = () => {
    Alert.alert("Delete Account", "Are you sure you want to delete your account? This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        onPress: () => {
          Alert.alert("Info", "Account deletion feature coming soon")
        },
        style: "destructive",
      },
    ])
  }

  const getFieldLabel = (field) => {
    switch (field) {
      case "name":
        return "Full Name"
      case "email":
        return "Email"
      case "phone":
        return "Phone Number"
      default:
        return field
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[theme.colors.primary, "#FF6B6B"]} style={styles.header}>
        <Avatar.Text size={80} label={user?.name?.charAt(0) || "U"} style={styles.avatar} />
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.donorId}>Donor ID: {user?.donorId}</Text>

        <View style={styles.badgeContainer}>
          <View style={styles.badge}>
            <Ionicons name="heart" size={16} color="white" />
            <Text style={styles.badgeText}>{user?.bloodType} Donor</Text>
          </View>
          <View style={styles.badge}>
            <Ionicons name="trophy" size={16} color="white" />
            <Text style={styles.badgeText}>{user?.points} Points</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Personal Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Personal Information</Text>

            <List.Item
              title="Full Name"
              description={user?.name}
              left={(props) => <List.Icon {...props} icon="account" />}
              right={(props) => <List.Icon {...props} icon="pencil" />}
              onPress={() => handleEditProfile("name", user?.name)}
            />
            <Divider />

            <List.Item
              title="Email"
              description={user?.email}
              left={(props) => <List.Icon {...props} icon="email" />}
              right={(props) => <List.Icon {...props} icon="pencil" />}
              onPress={() => handleEditProfile("email", user?.email)}
            />
            <Divider />

            <List.Item
              title="Phone Number"
              description={user?.phone}
              left={(props) => <List.Icon {...props} icon="phone" />}
              right={(props) => <List.Icon {...props} icon="pencil" />}
              onPress={() => handleEditProfile("phone", user?.phone)}
            />
          </Card.Content>
        </Card>

        {/* Medical Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Medical Information</Text>

            <List.Item
              title="Blood Type"
              description={user?.bloodType}
              left={(props) => <List.Icon {...props} icon="water" />}
            />
            <Divider />

            <List.Item
              title="Organ Type"
              description={user?.organType || "Not specified"}
              left={(props) => <List.Icon {...props} icon="heart-pulse" />}
            />
            <Divider />

            <List.Item
              title="Last Donation"
              description={user?.lastDonation ? new Date(user.lastDonation).toLocaleDateString() : "Never"}
              left={(props) => <List.Icon {...props} icon="calendar" />}
            />
          </Card.Content>
        </Card>

        {/* Notification Settings */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Notification Settings</Text>

            <List.Item
              title="Push Notifications"
              description="Receive general notifications"
              left={(props) => <List.Icon {...props} icon="bell" />}
              right={() => <Switch value={notifications} onValueChange={setNotifications} />}
            />
            <Divider />

            <List.Item
              title="Emergency Alerts"
              description="Receive urgent donation requests"
              left={(props) => <List.Icon {...props} icon="alert" />}
              right={() => <Switch value={emergencyAlerts} onValueChange={setEmergencyAlerts} />}
            />
          </Card.Content>
        </Card>

        {/* App Settings */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>App Settings</Text>

            <List.Item
              title="Privacy Policy"
              left={(props) => <List.Icon {...props} icon="shield-account" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => Alert.alert("Info", "Privacy policy coming soon")}
            />
            <Divider />

            <List.Item
              title="Terms of Service"
              left={(props) => <List.Icon {...props} icon="file-document" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => Alert.alert("Info", "Terms of service coming soon")}
            />
            <Divider />

            <List.Item
              title="Help & Support"
              left={(props) => <List.Icon {...props} icon="help-circle" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => Alert.alert("Info", "Help & support coming soon")}
            />
            <Divider />

            <List.Item
              title="About"
              left={(props) => <List.Icon {...props} icon="information" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() =>
                Alert.alert("About", "Blood Donation Tracker v1.0.0\nSaving lives, one donation at a time.")
              }
            />
          </Card.Content>
        </Card>

        {/* Account Actions */}
        <Card style={styles.card}>
          <Card.Content>
            <Button mode="outlined" onPress={handleLogout} style={styles.logoutButton} textColor={theme.colors.primary}>
              Logout
            </Button>

            <Button mode="text" onPress={handleDeleteAccount} style={styles.deleteButton} textColor="#E53E3E">
              Delete Account
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Edit Dialog */}
      <Portal>
        <Dialog visible={editDialogVisible} onDismiss={() => setEditDialogVisible(false)}>
          <Dialog.Title>Edit {getFieldLabel(editField)}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label={getFieldLabel(editField)}
              value={editValue}
              onChangeText={setEditValue}
              mode="outlined"
              autoFocus
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleSaveEdit}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
    alignItems: "center",
  },
  avatar: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    marginBottom: theme.spacing.md,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    marginBottom: theme.spacing.xs,
  },
  donorId: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: theme.spacing.md,
  },
  badgeContainer: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  badgeText: {
    color: "white",
    fontWeight: "600",
    marginLeft: theme.spacing.xs,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  card: {
    marginBottom: theme.spacing.md,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  logoutButton: {
    marginBottom: theme.spacing.sm,
  },
  deleteButton: {
    marginTop: theme.spacing.sm,
  },
})

export default ProfileScreen
