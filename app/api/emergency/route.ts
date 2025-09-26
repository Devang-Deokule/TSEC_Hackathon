import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { connectDB, User, Emergency } from '@/lib/db'

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

export async function GET() {
  try {
    await connectDB()

    const emergencies = await Emergency.find({ status: 'active' }).sort({ createdAt: -1 }).lean()

    return NextResponse.json({ 
      emergencies,
      message: `Found ${emergencies.length} active emergencies`
    })

  } catch (error) {
    console.error('Emergency GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch emergencies' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const { action, emergencyId, ...data } = body

    if (action === 'request') {
      // Create emergency
      const emergency = new Emergency({
        hospital: data.hospital,
        contactPhone: data.contactPhone,
        donationType: data.donationType,
        bloodType: data.donationType === 'blood' ? data.bloodType : undefined,
        organType: data.donationType === 'organ' ? data.organType : undefined,
        patientAge: data.patientAge,
        unitsNeeded: data.donationType === 'blood' ? data.unitsNeeded : undefined,
        deadline: data.deadline,
        reason: data.reason,
        location: data.location,
        status: 'active',
      })
      await emergency.save()

      // Notify compatible donors
      let query: any = { location: { $regex: data.location.split(',')[0], $options: 'i' } } // Partial location match
      if (data.donationType === 'blood' && data.bloodType) {
        query.bloodType = data.bloodType
      }
      const compatibleUsers = await User.find(query).select('email fullName phone').lean()

      const notificationMessage = `Emergency Alert: Very limited amount of ${data.bloodType || data.organType} ${data.donationType} left at ${data.hospital}. Please go there and donate immediately. Contact: ${data.contactPhone}. Reason: ${data.reason}. Location: ${data.location}.`

      for (const user of compatibleUsers) {
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: user.email,
          subject: 'URGENT: Blood/Organ Donation Emergency - LifeLink',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
              <h2 style="color: #dc3545; text-align: center;">🚨 EMERGENCY DONATION ALERT 🚨</h2>
              <div style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0;">
                <p><strong>Critical Alert:</strong> Very limited amount of ${data.bloodType || data.organType} ${data.donationType} available at ${data.hospital}!</p>
                <p><strong>Patient:</strong> ${data.patientAge} years old - ${data.reason}</p>
                <p><strong>Units Needed:</strong> ${data.unitsNeeded || 'Immediate response required'}</p>
                <p><strong>Deadline:</strong> ${data.deadline}</p>
              </div>
              <p>Dear ${user.fullName},</p>
              <p>Your help is urgently needed! Please go to ${data.hospital} immediately to donate.</p>
              <p><strong>Location:</strong> ${data.location}</p>
              <p><strong>Contact:</strong> ${data.contactPhone}</p>
              <hr style="margin: 20px 0;">
              <p style="color: #6c757d; font-size: 12px;">This is an automated emergency alert from LifeLink Blood Donation App. Reply to confirm your response.</p>
            </div>
          `,
        }

        try {
          await transporter.sendMail(mailOptions)
          console.log(`Emergency notification sent to ${user.email}`)
        } catch (emailError) {
          console.error(`Failed to send email to ${user.email}:`, emailError)
          // Log for now, or use other notification method
        }
      }

      console.log(`Emergency created: ${emergency._id}. Notified ${compatibleUsers.length} compatible donors.`)

      return NextResponse.json({ 
        message: 'Emergency request submitted successfully. Alert sent to compatible donors.',
        emergency: { id: emergency._id, ...emergency.toObject() }
      })

    } else if (action === 'respond') {
      if (!emergencyId) {
        return NextResponse.json({ error: 'Emergency ID required' }, { status: 400 })
      }

      const emergency = await Emergency.findById(emergencyId)
      if (!emergency) {
        return NextResponse.json({ error: 'Emergency not found' }, { status: 404 })
      }

      emergency.respondersCount += 1
      await emergency.save()

      return NextResponse.json({ 
        message: 'Response recorded successfully.',
        respondersCount: emergency.respondersCount
      })

    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

  } catch (error) {
    console.error('Emergency POST error:', error)
    const nodemailerError = error as any
    if (nodemailerError.code === 'EAUTH') {
      return NextResponse.json({ error: 'Email authentication failed. Check EMAIL_USER and EMAIL_PASS in .env' }, { status: 500 })
    }
    return NextResponse.json({ error: 'Failed to process emergency request' }, { status: 500 })
  }
}
