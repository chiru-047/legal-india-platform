const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Case = require('../models/Case');
const Document = require('../models/Document');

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
    
    // 1. Create Document for the Original Complaint
    const complaintPdfName = 'DC_AB4_525_CC_102_2025_Original_Complaint.pdf';
    console.log('Creating new Document record for Original Complaint...');
    const complaintDocument = await Document.create({
        documentName: 'Original Consumer Complaint',
        category: 'Other',
        filePath: `/uploads/documents/${complaintPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'The original 12-page Consumer Complaint filed by S. Chiragvendra on August 14, 2025. It details the purchase of the Insta360 Action Camera on July 12, 2025, the incorrect delivery of a Bellavita perfume set on July 14, 2025, and claims Rs. 38,990 for refund, Rs. 15,000 for mental agony, and Rs. 10,000 for legal costs.'
    });
    console.log('Document created:', complaintDocument._id);

    // 2. Create Document for the Written Version (Amazon's Defense)
    const versionPdfName = 'DC_AB4_525_CC_102_2025_Amazon_Written_Version.pdf';
    console.log('Creating new Document record for Amazon Written Version...');
    const versionDocument = await Document.create({
        documentName: 'Amazon Written Version (Defense)',
        category: 'Other',
        filePath: `/uploads/documents/${versionPdfName}`,
        caseId: existingCase._id,
        citizenOwner: citizen._id,
        aiSummary: 'The written version filed by Amazon Seller Services Pvt Ltd. Amazon argues the complaint is bad for non-joinder of necessary parties (the third-party seller Clicktech Retail Pvt Ltd). They claim immunity under Section 79 of the IT Act, stating they are merely an e-commerce marketplace intermediary and not the seller of the impugned product.'
    });
    console.log('Document created:', versionDocument._id);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

addMoreCaseData();
