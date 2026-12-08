
import express from 'express';
import {
    createFoundReport,
    getAllFoundReports,
    getFoundReportById,
    getMyFoundReports,
} from '../controllers/foundReportController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createFoundReport);
router.get('/', getAllFoundReports);
router.get('/my-reports', protect, getMyFoundReports);
router.get('/:id', getFoundReportById);

export default router;
