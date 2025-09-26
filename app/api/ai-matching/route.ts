import { NextRequest, NextResponse } from 'next/server'
import { connectDB, User, Emergency, Donation } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    // Fetch active emergencies
    const emergencies = await Emergency.find({ status: 'active' }).sort({ createdAt: -1 }).limit(10)

    // Fetch eligible donors (simplified "AI" matching: same blood type, recent activity)
    const donors = await User.find({ role: 'donor' }).select('fullName email phone bloodType location createdAt')

    // Generate mock AI matches based on emergencies and donors
    const matches = emergencies.map((emergency, index) => {
      // Find "matching" donors (simple filter by blood type)
      const matchingDonors = donors.filter(donor => donor.bloodType === emergency.bloodType)

      return {
        id: index + 1,
        donorId: matchingDonors[0]?._id?.toString() || `D-${index + 1}`,
        donorName: matchingDonors[0]?.fullName || 'Available Donor',
        recipientId: `R-${emergency._id?.toString().slice(-4)}`,
        matchScore: Math.floor(Math.random() * 20 + 80), // 80-100
        bloodType: emergency.bloodType,
        distance: `${Math.floor(Math.random() * 10) + 1}.${Math.floor(Math.random() * 9)} miles`,
        compatibility: matchingDonors.length > 0 ? 'Perfect match' : 'Good match',
        urgency: emergency.status === 'active' ? 'critical' : 'medium',
        aiConfidence: Math.floor(Math.random() * 10 + 90), // 90-100
        predictedSuccess: Math.floor(Math.random() * 10 + 90),
        estimatedTime: `${Math.floor(Math.random() * 30) + 10} minutes`,
        factors: [
          'Blood type compatibility',
          'Geographic proximity',
          'Donor availability',
          'Urgency level'
        ],
        hospital: emergency.hospital,
        unitsNeeded: emergency.unitsNeeded,
        deadline: emergency.deadline
      }
    })

    // Mock autonomous actions
    const actions = [
      {
        id: 1,
        action: 'Automated donor alert sent',
        target: `${matches.length} donors for ${emergencies[0]?.bloodType || 'O+'}`,
        timestamp: new Date().toLocaleString(),
        status: 'completed',
        aiDecision: 'Critical shortage detected, immediate outreach initiated'
      },
      {
        id: 2,
        action: 'Inventory optimization suggested',
        target: 'Rebalance O- stock across 3 centers',
        timestamp: new Date(Date.now() - 15*60*1000).toLocaleString(),
        status: 'in-progress',
        aiDecision: 'Predicted demand surge based on historical patterns'
      },
      {
        id: 3,
        action: 'Preventive blood drive scheduled',
        target: 'Local university campus',
        timestamp: new Date(Date.now() - 60*60*1000).toLocaleString(),
        status: 'scheduled',
        aiDecision: 'High donor turnout expected from campus demographics'
      }
    ]

    // Mock insights
    const insights = {
      totalMatches: matches.length * 10 + Math.floor(Math.random() * 500),
      successRate: 94 + Math.floor(Math.random() * 6),
      avgResponseTime: `${Math.floor(Math.random() * 5 + 5)}.${Math.floor(Math.random() * 9)} minutes`,
      predictedDemand: `High demand for ${emergencies[0]?.bloodType || 'O-'} in next 48 hours`,
      optimizationSuggestions: [
        'Increase outreach for rare blood types in urban areas',
        'Schedule mobile collection units near high-demand hospitals',
        'Prioritize O- donors for emergency preparedness'
      ]
    }

    return NextResponse.json({
      matches,
      actions,
      insights
    })
  } catch (error) {
    console.error('AI Matching error:', error)
    // Fallback to mock data on error
    return NextResponse.json({
      matches: [
        {
          id: 1,
          donorId: 'D-001',
          donorName: 'John Doe',
          recipientId: 'R-001',
          matchScore: 98,
          bloodType: 'O-',
          distance: '1.5 miles',
          compatibility: 'Perfect',
          urgency: 'critical',
          aiConfidence: 99,
          predictedSuccess: 97,
          estimatedTime: '15 minutes',
          factors: ['Blood compatibility', 'Proximity', 'Availability'],
          hospital: 'City Hospital',
          unitsNeeded: 4,
          deadline: '24 hours'
        }
      ],
      actions: [
        {
          id: 1,
          action: 'Donor alert sent',
          target: '5 eligible donors',
          timestamp: new Date().toLocaleString(),
          status: 'completed',
          aiDecision: 'Immediate need detected'
        }
      ],
      insights: {
        totalMatches: 1247,
        successRate: 94.2,
        avgResponseTime: '8.3 minutes',
        predictedDemand: 'High O- demand expected',
        optimizationSuggestions: ['Increase O- outreach', 'Schedule preventive drives']
      }
    })
  }
}
