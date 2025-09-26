import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const subscription = await request.json();

    // Here you would typically remove the subscription from your database
    console.log('Push unsubscription received:', subscription);

    // In a real app, you'd remove this from your database
    // await removeSubscriptionFromDatabase(subscription);

    return NextResponse.json({
      success: true,
      message: 'Unsubscription processed successfully'
    });
  } catch (error) {
    console.error('Error processing unsubscription:', error);
    return NextResponse.json(
      { error: 'Failed to process unsubscription' },
      { status: 500 }
    );
  }
}
