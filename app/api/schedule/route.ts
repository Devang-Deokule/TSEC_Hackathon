import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { connectDB, User, Appointment } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret') as any
    const user = await User.findById(decoded.userId).select('email fullName')
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { date, time, centerId, notes } = await request.json()

    // Save appointment to DB
    const appointment = new Appointment({
      userId: decoded.userId,
      date: new Date(date),
      time,
      centerId,
      notes,
      status: 'Scheduled'
    })
    await appointment.save()

    // TODO: Implement email sending once .env credentials are configured (Gmail app password required for SMTP)
    // For now, log for verification
    console.log(`Appointment scheduled for ${user.fullName} (${user.email}): Date ${date}, Time ${time}, Center ${centerId}, Notes: ${notes || 'None'}`)

    return NextResponse.json({ 
      message: 'Appointment scheduled successfully. We will inform you shortly via your mobile number or email address.',
      appointment: { 
        id: appointment._id.toString(),
        date, 
        time, 
        centerId, 
        notes,
        status: 'Scheduled'
      }
    })

  } catch (error) {
    console.error('Schedule error:', error)
    return NextResponse.json({ error: 'Failed to schedule appointment' }, { status: 500 })
  }
}
