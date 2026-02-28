import express from 'express';
import { getChallenges, startChallenge, getUserChallenges, incrementChallengeProgress, createChallenge, updateChallenge, deleteChallenge } from '../controllers/challenges.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.get('/all', authenticateToken, getChallenges);
router.get('/user', authenticateToken, getUserChallenges);
router.post('/start', authenticateToken, startChallenge);
router.put('/progress/:userChallengeId', authenticateToken, incrementChallengeProgress);

// Custom challenge routes
router.post('/', authenticateToken, createChallenge);
router.put('/:id', authenticateToken, updateChallenge);
router.delete('/:id', authenticateToken, deleteChallenge);

export default router;
