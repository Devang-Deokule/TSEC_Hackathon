import { NextRequest, NextResponse } from 'next/server'

const mockCenters = [
  {
    id: 1,
    name: "Lilavati Hospital Blood Bank",
    address: "A-791, Bandra Reclamation, Bandra West, Mumbai, Maharashtra 400050",
    phone: "+91 22 2656 8000",
    distance: "3.2 km",
    lat: 19.0622,
    lng: 72.8371,
    rating: 4.5,
    hours: "Mon-Sat: 9AM-6PM",
  },
  {
    id: 2,
    name: "Nair Hospital Blood Bank",
    address: "Dr A L Nair Marg, Mumbai Central, Mumbai, Maharashtra 400008",
    phone: "+91 22 2302 7000",
    distance: "5.1 km",
    lat: 19.0785,
    lng: 72.8282,
    rating: 4.2,
    hours: "24/7 Emergency",
  },
  {
    id: 3,
    name: "KEM Hospital Blood Centre",
    address: "Acharya Donde Marg, Parel, Mumbai, Maharashtra 400012",
    phone: "+91 22 2410 7000",
    distance: "4.8 km",
    lat: 19.0723,
    lng: 72.8324,
    rating: 4.7,
    hours: "Mon-Fri: 8AM-5PM, Sat: 8AM-1PM",
  },
  {
    id: 4,
    name: "Jaslok Hospital Blood Bank",
    address: "15, Dr G Deshmukh Marg, Pedder Road, Mumbai, Maharashtra 400026",
    phone: "+91 22 2357 2501",
    distance: "6.5 km",
    lat: 19.0700,
    lng: 72.8195,
    rating: 4.3,
    hours: "Mon-Sat: 10AM-4PM",
  },
  {
    id: 5,
    name: "Breach Candy Hospital Blood Bank",
    address: "60, Bhulabhai Desai Rd, Cumballa Hill, Mumbai, Maharashtra 400026",
    phone: "+91 22 2367 7888",
    distance: "7.2 km",
    lat: 19.0680,
    lng: 72.8160,
    rating: 4.6,
    hours: "Mon-Sat: 9AM-5PM",
  },
]

export async function GET(request: NextRequest) {
  try {
    // In real app, get user's location from auth token or geolocation
    // For now, return all mock centers (filter by location in future)
    const { searchParams } = new URL(request.url)
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    const location = searchParams.get('location') || 'Mumbai'

    let centers = mockCenters

    // Mock distance calculation if lat/lng provided
    if (lat && lng) {
      // Simple mock - in real, use Haversine formula
      centers = centers.map(center => ({
        ...center,
        distance: `${Math.floor(Math.random() * 10) + 1}.${Math.floor(Math.random() * 9)} km`,
      }))
    }

    return NextResponse.json({ centers, location })
  } catch (error) {
    console.error('Centers API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
