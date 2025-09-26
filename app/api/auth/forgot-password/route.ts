import { NextRequest, NextResponse } from 'next/server'
import { connectDB, User } from '@/lib/db'
import jwt from 'jsonwebtoken'
import { Types } from 'mongoose'
import nodemailer from 'nodemailer'

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const user = await User.findOne({ email })
    if (!user) {
      // Don't reveal if email exists for security
      return NextResponse.json({ message: 'If the email exists, a reset link has been sent.' }, { status: 200 })
    }

    // Generate reset token
    const resetToken = jwt.sign(
      { userId: user._id as Types.ObjectId },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '1h' }
    )

    // Set expiry (1 hour from now)
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000)

    // Save to user
    user.resetToken = resetToken
    user.resetTokenExpiry = resetTokenExpiry
    await user.save()

    // Send email with nodemailer
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })

    const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset - LifeLink',
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested a password reset. Click the link below to set a new password:</p>
        <a href="${resetLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, ignore this email.</p>
      `,
    }

    await transporter.sendMail(mailOptions)
    console.log(`Reset email sent to: ${email}`)

    return NextResponse.json({ 
      message: 'If the email exists, a password reset link has been sent.' 
    })
  } catch (error) {
    console.error('Forgot password error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
