const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/legalindia').then(async () => {
  const Case = require('./models/Case');
  const Document = require('./models/Document');
  
  const amazonCase = await Case.findOne({ title: { $regex: /Amazon|Insta360/i } });
  
  if(!amazonCase) {
    console.log('Amazon case not found');
  } else {
    console.log('Case ID:', amazonCase._id.toString());
    const docs = await Document.find({ caseId: amazonCase._id });
    console.log('Documents:', docs.map(d => ({ id: d._id.toString(), name: d.documentName, filePath: d.filePath })));
    
    const CourtOrder = require('./models/CourtOrder');
    const orders = await CourtOrder.find({ legalMatterId: amazonCase._id });
    console.log('Orders:', orders.map(o => ({ id: o._id.toString(), path: o.storedFilePath })));
  }
  
  process.exit();
});
