import { NextRequest, NextResponse } from 'next/server'
import { connectDB, User } from '@/lib/db'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const { fullName, email, phone, bloodType, dateOfBirth, location, password, confirmPassword } = await request.json()

    console.log('Checking for existing user with email:', email);

    // Validation
    if (!fullName || !email || !phone || !bloodType || !dateOfBirth || !location || !password || !confirmPassword) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 })
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
    }

    // Check if user exists
    const existingUser = await User.findOne({ email })
    console.log('Existing user found:', existingUser ? 'Yes' : 'No');
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 })
    }

    // Hash password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // Parse dateOfBirth to Date object
    const parsedDateOfBirth = new Date(dateOfBirth);
    if (isNaN(parsedDateOfBirth.getTime())) {
      return NextResponse.json({ error: 'Invalid date of birth' }, { status: 400 });
    }

    console.log('Saving new user:', { fullName, email });

    // Create user
    const user = new User({
      fullName,
      email,
      phone,
      bloodType,
      dateOfBirth: parsedDateOfBirth,
      location,
      password: hashedPassword,
    })

    await user.save()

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
      },
      message: 'Registration successful',
    })
  } catch (error) {
    console.error('Registration save error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
