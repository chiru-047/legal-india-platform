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
    
    const newPdfName = 'DC_AB4_525_CC_102_2025_OrderSheet_Mar_Apr_2026.pdf';
    
    console.log('Creating new CourtOrder record based on new OCR...');
    const newCourtOrder = await CourtOrder.create({
      legalMatterId: existingCase._id,
      citizenOwner: citizen._id,
      originalFileName: newPdfName,
      storedFilePath: `/uploads/court_orders/${newPdfName}`,
      uploadDate: new Date('2026-04-23'),
      aiSummary: {
        hearingSummary: 'Hearing dates on 31/03/2026 and 23/04/2026. On March 31, both counsels were absent. On April 23, the complainant argued the case. Amazon was absent, so the Commission concluded the arguments and posted the matter for final orders.',
        whatHappened: [
          'On 31.03.2026, neither the complainant nor the OP counsel appeared.',
          'The case was adjourned for the arguments of both sides to 23.04.2026.',
          'On 23.04.2026, the Commission heard the arguments of the complainant.',
          'The Opposite Party (Amazon) remained absent with no representation.',
          'The case was posted for orders (judgment) by 29.05.2026.'
        ],
        courtDirections: [
          'For orders by 29.05.2026.'
        ]
      },
      courtObservations: 'OP absent and no representation on its behalf. Arguments of the complainant were heard ex-parte against OP.',
      importantDates: [
        { label: 'Date of Hearing (Both Absent)', dateValue: '31.03.2026' },
        { label: 'Date of Hearing (Arguments Heard)', dateValue: '23.04.2026' },
        { label: 'Date of Next Hearing (For Orders)', dateValue: '29.05.2026' }
      ],
      nextSteps: 'Wait for the Commission to pass the final orders on 29.05.2026.',
      courtTerminology: [
        { label: 'For orders', explanation: 'The stage where arguments have concluded and the judge will pronounce the final decision/judgment.' },
        { label: 'Argument of both sides', explanation: 'The final stage before judgment where lawyers summarize the facts and evidence to the judge.' }
      ],
      suggestedQuestions: [
        'Since Amazon missed the arguments, does that guarantee I will win?',
        'What happens during the "For orders" stage?'
      ],
      extractedText: "DATED: 31/03/2026 ORDER Both complainant and OP counsel are absent. For argument of both sides by 23.04.2026.\nDATED: 23/04/2026 ORDER Heard the arguments of complainant. OP absent and no representation on its behalf. Hence, evidence of OP taken as nil. For orders by 29.05.2026."
    });
    console.log('CourtOrder created:', newCourtOrder._id);

    console.log('Creating new Document record based on new OCR...');
    const newDocument = await Document.create({
        documentName: 'Order Sheet (Mar 2026 - Apr 2026)',
        category: 'Court Order',
        filePath: `/uploads/documents/${newPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'Court order sheet for March and April 2026. The Commission heard the final arguments from the complainant while Amazon was absent. The case is now reserved for final orders on May 29, 2026.'
    });
    console.log('Document created:', newDocument._id);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

addMoreCaseData();
