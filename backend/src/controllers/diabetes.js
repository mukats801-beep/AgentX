import prisma from '../utils/prisma.js';
import { updateStreak } from './challenges.js';

export const getDiabetesLogs = async (req, res) => {
    try {
        const logs = await prisma.diabetesLog.findMany({
            where: { userId: req.user.userId },
            orderBy: { recordedAt: 'desc' },
        });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch diabetes logs' });
    }
};

export const createDiabetesLog = async (req, res) => {
    try {
        const { readingType, bloodSugar, hba1c, recordedAt } = req.body;
        const log = await prisma.diabetesLog.create({
            data: {
                userId: req.user.userId,
                readingType,
                bloodSugar: bloodSugar ? parseFloat(bloodSugar) : null,
                hba1c: hba1c ? parseFloat(hba1c) : null,
                recordedAt: recordedAt ? new Date(recordedAt) : undefined,
            },
        });

        // Update user streak
        await updateStreak(req.user.userId);

        res.status(201).json(log);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create diabetes log' });
    }
};
