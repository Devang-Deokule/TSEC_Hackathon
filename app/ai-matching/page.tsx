"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Brain,
  Zap,
  TrendingUp,
  Activity,
  MapPin,
  Clock,
  ArrowLeft,
  BarChart3,
  Target,
  Sparkles,
  Bot,
  CheckCircle,
  AlertTriangle,
} from "lucide-react"
import Link from "next/link"

interface AIMatch {
  id: number;
  donorId: string;
  donorName: string;
  recipientId: string;
  matchScore: number;
  bloodType: string;
  distance: string;
  compatibility: string;
  urgency: string;
  aiConfidence: number;
  predictedSuccess: number;
  estimatedTime: string;
  factors: string[];
  hospital: string;
  unitsNeeded: number;
  deadline: string;
}

interface AutonomousAction {
  id: number;
  action: string;
  target: string;
  timestamp: string;
  status: string;
  aiDecision: string;
}

export default function AIMatchingPage() {
  const router = useRouter()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisComplete, setAnalysisComplete] = useState(false)
  const [matchingProgress, setMatchingProgress] = useState(0)
  const [aiMatches, setAiMatches] = useState<AIMatch[]>([])
  const [autonomousActions, setAutonomousActions] = useState<AutonomousAction[]>([])
  const [aiInsights, setAiInsights] = useState({
    totalMatches: 0,
    successRate: 0,
    avgResponseTime: "",
    predictedDemand: "",
    optimizationSuggestions: [],
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleExecuteMatch = (match: AIMatch) => {
    // Placeholder for executing the match (e.g., send alert, schedule donation)
    alert(`Executing AI Match ${match.id}: Notifying donor ${match.donorName || match.donorId} for ${match.bloodType} at ${match.hospital}. Estimated arrival: ${match.estimatedTime}. Match executed successfully! (Units needed: ${match.unitsNeeded}, Deadline: ${match.deadline})`)
    // Future: Call API to save match, send email, update status
  }

  const handleViewDetails = (match: AIMatch) => {
    router.push(`/matches/${match.id}`)
  }

  // Simulate AI analysis progress
  useEffect(() => {
    if (isAnalyzing) {
      const interval = setInterval(() => {
        setMatchingProgress((prev) => {
          if (prev >= 100) {
            setIsAnalyzing(false)
            setAnalysisComplete(true)
            clearInterval(interval)
            return 100
          }
          return prev + Math.random() * 15
        })
      }, 500)
      return () => clearInterval(interval)
    }
  }, [isAnalyzing])

  // Fallback mock data
  const fallbackAiInsights = {
    totalMatches: 1247,
    successRate: 94.2,
    avgResponseTime: "8.3 minutes",
    predictedDemand: "High O- demand expected in next 48 hours",
    optimizationSuggestions: [
      "Increase O- donor outreach in downtown area",
      "Schedule preventive collections at Stanford campus",
      "Alert nearby hospitals about potential shortage",
    ],
  }

  const fallbackAiMatches = [
    {
      id: 1,
      donorId: "D-2847",
      donorName: "John Doe",
      recipientId: "R-1923",
      matchScore: 98.7,
      bloodType: "O-",
      distance: "1.2 miles",
      compatibility: "Perfect match",
      urgency: "critical",
      aiConfidence: 99.2,
      predictedSuccess: 97.8,
      estimatedTime: "12 minutes",
      factors: ["Blood type compatibility", "Geographic proximity", "Donor availability", "Historical success rate"],
      hospital: "Stanford Medical Center",
      unitsNeeded: 4,
      deadline: "Next 2 hours",
    },
    {
      id: 2,
      donorId: "D-3921",
      donorName: "Jane Smith",
      recipientId: "R-2847",
      matchScore: 95.4,
      bloodType: "A+",
      distance: "2.8 miles",
      compatibility: "Excellent match",
      urgency: "high",
      aiConfidence: 96.7,
      predictedSuccess: 94.2,
      estimatedTime: "18 minutes",
      factors: ["Blood type compatibility", "Donor history", "Traffic conditions", "Hospital capacity"],
      hospital: "UCSF Medical Center",
      unitsNeeded: 2,
      deadline: "Next 4 hours",
    },
    {
      id: 3,
      donorId: "D-1847",
      donorName: "Mike Johnson",
      recipientId: "R-3921",
      matchScore: 92.1,
      bloodType: "B-",
      distance: "4.1 miles",
      compatibility: "Very good match",
      urgency: "medium",
      aiConfidence: 93.8,
      predictedSuccess: 91.5,
      estimatedTime: "25 minutes",
      factors: ["Rare blood type", "Donor reliability", "Weather conditions", "Alternative options"],
      hospital: "Kaiser Permanente",
      unitsNeeded: 3,
      deadline: "Next 6 hours",
    },
  ]

  const fallbackAutonomousActions = [
    {
      id: 1,
      action: "Automated donor alert sent",
      target: "15 O- donors within 5 miles",
      timestamp: "2 minutes ago",
      status: "completed",
      aiDecision: "Critical shortage detected, immediate action required",
    },
    {
      id: 2,
      action: "Inventory rebalancing initiated",
      target: "Transfer 8 units A+ from UCSF to Stanford",
      timestamp: "15 minutes ago",
      status: "in-progress",
      aiDecision: "Predicted demand surge at Stanford Medical",
    },
    {
      id: 3,
      action: "Preventive collection scheduled",
      target: "Blood drive at SF State University",
      timestamp: "1 hour ago",
      status: "scheduled",
      aiDecision: "Historical data shows high donation rates on campus",
    },
  ]

  // Computed current data (API data or fallback)
  const currentAiInsights = aiInsights.totalMatches > 0 ? aiInsights : fallbackAiInsights
  const currentAiMatches = aiMatches.length > 0 ? aiMatches : fallbackAiMatches
  const currentAutonomousActions = autonomousActions.length > 0 ? autonomousActions : fallbackAutonomousActions

  useEffect(() => {
    const fetchAIMatching = async () => {
      setLoading(true)
      setError("")

      try {
        const response = await fetch("/api/ai-matching")

        if (response.ok) {
          const data = await response.json()
          setAiMatches(data.matches)
          setAutonomousActions(data.actions)
          setAiInsights(data.insights)
        } else {
          setError("Failed to load AI matching data")
        }
      } catch (err) {
        setError("Network error")
      } finally {
        setLoading(false)
      }
    }

    fetchAIMatching()
  }, [])

  const handleStartAnalysis = () => {
    setIsAnalyzing(true)
    setAnalysisComplete(false)
    setMatchingProgress(0)
  }

  return (
      <div className="min-h-screen bg-gradient-to-br from-background via-blue-50/50 to-indigo-50/50">
        {/* Navigation */}
        <nav className="border-b border-border/50 bg-card/80 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="hover:bg-primary/5 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Dashboard
                  </Button>
                </Link>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
                    <Brain className="w-6 h-6 text-primary-foreground animate-pulse" />
                  </div>
                  <span className="text-2xl font-bold bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent">AI Matching System</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-gradient-to-r from-primary/10 to-indigo-500/10 text-primary border-primary/20">
                  <Bot className="w-4 h-4 mr-1" />
                  AI Active
                </Badge>
                <Link href="/emergency">
                  <Button variant="destructive" className="emergency-pulse shadow-lg hover:shadow-xl transition-shadow">
                    <Zap className="w-4 h-4 mr-2 animate-bounce" />
                    Emergency SOS
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="container mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-gradient-to-r from-primary/20 to-indigo-500/20 rounded-full border border-primary/30">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="font-semibold text-primary">AI-Powered Intelligence</span>
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
              Smart Donor Matching
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Harness advanced machine learning algorithms to connect donors with recipients in real-time, optimizing for compatibility, location, and urgency to save lives faster.
            </p>
          </div>

        {/* Loading/Error States */}
        {loading && (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading AI matching data...</p>
          </div>
        )}

        {error && (
          <Alert className="mb-8 border-destructive bg-destructive/10">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-destructive">{error}</AlertDescription>
          </Alert>
        )}

        {/* AI Status Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className="border-0 bg-gradient-to-br from-primary/5 to-indigo-500/5 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">AI Matches Today</p>
                  <p className="text-2xl font-bold text-primary">{currentAiInsights.totalMatches}</p>
                </div>
                <Zap className="w-8 h-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-success/5 to-green-500/5 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 border-success/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Success Rate</p>
                  <p className="text-2xl font-bold text-success">{currentAiInsights.successRate}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-success/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-secondary/5 to-orange-500/5 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 border-secondary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Avg Response</p>
                  <p className="text-2xl font-bold text-secondary">{currentAiInsights.avgResponseTime}</p>
                </div>
                <Clock className="w-8 h-8 text-secondary/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-destructive/5 to-red-500/5 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 border-destructive/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Demand Alert</p>
                  <p className="text-2xl font-bold text-destructive">High</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-destructive/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Analysis Section */}
        <Card className="mb-8 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Real-Time AI Analysis
            </CardTitle>
            <CardDescription>
              Advanced machine learning algorithms continuously analyze donation patterns and optimize matching
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isAnalyzing && !analysisComplete && (
              <div className="text-center py-8">
                <Brain className="w-16 h-16 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Ready to Analyze</h3>
                <p className="text-muted-foreground mb-4">
                  Run comprehensive AI analysis to optimize current matching and predict future needs
                </p>
                <Button onClick={handleStartAnalysis} className="bg-primary hover:bg-primary/90">
                  <Brain className="w-4 h-4 mr-2" />
                  Start AI Analysis
                </Button>
              </div>
            )}

            {isAnalyzing && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-primary animate-pulse" />
                </div>
                <h3 className="text-lg font-semibold mb-2">AI Analysis in Progress</h3>
                <p className="text-muted-foreground mb-4">
                  Processing donor data, recipient needs, and optimization patterns...
                </p>
                <div className="max-w-md mx-auto">
                  <Progress value={matchingProgress} className="h-2 mb-2" />
                  <p className="text-sm text-muted-foreground">{Math.round(matchingProgress)}% Complete</p>
                </div>
              </div>
            )}

            {analysisComplete && (
              <div className="space-y-4">
                <Alert className="border-success bg-success/10">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <AlertDescription className="text-success">
                    AI analysis complete! Found 23 new optimal matches and 3 critical optimization opportunities.
                  </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Predictive Insights</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-orange-500" />
                          <span className="text-sm">{currentAiInsights.predictedDemand}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Based on historical patterns and current trends
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Optimization Suggestions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {currentAiInsights.optimizationSuggestions.map((suggestion, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                            <span className="text-sm">{suggestion}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="matches" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-lg">
            <TabsTrigger value="matches">AI Matches</TabsTrigger>
            <TabsTrigger value="autonomous">Autonomous Actions</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="matches" className="space-y-6">
            <div className="space-y-4">
              {currentAiMatches.map((match) => (
                <Card key={match.id} className="border-primary/20">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                          <Brain className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg">
                              {match.bloodType} Match - {match.compatibility}
                            </h3>
                            <Badge
                              variant={
                                match.urgency === "critical"
                                  ? "destructive"
                                  : match.urgency === "high"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {match.urgency.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">
                            Donor {match.donorId} → Recipient {match.recipientId}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary mb-1">{match.matchScore}%</div>
                        <div className="text-sm text-muted-foreground">Match Score</div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span>Distance: {match.distance}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span>Est. Time: {match.estimatedTime}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Brain className="w-4 h-4 text-muted-foreground" />
                          <span>AI Confidence: {match.aiConfidence}%</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <TrendingUp className="w-4 h-4 text-muted-foreground" />
                          <span>Success Probability: {match.predictedSuccess}%</span>
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground">Key Factors:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {match.factors.slice(0, 2).map((factor, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {factor}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant={match.urgency === "critical" ? "destructive" : "default"}
                          className="bg-primary hover:bg-primary/90"
                          onClick={() => handleExecuteMatch(match)}
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          Execute AI Match
                        </Button>
                        <Button variant="outline" className="bg-transparent" onClick={() => handleViewDetails(match)}>
                          View Details
                        </Button>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Powered by AI • Confidence: {match.aiConfidence}%
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="autonomous" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Autonomous AI Actions</CardTitle>
                <CardDescription>
                  AI system automatically performs optimizations and responds to critical situations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {currentAutonomousActions.map((action) => (
                    <div key={action.id} className="flex items-start gap-4 p-4 bg-muted/20 rounded-lg">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          action.status === "completed"
                            ? "bg-success/20"
                            : action.status === "in-progress"
                              ? "bg-primary/20"
                              : "bg-orange-500/20"
                        }`}
                      >
                        {action.status === "completed" && <CheckCircle className="w-5 h-5 text-success" />}
                        {action.status === "in-progress" && <Activity className="w-5 h-5 text-primary animate-pulse" />}
                        {action.status === "scheduled" && <Clock className="w-5 h-5 text-orange-500" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{action.action}</span>
                          <Badge
                            variant={
                              action.status === "completed"
                                ? "default"
                                : action.status === "in-progress"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {action.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{action.target}</p>
                        <div className="text-xs text-muted-foreground">
                          <span className="font-medium">AI Decision:</span> {action.aiDecision}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">{action.timestamp}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Match Accuracy</span>
                        <span>94.2%</span>
                      </div>
                      <Progress value={94.2} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Response Time</span>
                        <span>8.3 min avg</span>
                      </div>
                      <Progress value={85} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Donor Satisfaction</span>
                        <span>96.7%</span>
                      </div>
                      <Progress value={96.7} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    AI Learning Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2">2.4M</div>
                    <div className="text-sm text-muted-foreground">Data Points Processed</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Model Accuracy</span>
                      <span className="text-success">↑ 2.3%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Prediction Speed</span>
                      <span className="text-success">↑ 15%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>False Positives</span>
                      <span className="text-success">↓ 0.8%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
