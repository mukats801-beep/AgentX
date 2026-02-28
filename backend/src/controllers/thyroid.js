import prisma from '../utils/prisma.js';
import { updateStreak } from './challenges.js';

export const getThyroidLogs = async (req, res) => {
    try {
        const logs = await prisma.thyroidLog.findMany({
            where: { userId: req.user.userId },
            orderBy: { recordedAt: 'desc' },
        });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch thyroid logs' });
    }
};

export const createThyroidLog = async (req, res) => {
    try {
        const { tsh, t3, t4, recordedAt } = req.body;
        const userId = req.user.userId; // Extract userId for clarity and use in updateStreak
        const log = await prisma.thyroidLog.create({
            data: {
                userId: userId,
                tsh: tsh ? parseFloat(tsh) : null,
                t3: t3 ? parseFloat(t3) : null,
                t4: t4 ? parseFloat(t4) : null,
                recordedAt: recordedAt ? new Date(recordedAt) : undefined,
            },
        });

        // Update user streak after creating the log
        await updateStreak(userId);

        res.status(201).json(log);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create thyroid log' });
    }
};
