const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Case = require('./models/Case');
const Document = require('./models/Document');
const CourtOrder = require('./models/CourtOrder');
const Appointment = require('./models/Appointment');
const Review = require('./models/Review');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected: ' + conn.connection.host);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing old data (Clean Slate)...');
    await User.deleteMany();
    await Case.deleteMany();
    await Document.deleteMany();
    await CourtOrder.deleteMany();
    await Appointment.deleteMany();
    await Review.deleteMany();

    const password = 'password123';

    console.log('Creating Admin...');
    await User.create({
      fullName: 'System Admin',
      email: 'admin@legalindia.com',
      password,
      role: 'admin'
    });

    console.log('Creating Citizens...');
    const mainCitizen = await User.create({
      fullName: 'S. Chiragvendra',
      email: 'chirag@example.com',
      password,
      role: 'citizen'
    });
    
    const demo1 = await User.create({
      fullName: 'Rahul Sharma',
      email: 'rahul@example.com',
      password,
      role: 'citizen'
    });

    const demo2 = await User.create({
      fullName: 'Priya Patel',
      email: 'priya@example.com',
      password,
      role: 'citizen'
    });

    const citizens = [mainCitizen, demo1, demo2];

    console.log('Creating Lawyers...');
    const lawyer1 = await User.create({
      fullName: 'Adv. Santosh Kankale',
      email: 'santosh@example.com',
      password,
      role: 'lawyer',
      isVerified: true,
      isProfileComplete: true,
      barCouncilNumber: 'KAR/4521/2005',
      practiceAreas: ['Consumer Law', 'Civil Law', 'Corporate Law'],
      yearsOfExperience: 20,
      city: 'Bengaluru',
      state: 'Karnataka',
      verificationStatus: 'Approved',
      consultationFee: 2500,
      rating: 4.8,
      reviewsCount: 12,
      biography: 'Advocate Santosh Kankale is a seasoned legal professional with over two decades of experience in the High Court of Karnataka and various Consumer Forums. He specializes in drafting, civil litigation, and corporate compliance.\n\nHe has successfully represented clients in over 500+ cases and is known for his pragmatic and client-centric approach to dispute resolution.',
      education: 'B.A. LL.B (Hons.), National Law School of India University (NLSIU), Bengaluru (2005)\nLL.M in Corporate Law, Symbiosis Law School, Pune (2007)',
      officeAddress: 'Chambers #402, Justice Tower,\nResidency Road,\nBengaluru, Karnataka - 560025',
      availabilityStatus: true
    });

    const lawyer2 = await User.create({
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
      consultationFee: 1500,
      rating: 4.2,
      reviewsCount: 8,
      biography: 'Advocate Vikram Singh is a dedicated litigation attorney practicing primarily at the Bombay High Court. He is highly experienced in property disputes, succession matters, and family law issues including divorce and child custody.\n\nHe is a firm believer in mediation and alternative dispute resolution (ADR) before initiating litigation, saving his clients time and resources.',
      education: 'LL.B, Government Law College, Mumbai (2010)\nDiploma in Cyber Law, Asian School of Cyber Laws (2012)',
      officeAddress: 'Office No. 12, Fort Chambers,\nVeer Nariman Road, Fort,\nMumbai, Maharashtra - 400001',
      availabilityStatus: true
    });

    console.log('Injecting Main Demo Case (Amazon Consumer Dispute)...');
    
    for (const citizen of citizens) {
      const demoCase = await Case.create({
        title: 'Deficiency in Service - Wrong Product Delivery (Insta360 vs Bellavita)',
        description: 'Placed an order for an Insta360 Ace Pro 2 Action Camera on Amazon India (Order ID: 171-8282328-1569951) for Rs.38,990/- on 12.07.2025.\n\nOn 14.07.2025, instead of the camera, a Bellavita perfume set was delivered. Raised a post-delivery inquiry (Case ID D275425227), but the Opposite Party (Amazon Seller Service Pvt Ltd) denied the refund, claiming the shipment was delivered correctly based on OTP secure delivery and tamper-proof packaging.\n\nFiled a Consumer Complaint (CC No.102/2025) alleging deficiency in service and unfair trading practices.',
        caseType: 'Consumer',
        priority: 'High',
        status: 'Closed',
        filingDate: new Date('2025-08-20'),
        hearingDate: new Date('2026-06-05'),
        courtName: 'Bangalore I Additional District Consumer Disputes Redressal Commission',
        city: 'Bengaluru',
        citizenOwner: citizen._id,
        assignedLawyer: lawyer1._id,
        notes: 'Judgment in our favor. Amazon directed to pay Rs.38,990/- with 6% interest and Rs.2,000 proceedings cost within 30 days.',
        lastAiSummary: 'The Consumer Commission ruled in your favor. Amazon must refund the full amount of Rs. 38,990 with 6% interest per annum, plus Rs. 2,000 for legal costs, within 30 days. You are required to return the incorrect perfume set to the Commission.',
        lastAiAnalysisDate: new Date()
      });

      await CourtOrder.create({
        legalMatterId: demoCase._id,
        citizenOwner: citizen._id,
        originalFileName: 'Consumer_Court_Order_Amazon.pdf',
        storedFilePath: '/uploads/court_orders/dummy_order.pdf',
        uploadDate: new Date('2026-06-05'),
        aiSummary: {
          hearingSummary: 'Final Order disposed on 05.06.2026 before President Sri Syed Anser Kaleem. The Commission found Amazon Seller Service Pvt Ltd liable for deficiency in service.',
          whatHappened: [
            'The complainant placed an order for an Insta360 camera but received perfume.',
            'Amazon refused to refund, citing tamper-proof packaging and OTP.',
            'The Commission ruled that Amazon\'s brand trust creates liability.'
          ],
          courtDirections: [
            'Amazon must pay Rs.38,990 with 6% p.a. interest from the date of the complaint.',
            'Complainant must return the Bellavita perfume set to the Commission.',
            'Amazon must pay Rs.2,000 towards the cost of proceedings within 30 days.'
          ]
        },
        courtObservations: 'The Commission observed that the Amazon seller is a renowned name, and the public places immense trust in their platform.',
        importantDates: [
          { label: 'Date of Order', dateValue: '12.07.2025' },
          { label: 'Date of Wrong Delivery', dateValue: '14.07.2025' },
          { label: 'Date of Filing Complaint', dateValue: '20.08.2025' },
          { label: 'Date of Disposal', dateValue: '05.06.2026' }
        ],
        nextSteps: 'Wait for 30 days for Amazon to submit the compliance report and initiate the refund.',
        courtTerminology: [
          { term: 'Deficiency in Service', explanation: 'Failure or shortcoming in the quality of performance.' },
          { term: 'Non-joinder of necessary parties', explanation: 'A defense arguing a crucial entity was excluded from the lawsuit.' }
        ],
        suggestedQuestions: [
          'How do I submit the perfume set to the Commission?',
          'What happens if Amazon doesn\'t pay within 30 days?',
          'How will the 6% interest be calculated?'
        ]
      });

      await Document.create({
        documentName: 'Tax Invoice - Insta360',
        category: 'Invoice',
        filePath: '/uploads/documents/dummy_invoice.pdf',
        caseId: demoCase._id,
        citizenOwner: citizen._id
      });
      
      const demoAppointment = await Appointment.create({
        citizenId: citizen._id,
        lawyerId: lawyer1._id,
        legalMatterId: demoCase._id,
        purpose: 'Initial Consultation',
        appointmentType: 'Initial Consultation',
        meetingMode: 'Online',
        preferredDate: new Date('2025-08-01'),
        preferredTime: '11:00 AM',
        status: 'Completed',
        confirmedDate: new Date('2025-08-01'),
        confirmedTime: '11:00 AM',
        summary: 'Discussed the wrong product delivery. Advised to send legal notice immediately.'
      });

      await Review.create({
        citizenId: citizen._id,
        lawyerId: lawyer1._id,
        legalMatterId: demoCase._id,
        appointmentId: demoAppointment._id,
        overallRating: 5,
        communicationRating: 5,
        professionalismRating: 5,
        transparencyRating: 5,
        valueRating: 4,
        title: 'Won my consumer case against Amazon!',
        description: 'Advocate Santosh Kankale was exceptional. Highly recommended.'
      });

      // Add a dummy appointment and review for Lawyer 2 just to seed some data
      const dummyApt2 = await Appointment.create({
        citizenId: citizen._id,
        lawyerId: lawyer2._id,
        legalMatterId: demoCase._id,
        purpose: 'Property Dispute Consultation',
        appointmentType: 'Initial Consultation',
        meetingMode: 'Offline',
        preferredDate: new Date('2025-09-10'),
        preferredTime: '04:00 PM',
        status: 'Completed',
        confirmedDate: new Date('2025-09-10'),
        confirmedTime: '04:00 PM',
        summary: 'Reviewed property documents and advised on partition suit.'
      });

      await Review.create({
        citizenId: citizen._id,
        lawyerId: lawyer2._id,
        legalMatterId: demoCase._id,
        appointmentId: dummyApt2._id,
        overallRating: 4,
        communicationRating: 4,
        professionalismRating: 5,
        transparencyRating: 4,
        valueRating: 4,
        title: 'Very knowledgeable in property law',
        description: 'Adv. Vikram was very clear about the legal process for my property dispute. Did not sugarcoat the timeline, which I appreciated.'
      });
    }

    console.log('Seeding Complete! 🎉');
    console.log('----------------------------------------------------');
    console.log('Demo Accounts (Password for all: password123)');
    console.log('Admin: admin@legalindia.com');
    console.log('Main Demo Citizen: chirag@example.com');
    console.log('Main Demo Lawyer: santosh@example.com');
    console.log('----------------------------------------------------');
    
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
