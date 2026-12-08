
import express from 'express';
import { findMatches, getMyMatches } from '../controllers/matchController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/find', protect, findMatches);
router.get('/my-matches', protect, getMyMatches);

export default router;
