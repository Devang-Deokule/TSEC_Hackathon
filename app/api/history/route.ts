import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { connectDB, User, Donation } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret') as any
    const user = await User.findById(decoded.userId).select('fullName bloodType')
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Fetch user's donations from DB
    const donations = await Donation.find({ userId: decoded.userId }).sort({ date: -1 })

    return NextResponse.json({ 
      donations,
      user: { name: user.fullName, bloodType: user.bloodType },
      message: `Found ${donations.length} donation records for ${user.fullName}`
    })

  } catch (error) {
    console.error('History API error:', error)
    return NextResponse.json({ error: 'Failed to fetch donation history' }, { status: 500 })
  }
}
