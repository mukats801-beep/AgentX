import express from 'express';
import { getMedications, createMedication, deleteMedication } from '../controllers/medications.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.get('/', getMedications);
router.post('/', createMedication);
router.delete('/:id', deleteMedication);

export default router;
