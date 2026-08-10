const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Create (Citizen only)
router.post('/', roleMiddleware(['citizen']), appointmentController.createAppointment);

// Read
router.get('/citizen', roleMiddleware(['citizen']), appointmentController.getCitizenAppointments);
router.get('/lawyer', roleMiddleware(['lawyer']), appointmentController.getLawyerAppointments);
router.get('/:id', appointmentController.getAppointmentDetails);

// Update - Lawyer only
router.put('/:id/accept', roleMiddleware(['lawyer']), appointmentController.acceptAppointment);
router.put('/:id/reject', roleMiddleware(['lawyer']), appointmentController.rejectAppointment);
router.put('/:id/complete', roleMiddleware(['lawyer']), appointmentController.completeAppointment);

// Update - Both
router.put('/:id/reschedule', appointmentController.rescheduleAppointment);
router.put('/:id/cancel', roleMiddleware(['citizen']), appointmentController.cancelAppointment); // usually citizens cancel

module.exports = router;
