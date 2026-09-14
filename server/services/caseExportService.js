const PDFDocument = require('pdfkit');
const Case = require('../models/Case');
const AuditLog = require('../models/AuditLog');
const HearingUpdate = require('../models/HearingUpdate');
const Document = require('../models/Document');
const CaseChecklistItem = require('../models/CaseChecklistItem');

class CaseExportService {
  async generateCaseExportPDF(caseId, userId, userRole, res) {
    const legalCase = await Case.findById(caseId).populate('citizenOwner assignedLawyer', 'fullName email phone');
    if (!legalCase) throw new Error('Case not found');

    // Security check
    if (userRole === 'citizen' && legalCase.citizenOwner._id.toString() !== userId.toString()) {
      throw new Error('Unauthorized');
    }
    if (userRole === 'lawyer' && (!legalCase.assignedLawyer || legalCase.assignedLawyer._id.toString() !== userId.toString())) {
      throw new Error('Unauthorized');
    }

    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-disposition', `attachment; filename=Complete_Case_File_${legalCase._id}.pdf`);
    res.setHeader('Content-type', 'application/pdf');
    
    doc.pipe(res);
    
    // Header
    doc.fontSize(20).font('Helvetica-Bold').text('Legal India - Complete Case File', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).font('Helvetica').text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(2);
    
    // Matter Info
    doc.fontSize(16).font('Helvetica-Bold').text('Matter Information');
    doc.moveDown(0.5);
    doc.fontSize(12).font('Helvetica-Bold').text('Title: ', { continued: true }).font('Helvetica').text(legalCase.title);
    doc.font('Helvetica-Bold').text('Status: ', { continued: true }).font('Helvetica').text(legalCase.status);
    doc.font('Helvetica-Bold').text('Priority: ', { continued: true }).font('Helvetica').text(legalCase.priority);
    doc.font('Helvetica-Bold').text('Case Type: ', { continued: true }).font('Helvetica').text(legalCase.caseType);
    doc.font('Helvetica-Bold').text('Court: ', { continued: true }).font('Helvetica').text(`${legalCase.courtName || 'N/A'}, ${legalCase.city || 'N/A'}`);
    doc.moveDown();

    // Parties
    doc.fontSize(16).font('Helvetica-Bold').text('Parties');
    doc.moveDown(0.5);
    doc.fontSize(12).font('Helvetica-Bold').text('Citizen: ', { continued: true }).font('Helvetica').text(`${legalCase.citizenOwner.fullName} (${legalCase.citizenOwner.email})`);
    if (legalCase.assignedLawyer) {
      doc.font('Helvetica-Bold').text('Assigned Lawyer: ', { continued: true }).font('Helvetica').text(`${legalCase.assignedLawyer.fullName} (${legalCase.assignedLawyer.email})`);
    } else {
      doc.font('Helvetica-Bold').text('Assigned Lawyer: ', { continued: true }).font('Helvetica').text('None');
    }
    doc.moveDown();

    // Hearings
    const hearings = await HearingUpdate.find({ legalMatterId: caseId }).sort({ date: 1 });
    doc.fontSize(16).font('Helvetica-Bold').text(`Hearings (${hearings.length})`);
    doc.moveDown(0.5);
    if (hearings.length === 0) {
      doc.fontSize(12).font('Helvetica').text('No hearings recorded.');
    } else {
      hearings.forEach((h, idx) => {
        // Skip hidden hearings for citizens
        if (userRole === 'citizen' && !h.citizenVisibility) return;
        
        doc.fontSize(12).font('Helvetica-Bold').text(`${idx + 1}. ${new Date(h.date).toLocaleDateString()} - ${h.court}`);
        doc.font('Helvetica').text(`Status: ${h.status} | Purpose: ${h.purpose || 'N/A'}`);
        doc.text(`Notes: ${h.summary}`);
        if (h.outcome) doc.text(`Outcome: ${h.outcome}`);
        doc.moveDown(0.5);
      });
    }
    doc.moveDown();

    // Evidence / Documents Index
    const documents = await Document.find({ caseId }).sort({ createdAt: -1 });
    doc.fontSize(16).font('Helvetica-Bold').text(`Document Index (${documents.length})`);
    doc.moveDown(0.5);
    if (documents.length === 0) {
      doc.fontSize(12).font('Helvetica').text('No documents uploaded.');
    } else {
      documents.forEach((d, idx) => {
        doc.fontSize(12).font('Helvetica-Bold').text(`${idx + 1}. ${d.documentName} `, { continued: true }).font('Helvetica').text(`(v${d.version || 1})`);
        doc.text(`Type: ${d.category} | Uploaded: ${new Date(d.createdAt).toLocaleDateString()}`);
        doc.moveDown(0.5);
      });
    }
    doc.moveDown();

    // Activity Log
    const activities = await AuditLog.find({ legalMatterId: caseId }).sort({ createdAt: -1 });
    doc.addPage();
    doc.fontSize(16).font('Helvetica-Bold').text('Activity Timeline (Newest First)');
    doc.moveDown(0.5);
    
    activities.forEach(a => {
      // Exclude document views/downloads for cleanliness
      if (a.action === 'ACCESS' || a.action === 'DOWNLOAD') return;
      
      doc.fontSize(10).font('Helvetica-Bold').text(`${new Date(a.createdAt).toLocaleString()} `, { continued: true }).font('Helvetica').text(`- [${a.action}]`);
      if (a.details) doc.text(a.details);
      doc.moveDown(0.3);
    });

    doc.end();
  }
}

module.exports = new CaseExportService();
