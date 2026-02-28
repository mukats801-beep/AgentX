import prisma from '../utils/prisma.js';
import { updateStreak } from './challenges.js';

export const getVitals = async (req, res) => {
    try {
        const vitals = await prisma.vitalLog.findMany({
            where: { userId: req.user.userId },
            orderBy: { recordedAt: 'desc' },
        });
        res.json(vitals);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch vitals' });
    }
};

export const createVital = async (req, res) => {
    try {
        const { weight, bloodPressureSys, bloodPressureDia, heartRate, recordedAt } = req.body;
        const vital = await prisma.vitalLog.create({
            data: {
                userId: req.user.userId,
                weight: weight ? parseFloat(weight) : null,
                bloodPressureSys: bloodPressureSys ? parseInt(bloodPressureSys) : null,
                bloodPressureDia: bloodPressureDia ? parseInt(bloodPressureDia) : null,
                heartRate: heartRate ? parseInt(heartRate) : null,
                recordedAt: recordedAt ? new Date(recordedAt) : undefined,
            },
        });

        // Update user streak
        await updateStreak(req.user.userId);

        res.status(201).json(vital);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create vital log', details: error.message });
    }
};
