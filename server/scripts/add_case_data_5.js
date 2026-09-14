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
    
    const newPdfName = 'DC_AB4_525_CC_102_2025_OrderSheet_Oct_Nov.pdf';
    
    console.log('Creating new CourtOrder record based on new OCR...');
    const newCourtOrder = await CourtOrder.create({
      legalMatterId: existingCase._id,
      citizenOwner: citizen._id,
      originalFileName: newPdfName,
      storedFilePath: `/uploads/court_orders/${newPdfName}`,
      uploadDate: new Date('2025-11-13'),
      aiSummary: {
        hearingSummary: 'Hearing dates on 06/10/2025, 09/10/2025, and 13/11/2025. OP (Amazon) requested time for filing vakalath (sent from Delhi via courier) and version. On 13/11/2025, OP filed their version, and the case was posted for complainant evidence.',
        whatHappened: [
          'On 06.10.2025, OP counsel requested time as the vakalath was in transit from Delhi.',
          'On 09.10.2025, OP counsel filed power (vakalath) and requested time to file the version (written defense).',
          'On 13.11.2025, both counsels were present. OP filed their version.',
          'The Commission scheduled the next hearing for the complainant to present their evidence.'
        ],
        courtDirections: [
          'For complainant evidence by 12.12.2025.'
        ]
      },
      courtObservations: 'Time was granted to the OP for bona fide reasons.',
      importantDates: [
        { label: 'Date of Hearing (Vakalath Pending)', dateValue: '06.10.2025' },
        { label: 'Date of Hearing (Power Filed)', dateValue: '09.10.2025' },
        { label: 'Date of Hearing (Version Filed)', dateValue: '13.11.2025' },
        { label: 'Date of Next Hearing (Complainant Evidence)', dateValue: '12.12.2025' }
      ],
      nextSteps: 'The complainant must prepare and file their evidence by 12.12.2025.',
      courtTerminology: [
        { term: 'Files power', explanation: 'Submits the legal document (vakalathnama) empowering the advocate to represent the client.' },
        { term: 'Filed version', explanation: 'Submitted the written statement or formal defense against the complaint.' },
        { term: 'Complainant evidence', explanation: 'The stage of the trial where the person who filed the case presents their proof and witness affidavits.' }
      ],
      suggestedQuestions: [
        'What should I include in my evidence on 12.12.2025?',
        'Can I see a copy of the version that Amazon filed?',
        'Does Amazon still have a chance to delay the case?'
      ],
      extractedText: "DATED: 06/10/2025 ORDER Complainant present. Despite undertaking once again PC advocate prays time as the vakalath is sent through courier from Delhi and for bonafide reasons time granted. For vakalath and version by 09.10.2025.\nDATED: 09/10/2025 ORDER Complainant present. Sri PC advocate files power for OP and prays time to file version. It is submitted that, notice served on 01.09.2025, call on to file version by 13.11.2025\nDATED: 13/11/2025 ORDER Both counsels are present. Counsel for OP filed version. For complainant evidence by 12.12.2025."
    });
    console.log('CourtOrder created:', newCourtOrder._id);

    console.log('Creating new Document record based on new OCR...');
    const newDocument = await Document.create({
        documentName: 'Order Sheet (Oct 2025 - Nov 2025)',
        category: 'Court Order',
        filePath: `/uploads/documents/${newPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'Court order sheet showing hearings from October 6 to November 13, 2025. Amazon filed their vakalath and written version. The case is now posted for complainant evidence on December 12, 2025.'
    });
    console.log('Document created:', newDocument._id);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

addMoreCaseData();
