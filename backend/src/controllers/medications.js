import prisma from '../utils/prisma.js';
import { updateStreak } from './challenges.js';

export const getMedications = async (req, res) => {
    try {
        const medications = await prisma.medication.findMany({
            where: { userId: req.user.userId },
        });
        res.json(medications);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch medications' });
    }
};

export const createMedication = async (req, res) => {
    try {
        const { name, dosage, frequency, timeToTake } = req.body;
        const userId = req.user.userId;
        const newMedication = await prisma.medication.create({
            data: {
                userId,
                name,
                dosage,
                frequency,
                timeToTake
            }
        });

        // Update user streak
        await updateStreak(userId);

        res.status(201).json(newMedication);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create medication' });
    }
};

export const deleteMedication = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.medication.deleteMany({
            where: {
                id: parseInt(id),
                userId: req.user.userId, // Ensure they only delete their own
            },
        });
        res.json({ message: 'Medication deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete medication' });
    }
};
