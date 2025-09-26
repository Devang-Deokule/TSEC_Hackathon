import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const subscription = await request.json();

    // Here you would typically save the subscription to your database
    // For now, we'll just log it and return success
    console.log('Push subscription received:', subscription);

    // In a real app, you'd store this in your database
    // await saveSubscriptionToDatabase(subscription);

    return NextResponse.json({
      success: true,
      message: 'Subscription saved successfully'
    });
  } catch (error) {
    console.error('Error saving subscription:', error);
    return NextResponse.json(
      { error: 'Failed to save subscription' },
      { status: 500 }
    );
  }
}
