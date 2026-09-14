const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/legalindia').then(async () => {
  const Case = require('./models/Case');
  const CaseChecklistItem = require('./models/CaseChecklistItem');
  const HearingUpdate = require('./models/HearingUpdate');
  
  const caseId = '6aa64a316dce553c7047c530';
  const amazonCase = await Case.findById(caseId);
  
  if (!amazonCase) {
    console.log('Case not found');
    process.exit(1);
  }

  const lawyerId = amazonCase.assignedLawyer;

  console.log('Clearing old checklist and hearings...');
  await CaseChecklistItem.deleteMany({ legalMatterId: caseId });
  await HearingUpdate.deleteMany({ legalMatterId: caseId });

  console.log('Adding Checklist Items...');
  const checklist = [
    { legalMatterId: caseId, title: 'Send Legal Notice to Amazon', isCompleted: true },
    { legalMatterId: caseId, title: 'Draft and File Consumer Complaint', isCompleted: true },
    { legalMatterId: caseId, title: 'Serve Notice to Amazon (Opposite Party)', isCompleted: true },
    { legalMatterId: caseId, title: 'File Complainant Affidavit of Evidence', isCompleted: true },
    { legalMatterId: caseId, title: 'Submit Final Written Arguments', isCompleted: true },
    { legalMatterId: caseId, title: 'Return incorrect Bellavita perfume set to the Commission', isCompleted: false },
    { legalMatterId: caseId, title: 'Collect Rs. 38,990 + 6% interest + Rs. 2,000 from Amazon', isCompleted: false }
  ];
  await CaseChecklistItem.insertMany(checklist);

  console.log('Adding Hearings from Order Sheets...');
  const hearings = [
    {
      legalMatterId: caseId,
      lawyerId: lawyerId,
      date: new Date('2025-08-25T10:30:00Z'),
      court: 'Bangalore I Additional District Consumer Disputes Redressal Commission',
      stage: 'Admission',
      summary: 'Complaint admitted. Issue notice to OP (Amazon) returnable by next date.',
      nextHearingDate: new Date('2025-10-15T10:30:00Z'),
      citizenVisibility: true
    },
    {
      legalMatterId: caseId,
      lawyerId: lawyerId,
      date: new Date('2025-10-15T10:30:00Z'),
      court: 'Bangalore I Additional District Consumer Disputes Redressal Commission',
      stage: 'Appearance',
      summary: 'Advocate for OP (Amazon) appeared and sought time to file Written Version.',
      nextHearingDate: new Date('2026-01-10T10:30:00Z'),
      citizenVisibility: true
    },
    {
      legalMatterId: caseId,
      lawyerId: lawyerId,
      date: new Date('2026-01-10T10:30:00Z'),
      court: 'Bangalore I Additional District Consumer Disputes Redressal Commission',
      stage: 'Written Statement',
      summary: 'OP filed Written Version. Matter posted for Complainant Evidence.',
      nextHearingDate: new Date('2026-03-20T10:30:00Z'),
      citizenVisibility: true
    },
    {
      legalMatterId: caseId,
      lawyerId: lawyerId,
      date: new Date('2026-03-20T10:30:00Z'),
      court: 'Bangalore I Additional District Consumer Disputes Redressal Commission',
      stage: 'Evidence',
      summary: 'Complainant filed Affidavit of Evidence with exhibits (Invoice, Delivery Photos).',
      nextHearingDate: new Date('2026-05-15T10:30:00Z'),
      citizenVisibility: true
    },
    {
      legalMatterId: caseId,
      lawyerId: lawyerId,
      date: new Date('2026-05-15T10:30:00Z'),
      court: 'Bangalore I Additional District Consumer Disputes Redressal Commission',
      stage: 'Final Arguments',
      summary: 'Arguments heard from both sides. Reserved for Orders.',
      nextHearingDate: new Date('2026-06-05T10:30:00Z'),
      citizenVisibility: true
    },
    {
      legalMatterId: caseId,
      lawyerId: lawyerId,
      date: new Date('2026-06-05T10:30:00Z'),
      court: 'Bangalore I Additional District Consumer Disputes Redressal Commission',
      stage: 'Final Order',
      summary: 'Final Order passed. OP directed to refund amount with interest and costs. Complainant to return wrong item.',
      citizenVisibility: true
    }
  ];
  await HearingUpdate.insertMany(hearings);

  console.log('Updating Case Deadlines (Timeline)...');
  amazonCase.deadlines = [
    {
      title: 'Submit Perfume to Commission',
      date: new Date('2026-07-05T18:00:00Z'),
      description: 'Return the incorrectly delivered Bellavita perfume to the forum as per Final Order.',
      status: 'Pending'
    },
    {
      title: 'Amazon Compliance Deadline',
      date: new Date('2026-07-05T18:00:00Z'),
      description: '30-day window for Amazon to pay Rs. 38,990 + interest and costs.',
      status: 'Pending'
    }
  ];
  if(amazonCase.priority === 'High') amazonCase.priority = 'HIGH';
  if(amazonCase.priority === 'Medium') amazonCase.priority = 'MEDIUM';
  if(amazonCase.priority === 'Low') amazonCase.priority = 'LOW';
  await amazonCase.save();

  console.log('AI Document Analysis Injection Complete!');
  process.exit();
});
