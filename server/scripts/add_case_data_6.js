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

const addMoreCaseData = async () => {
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
    
    const newPdfName = 'DC_AB4_525_CC_102_2025_OrderSheet_Jan2026.pdf';
    
    console.log('Creating new CourtOrder record based on new OCR...');
    const newCourtOrder = await CourtOrder.create({
      legalMatterId: existingCase._id,
      citizenOwner: citizen._id,
      originalFileName: newPdfName,
      storedFilePath: `/uploads/court_orders/${newPdfName}`,
      uploadDate: new Date('2026-01-09'),
      aiSummary: {
        hearingSummary: 'Hearing date on 09/01/2026. Complainant counsel was present, but Amazon (OP) was absent. The case was adjourned for OP evidence.',
        whatHappened: [
          'On 09.01.2026, the complainant counsel appeared before the Commission.',
          'The Opposite Party (Amazon) remained absent.',
          'The case was posted to 31.01.2026 for Amazon to present their evidence.'
        ],
        courtDirections: [
          'For OP evidence by 31.01.2026.'
        ]
      },
      courtObservations: 'Amazon continued to be absent during the evidence stage.',
      importantDates: [
        { label: 'Date of Hearing (OP Absent)', dateValue: '09.01.2026' },
        { label: 'Date of Next Hearing (OP Evidence)', dateValue: '31.01.2026' }
      ],
      nextSteps: 'Wait for Amazon to present their evidence on 31.01.2026.',
      courtTerminology: [
        { term: 'OP evidence', explanation: 'The stage of the trial where the Opposite Party presents their proof and witness affidavits.' },
        { term: 'Nemo', explanation: 'A Latin term meaning "no one" (used to denote absence of counsel for a party).' }
      ],
      suggestedQuestions: [
        'Why does Amazon keep missing the hearings?',
        'What happens if Amazon doesn\'t show up on 31.01.2026?'
      ],
      extractedText: "DATED: 09/01/2026 ORDER Complainant counsel present. OP absent. For OP evidence by 31.01.2026"
    });
    console.log('CourtOrder created:', newCourtOrder._id);

    console.log('Creating new Document record based on new OCR...');
    const newDocument = await Document.create({
        documentName: 'Order Sheet (Jan 2026)',
        category: 'Court Order',
        filePath: `/uploads/documents/${newPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'Court order sheet for January 9, 2026. Amazon failed to appear for their evidence stage, and the hearing was adjourned to January 31, 2026.'
    });
    console.log('Document created:', newDocument._id);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

addMoreCaseData();
