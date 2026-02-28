import express from 'express';
import { getThyroidLogs, createThyroidLog } from '../controllers/thyroid.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.get('/', getThyroidLogs);
router.post('/', createThyroidLog);

export default router;
