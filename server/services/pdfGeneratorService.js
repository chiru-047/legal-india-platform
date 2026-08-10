const PDFDocument = require('pdfkit');
const fs = require('fs');

exports.generateCitizenSummaryPDF = (courtOrder, res) => {
  const doc = new PDFDocument({ margin: 50 });
  
  // Set response headers for download
  res.setHeader('Content-disposition', `attachment; filename=Court_Order_Summary_${courtOrder._id}.pdf`);
  res.setHeader('Content-type', 'application/pdf');
  
  // Pipe document directly to response
  doc.pipe(res);
  
  // Header
  doc.fontSize(20).font('Helvetica-Bold').text('Legal India - Citizen Summary', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).font('Helvetica').text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'center' });
  doc.moveDown(2);
  
  // Matter Details
  doc.fontSize(14).font('Helvetica-Bold').text('Original File:', { continued: true }).font('Helvetica').text(` ${courtOrder.originalFileName}`);
  doc.moveDown();
  
  // Hearing Summary
  doc.fontSize(16).font('Helvetica-Bold').text("Today's Hearing Summary");
  doc.moveDown(0.5);
  doc.fontSize(12).font('Helvetica').text(courtOrder.aiSummary?.hearingSummary || "No summary available.");
  doc.moveDown(1.5);
  
  // What Happened
  if (courtOrder.aiSummary?.whatHappened && courtOrder.aiSummary.whatHappened.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('What Happened Today?');
    doc.moveDown(0.5);
    courtOrder.aiSummary.whatHappened.forEach(item => {
      doc.fontSize(12).font('Helvetica').text(`• ${item}`);
    });
    doc.moveDown(1.5);
  }
  
  // Directions
  if (courtOrder.aiSummary?.courtDirections && courtOrder.aiSummary.courtDirections.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Important Court Directions');
    doc.moveDown(0.5);
    courtOrder.aiSummary.courtDirections.forEach(item => {
      doc.fontSize(12).font('Helvetica').text(`• ${item}`);
    });
    doc.moveDown(1.5);
  }
  
  // Important Dates
  if (courtOrder.importantDates && courtOrder.importantDates.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Important Dates');
    doc.moveDown(0.5);
    courtOrder.importantDates.forEach(dateObj => {
      doc.fontSize(12).font('Helvetica-Bold').text(`${dateObj.label}: `, { continued: true }).font('Helvetica').text(dateObj.dateValue);
    });
    doc.moveDown(1.5);
  }
  
  // Questions
  if (courtOrder.suggestedQuestions && courtOrder.suggestedQuestions.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Questions To Ask Your Lawyer');
    doc.moveDown(0.5);
    courtOrder.suggestedQuestions.forEach(q => {
      doc.fontSize(12).font('Helvetica').text(`• ${q}`);
    });
    doc.moveDown(1.5);
  }
  
  // Footer (Confidence Note)
  doc.moveDown(2);
  doc.fontSize(10).font('Helvetica-Oblique').fillColor('gray').text(courtOrder.aiConfidenceNote, { align: 'center' });
  
  doc.end();
};
