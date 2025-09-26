"use client"

import { useState } from "react"
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from "react-native"
import { TextInput, Button, Card, SegmentedButtons } from "react-native-paper"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../context/AuthContext"
import { theme } from "../theme/theme"

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
const ORGAN_TYPES = ["Kidney", "Liver", "Heart", "Lung", "Cornea", "Bone Marrow"]

const RegisterScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    bloodType: "O+",
    organType: "Kidney",
  })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [donationType, setDonationType] = useState("blood")

  const { register } = useAuth()

  const handleRegister = async () => {
    // Validation
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      Alert.alert("Error", "Please fill in all required fields")
      return
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Error", "Passwords do not match")
      return
    }

    if (formData.password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long")
      return
    }

    setLoading(true)

    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        bloodType: formData.bloodType,
        organType: formData.organType,
        donationType: donationType,
        isAvailable: true,
        registrationDate: new Date().toISOString(),
      }

      const result = await register(userData)

      if (result.success) {
        Alert.alert("Registration Successful!", `Welcome ${formData.name}! Your donor ID is: ${result.user.donorId}`, [
          { text: "OK" },
        ])
      } else {
        Alert.alert("Registration Failed", result.error)
      }
    } catch (error) {
      Alert.alert("Error", "An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const updateFormData = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <LinearGradient colors={[theme.colors.primary, "#FF6B6B"]} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <Ionicons name="person-add" size={50} color="white" />
            <Text style={styles.title}>Join Our Community</Text>
            <Text style={styles.subtitle}>Become a Life Saver</Text>
          </View>

          <Card style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <Text style={styles.welcomeText}>Create Account</Text>
              <Text style={styles.registerText}>Fill in your details to get started</Text>

              <TextInput
                label="Full Name *"
                value={formData.name}
                onChangeText={(value) => updateFormData("name", value)}
                mode="outlined"
                style={styles.input}
                left={<TextInput.Icon icon="account" />}
              />

              <TextInput
                label="Email *"
                value={formData.email}
                onChangeText={(value) => updateFormData("email", value)}
                mode="outlined"
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                left={<TextInput.Icon icon="email" />}
              />

              <TextInput
                label="Phone Number *"
                value={formData.phone}
                onChangeText={(value) => updateFormData("phone", value)}
                mode="outlined"
                style={styles.input}
                keyboardType="phone-pad"
                left={<TextInput.Icon icon="phone" />}
              />

              <Text style={styles.sectionTitle}>Donation Type</Text>
              <SegmentedButtons
                value={donationType}
                onValueChange={setDonationType}
                buttons={[
                  { value: "blood", label: "Blood" },
                  { value: "organ", label: "Organ" },
                  { value: "both", label: "Both" },
                ]}
                style={styles.segmentedButtons}
              />

              <Text style={styles.sectionTitle}>Blood Type</Text>
              <View style={styles.bloodTypeContainer}>
                {BLOOD_TYPES.map((type) => (
                  <Button
                    key={type}
                    mode={formData.bloodType === type ? "contained" : "outlined"}
                    onPress={() => updateFormData("bloodType", type)}
                    style={styles.bloodTypeButton}
                    compact
                  >
                    {type}
                  </Button>
                ))}
              </View>

              {(donationType === "organ" || donationType === "both") && (
                <>
                  <Text style={styles.sectionTitle}>Organ Type</Text>
                  <View style={styles.organTypeContainer}>
                    {ORGAN_TYPES.map((type) => (
                      <Button
                        key={type}
                        mode={formData.organType === type ? "contained" : "outlined"}
                        onPress={() => updateFormData("organType", type)}
                        style={styles.organTypeButton}
                        compact
                      >
                        {type}
                      </Button>
                    ))}
                  </View>
                </>
              )}

              <TextInput
                label="Password *"
                value={formData.password}
                onChangeText={(value) => updateFormData("password", value)}
                mode="outlined"
                style={styles.input}
                secureTextEntry={!showPassword}
                left={<TextInput.Icon icon="lock" />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? "eye-off" : "eye"}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
              />

              <TextInput
                label="Confirm Password *"
                value={formData.confirmPassword}
                onChangeText={(value) => updateFormData("confirmPassword", value)}
                mode="outlined"
                style={styles.input}
                secureTextEntry={!showConfirmPassword}
                left={<TextInput.Icon icon="lock-check" />}
                right={
                  <TextInput.Icon
                    icon={showConfirmPassword ? "eye-off" : "eye"}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                }
              />

              <Button
                mode="contained"
                onPress={handleRegister}
                loading={loading}
                disabled={loading}
                style={styles.registerButton}
                contentStyle={styles.buttonContent}
              >
                Create Account
              </Button>

              <View style={styles.loginContainer}>
                <Text style={styles.loginText}>Already have an account? </Text>
                <Button mode="text" onPress={() => navigation.navigate("Login")} textColor={theme.colors.primary}>
                  Sign In
                </Button>
              </View>
            </Card.Content>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: theme.spacing.md,
  },
  header: {
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
    marginTop: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 18,
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
  },
  card: {
    borderRadius: theme.borderRadius.xl,
    elevation: 8,
  },
  cardContent: {
    padding: theme.spacing.lg,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text,
    textAlign: "center",
    marginBottom: theme.spacing.xs,
  },
  registerText: {
    fontSize: 16,
    color: theme.colors.placeholder,
    textAlign: "center",
    marginBottom: theme.spacing.lg,
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  segmentedButtons: {
    marginBottom: theme.spacing.md,
  },
  bloodTypeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: theme.spacing.md,
  },
  bloodTypeButton: {
    width: "22%",
    marginBottom: theme.spacing.xs,
  },
  organTypeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: theme.spacing.md,
  },
  organTypeButton: {
    width: "48%",
    marginBottom: theme.spacing.xs,
  },
  registerButton: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  buttonContent: {
    paddingVertical: theme.spacing.xs,
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  loginText: {
    color: theme.colors.placeholder,
  },
})

export default RegisterScreen
