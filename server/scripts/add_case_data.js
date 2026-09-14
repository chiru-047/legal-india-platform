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

const addCaseData = async () => {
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
    
    // Create physical dummy PDFs for the new documents if they don't exist
    const sourcePdfPath = path.join(__dirname, '../uploads/court_orders/dummy_order.pdf');
    const newPdfName = 'DC_AB4_525_CC_102_2025_OrderSheet.pdf';
    const courtOrderDestPath = path.join(__dirname, '../uploads/court_orders/', newPdfName);
    const documentDestPath = path.join(__dirname, '../uploads/documents/', newPdfName);

    if (fs.existsSync(sourcePdfPath)) {
        fs.copyFileSync(sourcePdfPath, courtOrderDestPath);
        fs.copyFileSync(sourcePdfPath, documentDestPath);
    } else {
        console.log('Warning: dummy_order.pdf not found, skipping physical file creation.');
    }
    
    console.log('Creating new CourtOrder record based on OCR...');
    const newCourtOrder = await CourtOrder.create({
      legalMatterId: existingCase._id,
      citizenOwner: citizen._id,
      originalFileName: newPdfName,
      storedFilePath: `/uploads/court_orders/${newPdfName}`,
      uploadDate: new Date('2026-02-13'),
      aiSummary: {
        hearingSummary: 'Hearing dates on 12/12/2025, 31/01/2026, and 13/02/2026. The complainant filed affidavit evidence. The Opposite Party (Amazon Seller Service Pvt Ltd) remained absent and their evidence was taken as nil.',
        whatHappened: [
          'On 12.12.2025, the complainant filed affidavit evidence and Annexures P-1 to P-7 were marked.',
          'The Opposite Party (Amazon) remained absent on multiple hearing dates.',
          'On 13.02.2026, the Commission noted OP absent and no representation was made. OP evidence was taken as nil.'
        ],
        courtDirections: [
          'The matter is posted for arguments by 11.03.2026.'
        ]
      },
      courtObservations: 'Despite final opportunity, OP did not come forward to adduce evidence.',
      importantDates: [
        { label: 'Date of Order (Evidence Nil)', dateValue: '13.02.2026' },
        { label: 'Date of Next Hearing (Arguments)', dateValue: '11.03.2026' }
      ],
      nextSteps: 'Prepare and present arguments on 11.03.2026.',
      courtTerminology: [
        { term: 'Adduce evidence', explanation: 'To offer or present evidence during a trial.' },
        { term: 'Evidence taken as nil', explanation: 'The court proceeds on the basis that the party has not provided any evidence.' },
        { term: 'Nemo', explanation: 'A Latin term meaning "no one" (used to denote absence of counsel for a party).' }
      ],
      suggestedQuestions: [
        'What should I prepare for the arguments on 11.03.2026?',
        'Since the OP evidence is nil, does it mean I have won the case?',
        'Can Amazon still file their evidence later?'
      ],
      extractedText: "DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION BANGALORE 1ST & RURAL ADDITIONAL CONSUMER COMPLAINT NO. DC/AB4/525/CC/102/2025 S CHIRAGVENDRA S/o. Srinivas .......Complainant(s) Versus AMAZON SELLER SERVICE PVT LTD .......Opposite Party(s)\nBEFORE: HON'BLE MR. SRI. SYED ANSER KHALEEM BSC. B.ED. LLB , PRESIDENT HON'BLE MRS. SHARAVATHI S.M. B.A. L.L.B , MEMBER HON'BLE MRS. JYOTHI N B.A. L.L.B L.L.M , MEMBER\nDATED: 13/02/2026 ORDER Complainant present. OP absent and no representation made on its behalf. Despite final opportunity OP not come forward to adduce evidence. Hence, OP evidence taken as nil. For arguments by 11.03.2026."
    });
    console.log('CourtOrder created:', newCourtOrder._id);

    console.log('Creating new Document record based on OCR...');
    const newDocument = await Document.create({
        documentName: 'Order Sheet (Dec 2025 - Feb 2026)',
        category: 'Court Order',
        filePath: `/uploads/documents/${newPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'Court order sheet showing hearings from Dec 12, 2025 to Feb 13, 2026. Amazon failed to appear and adduce evidence. Case posted for arguments on March 11, 2026.'
    });
    console.log('Document created:', newDocument._id);

    console.log('Updating existing Case...');
    existingCase.courtName = 'Bangalore 1st & Rural Additional District Consumer Disputes Redressal Commission';
    await existingCase.save();
    console.log('Case updated successfully.');

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

addCaseData();
