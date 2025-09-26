const { connectDB, Emergency } = require('./lib/db');

async function testEmergencyDB() {
  try {
    console.log('Connecting to DB...');
    await connectDB();
    console.log('Connected successfully.');

    console.log('Querying active emergencies...');
    const emergencies = await Emergency.find({ status: 'active' }).sort({ createdAt: -1 }).lean();
    console.log(`Found ${emergencies.length} active emergencies:`);
    console.log(emergencies);

    // Also try creating a sample if none exist
    if (emergencies.length === 0) {
      console.log('Creating sample emergency...');
      const sampleEmergency = new Emergency({
        hospital: 'Test Hospital',
        contactPhone: '123-456-7890',
        donationType: 'blood',
        bloodType: 'O+',
        patientAge: 45,
        unitsNeeded: 2,
        deadline: '1hour',
        reason: 'Test emergency for blood donation',
        location: 'Test City, Test State',
        status: 'active',
      });
      await sampleEmergency.save();
      console.log('Sample emergency created.');
    }
  } catch (error) {
    console.error('Error:', error);
    if (error.message) {
      console.error('Error message:', error.message);
    }
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
  } finally {
    process.exit(0);
  }
}

testEmergencyDB();
