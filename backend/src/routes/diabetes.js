import express from 'express';
import { getDiabetesLogs, createDiabetesLog } from '../controllers/diabetes.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.get('/', getDiabetesLogs);
router.post('/', createDiabetesLog);

export default router;
