const dotenv = require('dotenv');
// Load env vars before requiring services
dotenv.config();

const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Reminder = require('../models/Reminder');
const User = require('../models/User');
const reminderEngine = require('../services/reminderEngine');
const testReminders = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/legalindia');
    console.log('Connected to Database.');

    // 1. Get a random citizen and lawyer
    const citizen = await User.findOne({ role: 'citizen' });
    const lawyer = await User.findOne({ role: 'lawyer' });

    if (!citizen || !lawyer) {
      console.log('Please ensure you have at least 1 citizen and 1 lawyer in your database.');
      process.exit(1);
    }
    
    // Temporarily overwrite for demonstration
    citizen.email = 'chiragsrinivas2004@gmail.com';
    citizen.phone = '+919353124141';
    await citizen.save();
    
    lawyer.email = 'lawyer_chiragsrinivas2004@gmail.com';
    lawyer.phone = '+919353124141';
    await lawyer.save();

    // 2. Clear out old test reminders
    await Reminder.deleteMany({});
    
    // 3. Create a dummy appointment exactly 24 hours from right now
    const tomorrow = new Date();
    tomorrow.setHours(tomorrow.getHours() + 24);

    const Case = require('../models/Case');
    const legalMatter = await Case.findOne({ citizenOwner: citizen._id });
    
    if (!legalMatter) {
        console.log('Ensure the citizen has a legal matter.');
        process.exit(1);
    }
    
    const testAppointment = await Appointment.create({
      lawyerId: lawyer._id,
      citizenId: citizen._id,
      legalMatterId: legalMatter._id,
      preferredDate: tomorrow,
      preferredTime: '14:00',
      confirmedDate: tomorrow,
      confirmedTime: '14:00',
      appointmentType: 'Initial Consultation',
      meetingMode: 'Online',
      status: 'Accepted',
      purpose: 'Test Reminder Automation'
    });

    console.log(`\n✅ Created Mock Appointment for exactly 24 hours from now: ${tomorrow.toLocaleString()}`);

    // 4. Force the reminder engine to run its check
    console.log('🚀 Forcing Reminder Engine to run...\n');
    await reminderEngine.checkUpcomingAppointments();

    console.log('\n✅ Engine run complete! You should see [MOCK EMAIL] and [MOCK WHATSAPP] logs above.');
    
    // Clean up
    await Appointment.findByIdAndDelete(testAppointment._id);
    console.log('🧹 Cleaned up test appointment.');
    
    // Wait 2 seconds for background email hooks to finish
    await new Promise(resolve => setTimeout(resolve, 2000));
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

testReminders();
