const AuditLog = require('../models/AuditLog');

const auditLogService = {
    logEvent: async ({ userId, role, action, documentId, legalMatterId, status = 'Success', details = '' }) => {
        try {
            const logEntry = new AuditLog({
                userId,
                role,
                action,
                documentId,
                legalMatterId,
                status,
                details
            });
            await logEntry.save();
            return logEntry;
        } catch (error) {
            console.error('Failed to write audit log:', error);
        }
    }
};

module.exports = auditLogService;
