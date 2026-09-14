const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Case = require('../models/Case');
const Document = require('../models/Document');
const CourtOrder = require('../models/CourtOrder');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected: ' + conn.connection.host);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const addFinalJudgment = async () => {
  try {
    await connectDB();

    console.log('Looking for S. Chiragvendra user...');
    const citizen = await User.findOne({ email: 'chirag@example.com' });
    if (!citizen) {
      console.log('Citizen S. Chiragvendra not found.');
      process.exit(1);
    }
    
    console.log('Looking for existing case...');
    const existingCase = await Case.findOne({ 
        citizenOwner: citizen._id, 
        title: { $regex: /Insta360/i } 
    });
    
    if (!existingCase) {
        console.log('Case not found for citizen. Please run seed script first.');
        process.exit(1);
    }
    
    const sourcePdfPath = path.join(__dirname, '../uploads/court_orders/dummy_order.pdf');
    const newPdfName = 'DC_AB4_525_CC_102_2025_Final_Judgment.pdf';
    const courtOrderDestPath = path.join(__dirname, '../uploads/court_orders/', newPdfName);
    const documentDestPath = path.join(__dirname, '../uploads/documents/', newPdfName);

    if (fs.existsSync(sourcePdfPath)) {
        fs.copyFileSync(sourcePdfPath, courtOrderDestPath);
        fs.copyFileSync(sourcePdfPath, documentDestPath);
    } else {
        console.log('Warning: dummy_order.pdf not found, skipping physical file creation.');
    }
    
    console.log('Creating new CourtOrder record based on Final Judgment OCR...');
    const newCourtOrder = await CourtOrder.create({
      legalMatterId: existingCase._id,
      citizenOwner: citizen._id,
      originalFileName: newPdfName,
      storedFilePath: `/uploads/court_orders/${newPdfName}`,
      uploadDate: new Date('2026-06-05'),
      aiSummary: {
        hearingSummary: 'Final Order disposed on 05.06.2026 before President Sri Syed Anser Khaleem. The Commission found Amazon Seller Service Pvt Ltd liable for deficiency in service.',
        whatHappened: [
          'The complainant placed an order for an Insta360 Ace Pro 2 Action Camera on 12.07.2025.',
          'Instead of the camera, a Bellavita perfume set was delivered on 14.07.2025.',
          'Amazon refused to refund, citing tamper-proof packaging, OTP, and claiming they are merely an intermediary.',
          'The Commission rejected Amazon\'s defense, noting the public places immense trust in their platform.'
        ],
        courtDirections: [
          'The complaint is allowed with costs.',
          'Amazon must pay Rs.38,990 with 6% p.a. interest from the date of the complaint till realization.',
          'Complainant must return the Bellavita perfume set to the Commission.',
          'Amazon must pay Rs.2,000 towards the cost of proceedings.',
          'Amazon must comply within 30 days and submit a compliance report within 45 days.'
        ]
      },
      courtObservations: 'The Commission observed that the Amazon seller is a renowned name, and the public places immense trust in their platform. Therefore, their failure to resolve the issue constitutes a deficiency in service.',
      importantDates: [
        { label: 'Date of Order (Disposal)', dateValue: '05.06.2026' },
        { label: 'Date of Filing Complaint', dateValue: '20.08.2025' },
        { label: 'Date of Wrong Delivery', dateValue: '14.07.2025' }
      ],
      nextSteps: 'Return the perfume set to the Commission. Wait for 30 days for Amazon to pay the ordered amount and submit the compliance report.',
      courtTerminology: [
        { term: 'Deficiency in Service', explanation: 'Failure or shortcoming in the quality of performance.' },
        { term: 'Non-joinder of necessary parties', explanation: 'A defense arguing a crucial entity was excluded from the lawsuit.' },
        { term: 'Intermediary', explanation: 'A platform that facilitates transactions between buyers and sellers, which Amazon claimed to be.' }
      ],
      suggestedQuestions: [
        'How do I submit the perfume set to the Commission?',
        'What happens if Amazon doesn\'t pay within 30 days?',
        'How will the 6% interest be calculated?'
      ],
      extractedText: "BEFORE THE BANGALORE I ADDITIONAL DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION. CONSUMER COMPLAINT NO.102/2025. DATED ON THIS THE 05th June 2026. COMPLAINANT: Mr. S.Chiragvendra. OPPOSITE PARTY/S: Amazon Seller Service Pvt Ltd... The complaint filed by the complainant is hereby allowed with Cost. OP directed to pay a sum of Rs.38,990/- with the interest at the rate 6% p.a. The Complainant is directed to return the product i.e., Bellavita perfume set to the Commission. OP directed to pay Rs.2,000/- towards the cost of the proceedings. Comply within 30 days."
    });
    console.log('CourtOrder created:', newCourtOrder._id);

    console.log('Creating new Document record based on Final Judgment OCR...');
    const newDocument = await Document.create({
        documentName: 'Final Judgment & Order',
        category: 'Court Order',
        filePath: `/uploads/documents/${newPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'The final 14-page judgment from the Consumer Commission. Amazon is ordered to refund Rs. 38,990 with 6% interest and pay Rs. 2,000 in costs within 30 days. You must return the incorrectly delivered perfume to the Commission.'
    });
    console.log('Document created:', newDocument._id);
    
    existingCase.status = 'Closed';
    await existingCase.save();
    console.log('Case status updated to Closed.');

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

addFinalJudgment();
