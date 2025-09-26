import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { connectDB, User, Donation, Alert } from '@/lib/db.ts'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 })
    }

    const token = authHeader.substring(7)
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret')
      if (typeof decoded === 'string') {
        return NextResponse.json({ error: 'Invalid token format' }, { status: 401 })
      }
    } catch (error) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const user = await User.findById((decoded as any).userId).select('-password')
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Fetch user's donations from DB for authentic stats
    const donations = await Donation.find({ userId: user._id, status: 'Completed' }).sort({ date: -1 })
    const totalDonations = donations.length
    const livesImpacted = totalDonations * 3 // Assume 3 lives per donation

    // Calculate next eligible date: 90 days after last donation, or 90 days from join if no donations
    let nextEligible
    if (totalDonations > 0) {
      const lastDonation = donations[0].date // Most recent
      nextEligible = new Date(lastDonation.getTime() + 90 * 24 * 60 * 60 * 1000)
    } else {
      nextEligible = new Date(user.createdAt.getTime() + 90 * 24 * 60 * 60 * 1000)
    }

    const stats = {
      totalDonations,
      livesImpacted,
      nextEligible: nextEligible.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    }

    // Recent activity from donations (last 3, sorted by date desc)
    const recentDonations = await Donation.find({ userId: user._id }).sort({ date: -1 }).limit(3)
    const recentActivity = recentDonations.map((d: any) => ({
      type: "donation",
      date: d.date.toISOString().split('T')[0],
      location: d.center,
      status: d.status.toLowerCase(),
    }))

    // Mock upcoming matches (future: from real matching system)
    const upcomingMatches = [
      {
        id: 1,
        urgency: "critical",
        bloodType: user.bloodType,
        location: "2.3 miles",
        hospital: `${user.location} Medical Center`,
        time: "Next 4 hours",
      },
      { 
        id: 2, 
        urgency: "high", 
        bloodType: user.bloodType, 
        location: "5.1 miles", 
        hospital: "Nearby Hospital", 
        time: "Tomorrow" 
      },
    ]

    // Fetch recent AI alerts
    const recentAlerts = await Alert.find().sort({ timestamp: -1 }).limit(5);

    return NextResponse.json({
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        bloodType: user.bloodType,
        location: user.location,
        ...stats,
        joinDate: user.createdAt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      },
      recentActivity,
      upcomingMatches,
      recentAlerts,
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
