"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Brain, MapPin, Clock, TrendingUp, Sparkles } from "lucide-react"

interface AIMatchCardProps {
  match: {
    id: number
    donorId: string
    recipientId: string
    matchScore: number
    bloodType: string
    distance: string
    compatibility: string
    urgency: "critical" | "high" | "medium" | "low"
    aiConfidence: number
    predictedSuccess: number
    estimatedTime: string
    factors: string[]
  }
  onExecute: (matchId: number) => void
}

export function AIMatchCard({ match, onExecute }: AIMatchCardProps) {
  const getUrgencyVariant = (urgency: string) => {
    switch (urgency) {
      case "critical":
        return "destructive"
      case "high":
        return "secondary"
      default:
        return "outline"
    }
  }

  return (
    <Card className="border-primary/20">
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
                <Badge variant={getUrgencyVariant(match.urgency) as any}>{match.urgency.toUpperCase()}</Badge>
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
              onClick={() => onExecute(match.id)}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Execute AI Match
            </Button>
            <Button variant="outline" className="bg-transparent">
              View Details
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">Powered by AI • Confidence: {match.aiConfidence}%</div>
        </div>
      </CardContent>
    </Card>
  )
}
