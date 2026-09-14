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
    
    const sourcePdfPath = path.join(__dirname, '../uploads/court_orders/dummy_order.pdf');
    const newPdfName = 'DC_AB4_525_CC_102_2025_OrderSheet_Part2.pdf';
    const courtOrderDestPath = path.join(__dirname, '../uploads/court_orders/', newPdfName);
    const documentDestPath = path.join(__dirname, '../uploads/documents/', newPdfName);

    if (fs.existsSync(sourcePdfPath)) {
        fs.copyFileSync(sourcePdfPath, courtOrderDestPath);
        fs.copyFileSync(sourcePdfPath, documentDestPath);
    } else {
        console.log('Warning: dummy_order.pdf not found, skipping physical file creation.');
    }
    
    console.log('Creating new CourtOrder record based on new OCR...');
    const newCourtOrder = await CourtOrder.create({
      legalMatterId: existingCase._id,
      citizenOwner: citizen._id,
      originalFileName: newPdfName,
      storedFilePath: `/uploads/court_orders/${newPdfName}`,
      uploadDate: new Date('2026-05-29'),
      aiSummary: {
        hearingSummary: 'Hearing dates on 11/03/2026, 18/03/2026, and 29/05/2026. Complainant requested time for arguments which was granted. The OP (Amazon) remained absent throughout. Final orders scheduled for 05.06.2026.',
        whatHappened: [
          'On 11.03.2026, the complainant prayed for time to address arguments, which the court granted.',
          'On 18.03.2026, the complainant and counsel were present. Arguments were scheduled for 30.03.2026.',
          'On 29.05.2026, the Presiding Officer was on leave. The matter was posted for orders on 05.06.2026.'
        ],
        courtDirections: [
          'The matter is posted for orders on 05.06.2026.'
        ]
      },
      courtObservations: 'The OP (Amazon) remained consistently absent during the argument stage.',
      importantDates: [
        { label: 'Date of Hearing (Arguments Requested)', dateValue: '11.03.2026' },
        { label: 'Date of Hearing (Counsel Present)', dateValue: '18.03.2026' },
        { label: 'Date of Order (PO on Leave)', dateValue: '29.05.2026' },
        { label: 'Date of Final Orders', dateValue: '05.06.2026' }
      ],
      nextSteps: 'Attend the court on 05.06.2026 to receive the final orders.',
      courtTerminology: [
        { term: 'Prays time', explanation: 'A formal request made to the court to grant an extension or adjournment.' },
        { term: 'PO is on leave', explanation: 'The Presiding Officer of the court is absent.' },
        { term: 'Call on for orders', explanation: 'The case is scheduled for the pronouncement of the court\'s decision.' }
      ],
      suggestedQuestions: [
        'What does it mean that the PO is on leave?',
        'Do I need to be present on 05.06.2026 for the orders?',
        'What happens if Amazon doesn\'t show up for the final orders either?'
      ],
      extractedText: "DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION BANGALORE 1ST & RURAL ADDITIONAL CONSUMER COMPLAINT NO. DC/AB4/525/CC/102/2025\n\nDATED: 11/03/2026 ORDER Complainant present and prays time to address arguments. Time granted. OP remained absent. For arguments by 18.03.2026\n\nDATED: 18/03/2026 ORDER Complainant & counsel present. OP absent. For arguments by 30.03.2026.\n\nDATED: 29/05/2026 ORDER PO is on leave. Call on for orders 05.06.2026"
    });
    console.log('CourtOrder created:', newCourtOrder._id);

    console.log('Creating new Document record based on new OCR...');
    const newDocument = await Document.create({
        documentName: 'Order Sheet (Mar 2026 - May 2026)',
        category: 'Court Order',
        filePath: `/uploads/documents/${newPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'Court order sheet showing hearings from Mar 11, 2026 to May 29, 2026. The complainant was granted time for arguments. The Presiding Officer was on leave on May 29, so the case was posted for final orders on June 5, 2026.'
    });
    console.log('Document created:', newDocument._id);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

addMoreCaseData();
