const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

// Models
const User = require('../models/User');
const Case = require('../models/Case');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing old data...');
    await User.deleteMany();
    await Case.deleteMany();
    await Appointment.deleteMany();
    await Review.deleteMany();

    const password = 'password123';

    console.log('Creating Admin...');
    const admin = await User.create({
      fullName: 'System Admin',
      email: 'admin@legalindia.com',
      password,
      role: 'admin'
    });

    console.log('Creating Citizens...');
    const citizen1 = await User.create({
      fullName: 'Rahul Sharma',
      email: 'rahul@example.com',
      password,
      role: 'citizen'
    });
    
    const citizen2 = await User.create({
      fullName: 'Priya Patel',
      email: 'priya@example.com',
      password,
      role: 'citizen'
    });

    console.log('Creating Lawyers...');
    const lawyer1 = await User.create({
      fullName: 'Adv. Vikram Singh',
      email: 'vikram@example.com',
      password,
      role: 'lawyer',
      isVerified: true,
      isProfileComplete: true,
      barCouncilNumber: 'MAH/1234/2010',
      practiceAreas: ['Civil Law', 'Property Law', 'Family Law'],
      yearsOfExperience: 12,
      city: 'Mumbai',
      state: 'Maharashtra',
      verificationStatus: 'Approved',
      consultationFee: 1500
    });

    const lawyer2 = await User.create({
      fullName: 'Adv. Anita Desai',
      email: 'anita@example.com',
      password,
      role: 'lawyer',
      isVerified: true,
      isProfileComplete: true,
      barCouncilNumber: 'DEL/5678/2015',
      practiceAreas: ['Criminal Law', 'Cyber Law'],
      yearsOfExperience: 8,
      city: 'New Delhi',
      state: 'Delhi',
      verificationStatus: 'Approved',
      consultationFee: 2000
    });

    const lawyer3 = await User.create({
      fullName: 'Adv. Rohan Mehta',
      email: 'rohan@example.com',
      password,
      role: 'lawyer',
      isVerified: true,
      isProfileComplete: true,
      barCouncilNumber: 'GUJ/4321/2012',
      practiceAreas: ['Corporate Law', 'Tax Law'],
      yearsOfExperience: 14,
      city: 'Ahmedabad',
      state: 'Gujarat',
      verificationStatus: 'Approved',
      consultationFee: 3000
    });

    const lawyer4 = await User.create({
      fullName: 'Adv. Sneha Reddy',
      email: 'sneha@example.com',
      password,
      role: 'lawyer',
      isVerified: true,
      isProfileComplete: true,
      barCouncilNumber: 'TS/9876/2018',
      practiceAreas: ['Family Law', 'Civil Law'],
      yearsOfExperience: 6,
      city: 'Hyderabad',
      state: 'Telangana',
      verificationStatus: 'Approved',
      consultationFee: 1200
    });

    const lawyer5 = await User.create({
      fullName: 'Adv. Karthik Iyer',
      email: 'karthik@example.com',
      password,
      role: 'lawyer',
      isVerified: true,
      isProfileComplete: true,
      barCouncilNumber: 'TN/5544/2005',
      practiceAreas: ['Corporate Law', 'Property Law'],
      yearsOfExperience: 19,
      city: 'Chennai',
      state: 'Tamil Nadu',
      verificationStatus: 'Approved',
      consultationFee: 4000
    });

    const lawyer6 = await User.create({
      fullName: 'Adv. Meera Kapoor',
      email: 'meera@example.com',
      password,
      role: 'lawyer',
      isVerified: true,
      isProfileComplete: true,
      barCouncilNumber: 'PUN/2233/2019',
      practiceAreas: ['Other', 'Civil Law'],
      yearsOfExperience: 5,
      city: 'Chandigarh',
      state: 'Punjab',
      verificationStatus: 'Approved',
      consultationFee: 800
    });

    const lawyerPending = await User.create({
      fullName: 'Adv. Suresh Kumar',
      email: 'suresh@example.com',
      password,
      role: 'lawyer',
      isVerified: false,
      isProfileComplete: true,
      barCouncilNumber: 'UP/9012/2020',
      practiceAreas: ['Corporate Law'],
      yearsOfExperience: 4,
      city: 'Noida',
      state: 'Uttar Pradesh',
      verificationStatus: 'Pending',
      consultationFee: 1000
    });

    console.log('Creating Legal Matters...');
    const case1 = await Case.create({
      title: 'Property Dispute - Ancestral Land',
      description: 'Dispute over inheritance of 5 acres of agricultural land in Pune.',
      caseType: 'Property Law',
      citizenOwner: citizen1._id,
      assignedLawyer: lawyer1._id,
      status: 'In Progress'
    });

    const case2 = await Case.create({
      title: 'Cyber Fraud Investigation',
      description: 'Phishing attack resulting in loss of Rs. 50,000.',
      caseType: 'Cyber Law',
      citizenOwner: citizen2._id,
      assignedLawyer: lawyer2._id,
      status: 'Draft'
    });

    console.log('Creating Appointments...');
    const appointment1 = await Appointment.create({
      citizenId: citizen1._id,
      lawyerId: lawyer1._id,
      legalMatterId: case1._id,
      appointmentType: 'Initial Consultation',
      meetingMode: 'Online',
      preferredDate: new Date(Date.now() - 86400000),
      preferredTime: '10:00 AM',
      purpose: 'Discuss land dispute documents',
      status: 'Completed',
      confirmedDate: new Date(Date.now() - 86400000),
      confirmedTime: '10:00 AM',
      summary: 'Discussed property documents. Advised filing a partition suit.'
    });

    const appointment2 = await Appointment.create({
      citizenId: citizen2._id,
      lawyerId: lawyer2._id,
      legalMatterId: case2._id,
      appointmentType: 'General Advice',
      meetingMode: 'Phone Call',
      preferredDate: new Date(Date.now() + 86400000),
      preferredTime: '02:00 PM',
      purpose: 'Consult regarding cyber fraud steps',
      status: 'Accepted',
      confirmedDate: new Date(Date.now() + 86400000),
      confirmedTime: '02:00 PM'
    });

    console.log('Creating Reviews...');
    await Review.create({
      citizenId: citizen1._id,
      lawyerId: lawyer1._id,
      appointmentId: appointment1._id,
      legalMatterId: case1._id,
      overallRating: 5,
      communicationRating: 5,
      professionalismRating: 4,
      transparencyRating: 5,
      valueRating: 4,
      title: 'Excellent Guidance',
      description: 'Adv. Vikram was very patient and explained the entire property partition process clearly.'
    });

    console.log('Seeding Complete! 🎉');
    console.log('\nDemo Accounts (Password: password123)');
    console.log('Admin: admin@legalindia.com');
    console.log('Citizen: rahul@example.com');
    console.log('Lawyer: vikram@example.com');
    
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
