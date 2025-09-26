import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tab = searchParams.get('tab') || 'available'
    const searchQuery = searchParams.get('search') || ''
    const urgency = searchParams.get('urgency') || 'all'
    const distance = searchParams.get('distance') || 'all'

    // Mock data for available matches
    let availableMatches = [
      {
        id: 1,
        type: "blood",
        bloodType: "O-",
        urgency: "critical",
        hospital: "UCSF Medical Center",
        location: "San Francisco, CA",
        distance: "2.3 miles",
        timePosted: "15 minutes ago",
        deadline: "Next 4 hours",
        patientAge: "45",
        reason: "Emergency surgery",
        unitsNeeded: 3,
        matchScore: 98,
      },
      {
        id: 2,
        type: "blood",
        bloodType: "O-",
        urgency: "high",
        hospital: "Stanford Health Care",
        location: "Palo Alto, CA",
        distance: "5.1 miles",
        timePosted: "1 hour ago",
        deadline: "Tomorrow 8 AM",
        patientAge: "28",
        reason: "Scheduled surgery",
        unitsNeeded: 2,
        matchScore: 95,
      },
      {
        id: 3,
        type: "organ",
        organType: "Kidney",
        urgency: "medium",
        hospital: "California Pacific Medical Center",
        location: "San Francisco, CA",
        distance: "3.7 miles",
        timePosted: "3 hours ago",
        deadline: "This week",
        patientAge: "52",
        reason: "Kidney failure",
        matchScore: 87,
      },
    ]

    // Filter logic (mock)
    if (searchQuery) {
      availableMatches = availableMatches.filter(match =>
        match.hospital.toLowerCase().includes(searchQuery.toLowerCase()) ||
        match.location.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (urgency !== 'all') {
      availableMatches = availableMatches.filter(match => match.urgency === urgency)
    }

    if (distance !== 'all') {
      availableMatches = availableMatches.filter(match => parseFloat(match.distance) <= parseFloat(distance))
    }

    // Mock data for my matches
    const myMatches = [
      {
        id: 4,
        type: "blood",
        bloodType: "O-",
        status: "confirmed",
        hospital: "SF General Hospital",
        scheduledDate: "2025-01-15",
        scheduledTime: "10:00 AM",
        patientAge: "34",
        reason: "Cancer treatment",
      },
      {
        id: 5,
        type: "blood",
        bloodType: "O-",
        status: "pending",
        hospital: "UCSF Medical Center",
        requestDate: "2024-12-28",
        patientAge: "67",
        reason: "Heart surgery",
      },
    ]

    if (tab === 'available') {
      return NextResponse.json({ matches: availableMatches })
    } else {
      return NextResponse.json({ matches: myMatches })
    }
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { matchId, action } = await request.json()

    // Mock respond action
    if (action === 'respond') {
      return NextResponse.json({ success: true, message: `Responded to match ${matchId}` })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
