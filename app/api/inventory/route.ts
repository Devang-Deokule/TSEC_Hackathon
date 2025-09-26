import { NextRequest, NextResponse } from 'next/server'
import { connectDB, Inventory } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'blood'
    const bloodType = searchParams.get('bloodType') || 'all'
    const status = searchParams.get('status') || 'all'

    // Mock recent activity (can be expanded to DB later)
    const recentActivity = [
      { type: "received", bloodType: "O-", units: 5, time: "2 hours ago", donor: "Emergency Collection" },
      { type: "used", bloodType: "A+", units: 3, time: "4 hours ago", reason: "Surgery - Room 204" },
      { type: "expired", bloodType: "B-", units: 2, time: "6 hours ago", reason: "Expiry Date Reached" },
      { type: "received", bloodType: "O+", units: 8, time: "8 hours ago", donor: "Blood Drive - Downtown" },
    ]

    if (type === 'organ') {
      // Mock organ inventory (expand to DB if needed)
      const organInventory = [
        {
          type: "Heart",
          available: 2,
          pending: 5,
          matched: 3,
          avgWaitTime: "45 days",
          status: "critical",
        },
        {
          type: "Kidney",
          available: 8,
          pending: 12,
          matched: 6,
          avgWaitTime: "2.5 years",
          status: "low",
        },
        {
          type: "Liver",
          available: 4,
          pending: 8,
          matched: 2,
          avgWaitTime: "6 months",
          status: "good",
        },
        {
          type: "Lung",
          available: 1,
          pending: 6,
          matched: 2,
          avgWaitTime: "8 months",
          status: "critical",
        },
      ]
      return NextResponse.json({ inventory: organInventory, recentActivity })
    }

    // For blood, fetch from DB
    let inventory = await Inventory.find({}).sort({ bloodType: 1 })

    // Compute status
    inventory = inventory.map(item => ({
      ...item.toObject(),
      status: item.currentUnits < 30 ? 'critical' : (item.currentUnits < item.minimumThreshold ? 'low' : 'good'),
      lastUpdated: new Date().toLocaleString(),
      // Mock expiryDates for now
      expiryDates: [
        { date: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0], units: Math.floor(item.currentUnits * 0.3) },
        { date: new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0], units: Math.floor(item.currentUnits * 0.5) },
      ],
    }))

    // Filter
    if (bloodType !== 'all') {
      inventory = inventory.filter(item => item.bloodType === bloodType)
    }

    if (status !== 'all') {
      inventory = inventory.filter(item => item.status === status)
    }

    return NextResponse.json({ inventory, recentActivity })
  } catch (error) {
    console.error('Inventory GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const { action, bloodType, units } = await request.json()

    if (!bloodType || !units || !action || !['add', 'use'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action, bloodType, or units' }, { status: 400 })
    }

    const numUnits = parseInt(units)
    if (isNaN(numUnits) || numUnits <= 0) {
      return NextResponse.json({ error: 'Units must be a positive number' }, { status: 400 })
    }

    let inventory = await Inventory.findOne({ bloodType })
    if (!inventory) {
      return NextResponse.json({ error: 'Blood type not found' }, { status: 404 })
    }

    if (action === 'add') {
      inventory.currentUnits += numUnits
    } else if (action === 'use') {
      if (inventory.currentUnits < numUnits) {
        return NextResponse.json({ error: 'Insufficient units' }, { status: 400 })
      }
      inventory.currentUnits -= numUnits
    }

    inventory.lastUpdated = new Date()
    await inventory.save()

    return NextResponse.json({ 
      success: true, 
      message: `${action === 'add' ? 'Added' : 'Used'} ${numUnits} units of ${bloodType}. New total: ${inventory.currentUnits}`,
      inventory: inventory
    })
  } catch (error) {
    console.error('Inventory POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
