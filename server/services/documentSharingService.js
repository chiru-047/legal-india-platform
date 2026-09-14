const DocumentShare = require('../models/DocumentShare');
const Case = require('../models/Case');
const Document = require('../models/Document');
const auditLogService = require('./auditLogService');

const documentSharingService = {
    shareDocument: async (citizenId, lawyerId, documentId) => {
        // 1. Validate the document exists and belongs to the citizen
        const document = await Document.findOne({ _id: documentId, citizenOwner: citizenId });
        if (!document) throw new Error('Document not found or unauthorized');

        const legalMatterId = document.caseId;
        if (!legalMatterId) throw new Error('Document is not linked to a legal matter');

        // 2. Validate the lawyer is assigned to the matter
        const legalMatter = await Case.findOne({ _id: legalMatterId, citizenOwner: citizenId });
        if (!legalMatter) throw new Error('Legal matter not found');
        
        if (legalMatter.assignedLawyer?.toString() !== lawyerId.toString()) {
            throw new Error('Lawyer is not assigned to this legal matter');
        }

        // 3. Create or reactivate the share record
        let share = await DocumentShare.findOne({ documentId, lawyerId, legalMatterId });
        if (share) {
            share.status = 'Active';
            share.revokedAt = null;
        } else {
            share = new DocumentShare({
                documentId,
                legalMatterId,
                citizenId,
                lawyerId,
                status: 'Active'
            });
        }
        await share.save();

        // 4. Audit Log
        await auditLogService.logEvent({
            userId: citizenId,
            role: 'Citizen',
            action: 'SHARE',
            documentId,
            legalMatterId,
            details: `Shared with Lawyer ID: ${lawyerId}`
        });

        return share;
    },

    revokeShare: async (citizenId, lawyerId, documentId) => {
        const share = await DocumentShare.findOne({ documentId, lawyerId, citizenId, status: 'Active' });
        if (!share) throw new Error('Active share not found');

        share.status = 'Revoked';
        share.revokedAt = new Date();
        await share.save();

        await auditLogService.logEvent({
            userId: citizenId,
            role: 'Citizen',
            action: 'REVOKE',
            documentId,
            legalMatterId: share.legalMatterId,
            details: `Revoked access for Lawyer ID: ${lawyerId}`
        });

        return share;
    },

    verifyAccess: async (lawyerId, documentId) => {
        const share = await DocumentShare.findOne({ documentId, lawyerId, status: 'Active' });
        if (!share) return false;
        
        // Also ensure the lawyer is STILL assigned to the matter
        const legalMatter = await Case.findById(share.legalMatterId);
        if (legalMatter?.assignedLawyer?.toString() !== lawyerId.toString()) {
            return false;
        }
        
        return share;
    }
};

module.exports = documentSharingService;
