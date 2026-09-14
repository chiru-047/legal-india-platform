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
    
    const newPdfName = 'DC_AB4_525_CC_102_2025_OrderSheet_Admission.pdf';
    
    console.log('Creating new CourtOrder record based on new OCR...');
    const newCourtOrder = await CourtOrder.create({
      legalMatterId: existingCase._id,
      citizenOwner: citizen._id,
      originalFileName: newPdfName,
      storedFilePath: `/uploads/court_orders/${newPdfName}`,
      uploadDate: new Date('2025-08-28'),
      aiSummary: {
        hearingSummary: 'Hearing dates on 28/08/2025 and 29/09/2025. The complaint was formally admitted after hearing arguments. Notice was issued to the OP (Amazon), and their counsel filed a memo of undertaking.',
        whatHappened: [
          'On 28.08.2025, the Commission heard arguments on admission, perused the complaint, and found sufficient material to proceed.',
          'The complaint was formally admitted and a notice was issued to Amazon returnable by 29.09.2025.',
          'On 29.09.2025, the complainant counsel was present. An advocate filed a memo of undertaking for Amazon.',
          'The case was posted to 06.10.2025 for Amazon to file their vakalath (power of attorney) and version (written statement).'
        ],
        courtDirections: [
          'The complaint is admitted.',
          'Issue notice to OP returnable by 29.09.2025.',
          'Call on to file vakalath and version by 06.10.2025.'
        ]
      },
      courtObservations: 'Complainant placed sufficient material to proceed further in the matter.',
      importantDates: [
        { label: 'Date of Hearing (Admission)', dateValue: '28.08.2025' },
        { label: 'Date of Notice Returnable', dateValue: '29.09.2025' },
        { label: 'Date to File Vakalath & Version', dateValue: '06.10.2025' }
      ],
      nextSteps: 'Wait for the OP (Amazon) to file their vakalath and version by 06.10.2025.',
      courtTerminology: [
        { term: 'Arguments on admission', explanation: 'The initial hearing where the judge decides if the case has enough merit to be accepted by the court.' },
        { term: 'Memo of undertaking', explanation: 'A formal promise made by an advocate to the court to appear on behalf of a client.' },
        { term: 'Vakalath and version', explanation: 'Vakalath is the document authorizing the lawyer to represent the client. Version refers to the written defense or reply.' }
      ],
      suggestedQuestions: [
        'What does it mean that the complaint is admitted?',
        'What happens if Amazon does not file their version by October 6th?',
        'What is a memo of undertaking?'
      ],
      extractedText: "DATED: 28/08/2025 ORDER Heard the arguments of complainant counsel on admission. Perused the complaint and its annexures. Complainant placed sufficient material to proceed further in the matter. The complaint is hereby admitted. Issue notice to OP returnable by 29.09.2025.\nDATED: 29/09/2025 ORDER Complainant counsel present. Sri. PC, advocate filed memo of undertaking for OP. Call on to file vakalath and version by 06.10.2025."
    });
    console.log('CourtOrder created:', newCourtOrder._id);

    console.log('Creating new Document record based on new OCR...');
    const newDocument = await Document.create({
        documentName: 'Order Sheet (Aug 2025 - Sep 2025)',
        category: 'Court Order',
        filePath: `/uploads/documents/${newPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'Initial court order sheet showing hearings from August 28 to September 29, 2025. The case was officially admitted, notice was issued to Amazon, and Amazon\'s counsel appeared and requested time to file their defense.'
    });
    console.log('Document created:', newDocument._id);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

addMoreCaseData();
