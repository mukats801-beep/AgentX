import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get the user's current streak
export const getStreak = async (req, res) => {
    try {
        const userId = req.user.userId;

        let streak = await prisma.streak.findUnique({
            where: { userId }
        });

        // Initialize if doesn't exist
        if (!streak) {
            streak = await prisma.streak.create({
                data: {
                    userId,
                    currentCount: 0,
                    longestCount: 0
                }
            });
        }

        // Check if streak is broken (didn't log yesterday or today)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (streak.lastActivity) {
            const lastActivity = new Date(streak.lastActivity);
            lastActivity.setHours(0, 0, 0, 0);
            const diffTime = Math.abs(today - lastActivity);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays > 1 && streak.currentCount > 0) {
                // Streak broken, reset current count
                streak = await prisma.streak.update({
                    where: { userId },
                    data: { currentCount: 0 }
                });
            }
        }

        res.json(streak);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch streak' });
    }
};
