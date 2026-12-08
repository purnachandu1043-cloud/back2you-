import express from 'express';
import {
  createLostReport,
  getAllLostReports,
  getLostReportById,
  getMyLostReports,
} from '../controllers/lostReportController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createLostReport);
router.get('/', getAllLostReports);
router.get('/my-reports', protect, getMyLostReports);
router.get('/:id', getLostReportById);

export default router;
