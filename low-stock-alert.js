const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const cron = require('node-cron');
const { connectDB, Inventory, User, Donation } = require('./lib/db');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood_donation';
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

async function sendLowStockAlert(bloodType, donors, currentUnits) {
  const mailOptions = {
    from: EMAIL_USER,
    to: donors.map(d => d.email),
    subject: `Critical Alert: Low Stock for ${bloodType} Blood Type`,
    html: `
      <h2>Urgent Blood Donation Request</h2>
      <p>Dear Donor,</p>
      <p>Our blood bank is experiencing critically low stock for <strong>${bloodType}</strong> blood type (${currentUnits} units left).</p>
      <p>Your donation could save lives! Please schedule an appointment at your nearest center as soon as possible.</p>
      <p>Thank you for your generosity.</p>
      <p>Blood Donation System</p>
    `,
  };

  let status = 'sent';
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Alert sent to ${donors.length} donors for ${bloodType}`);
  } catch (error) {
    console.error(`Failed to send alert for ${bloodType}:`, error);
    status = 'failed';
  }

  // Save alert to DB
  try {
    const newAlert = new Alert({
      bloodType,
      currentUnits,
      donorsAlerted: donors.length,
      message: `Low stock alert for ${bloodType} - ${currentUnits} units remaining`,
      status,
    });
    await newAlert.save();
    console.log(`Alert saved to DB for ${bloodType}`);
  } catch (dbError) {
    console.error(`Failed to save alert for ${bloodType}:`, dbError);
  }
}

async function findEligibleDonors(bloodType) {
  try {
    // Find donors with matching blood type
    const donors = await User.find({ bloodType, role: 'donor' }).select('fullName email phone location');

    // Filter eligible donors (no donation in last 90 days)
    const eligibleDonors = [];
    for (const donor of donors) {
      const lastDonation = await Donation.findOne({ 
        userId: donor._id, 
        status: 'Completed',
        date: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } 
      }).sort({ date: -1 });

      if (!lastDonation) {
        eligibleDonors.push(donor);
      }
    }

    return eligibleDonors;
  } catch (error) {
    console.error(`Error finding donors for ${bloodType}:`, error);
    return [];
  }
}

async function checkAndAlertLowStock() {
  try {
    await connectDB();
    console.log('Connected to MongoDB for low stock check');

    const lowInventories = await Inventory.find({ 
      currentUnits: { $lt: 30 },
      $or: [
        { lastAlertSent: { $exists: false } },
        { lastAlertSent: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } // Alert once per day
      ]
    });

    for (const inv of lowInventories) {
      console.log(`Low stock detected for ${inv.bloodType}: ${inv.currentUnits} units`);
      
      const eligibleDonors = await findEligibleDonors(inv.bloodType);
      
      if (eligibleDonors.length > 0) {
        await sendLowStockAlert(inv.bloodType, eligibleDonors, inv.currentUnits);
        inv.lastAlertSent = new Date();
        await inv.save();
      } else {
        console.log(`No eligible donors found for ${inv.bloodType}`);
      }
    }

    console.log('Low stock alert check completed');
  } catch (error) {
    console.error('Low stock alert error:', error);
  }
}

// Schedule the job to run every hour
cron.schedule('0 * * * *', () => {
  console.log('Running hourly low stock check...');
  checkAndAlertLowStock();
});

console.log('Low stock alert agent started. Monitoring every hour...');
process.on('SIGINT', () => {
  console.log('Shutting down agent...');
  process.exit(0);
});
