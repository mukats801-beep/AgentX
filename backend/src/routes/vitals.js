import express from 'express';
import { getVitals, createVital } from '../controllers/vitals.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.get('/', getVitals);
router.post('/', createVital);

export default router;
