import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectDB, User, Donation } from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    const { id } = params;
    if (!id || id === 'undefined') {
      return NextResponse.json({ error: 'No donor ID provided' }, { status: 400 });
    }

    // Optional auth: If viewing own profile, full access; else public info
    const authHeader = request.headers.get('authorization');
    let currentUserId: string | null = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
        if (typeof decoded === 'object' && decoded.userId) {
          currentUserId = decoded.userId;
        }
      } catch (error) {
        // Invalid token: proceed with public view
      }
    }

    const user = await User.findById(id).select('-password -resetToken -resetTokenExpiry');
    if (!user) {
      return NextResponse.json({ error: 'Donor not found' }, { status: 404 });
    }

    // Compute stats (public for all, but sensitive info only for self)
    const donations = await Donation.find({ userId: user._id });
    const totalDonations = donations.length;
    const livesImpacted = donations.reduce((sum, d) => sum + (d.livesImpacted || 1), 0); // Assume 1 life per donation or from field

    const profile: any = {
      _id: user._id,
      fullName: user.fullName,
      bloodType: user.bloodType,
      location: user.location,
      createdAt: user.createdAt,
      totalDonations,
      livesImpacted,
    };

    // Add contact info only if viewing own profile
    if (currentUserId === user._id.toString()) {
      profile.phone = user.phone;
      profile.email = user.email;
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Public profile GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
