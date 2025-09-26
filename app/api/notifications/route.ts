import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectDB, Alert, Emergency, Inventory, User } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
      if (typeof decoded === 'string') {
        return NextResponse.json({ error: 'Invalid token format' }, { status: 401 });
      }
    } catch (error) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const user = await User.findById((decoded as any).userId).select('bloodType location _id');
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch user-specific alerts
    const alerts = await Alert.find({ userId: user._id }).sort({ timestamp: -1 }).limit(10);

    // Fetch hospital response statuses from emergencies where user is a responder
    const userEmergencies = await Emergency.find({ responders: user._id }).select('hospital status hospitalResponse location bloodType unitsNeeded');
    const hospitalStatuses = userEmergencies.map((emergency) => ({
      type: 'hospital_response',
      message: `${emergency.hospital} ${emergency.hospitalResponse?.status || 'pending'} your response for ${emergency.bloodType} request`,
      status: emergency.hospitalResponse?.status || 'pending',
      priority: emergency.status === 'active' ? 'high' : 'low',
      location: {
        name: emergency.hospital,
        distance: 'N/A' // Can calculate based on user location
      },
      timestamp: emergency.hospitalResponse?.timestamp || emergency.createdAt,
      read: false
    }));

    // Fetch high-need locations: Low inventory + active emergencies matching user blood type
    const lowInventory = await Inventory.find({ bloodType: user.bloodType, currentUnits: { $lt: 30 } }).limit(3);
    const activeEmergencies = await Emergency.find({ 
      bloodType: user.bloodType, 
      status: 'active', 
      donationType: 'blood' 
    }).limit(3);

    const highNeeds = [
      ...lowInventory.map((inv) => ({
        type: 'high_demand',
        message: `${user.bloodType} low stock at inventory - ${inv.currentUnits} units left`,
        status: 'sent',
        priority: 'high',
        location: { name: 'Blood Bank', distance: 'Local' },
        timestamp: inv.lastUpdated,
        read: false
      })),
      ...activeEmergencies.map((em) => ({
        type: 'high_demand',
        message: `${user.bloodType} needed at ${em.hospital} (${em.unitsNeeded} units)`,
        status: 'active',
        priority: 'high',
        location: { 
          name: em.hospital, 
          distance: 'Calculate distance' // Placeholder; implement Haversine if needed
        },
        timestamp: em.createdAt,
        read: false
      }))
    ];

    const notifications = [...alerts, ...hospitalStatuses, ...highNeeds]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 20);

    // Mark as read if needed (could add PATCH for this)

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('Notifications error:', error);
    return NextResponse.json({ error: 'Internal server error', notifications: [] }, { status: 500 });
  }
}
