import { NextRequest, NextResponse } from 'next/server'
import { connectDB, User } from '@/lib/db'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const { email, password } = await request.json()

    // Validation
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 })
    }

    // Find user
    const user = await User.findOne({ email })
    console.log('Login attempt for email:', email, 'User found:', !!user)
    if (!user) {
      console.log('No user found for email:', email)
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 })
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password)
    console.log('Password match result for user', user.email, ':', isMatch)
    if (!isMatch) {
      console.log('Password mismatch for user:', user.email)
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 })
    }

    // Create token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '7d' }
    )

    return NextResponse.json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        bloodType: user.bloodType,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
