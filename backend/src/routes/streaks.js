import express from 'express';
import { getStreak } from '../controllers/streaks.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getStreak);

export default router;
