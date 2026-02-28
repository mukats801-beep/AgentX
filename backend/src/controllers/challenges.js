import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get all available challenges (global + user's custom challenges)
export const getChallenges = async (req, res) => {
    try {
        const userId = req.user.userId;
        const challenges = await prisma.challenge.findMany({
            where: {
                OR: [
                    { userId: null },
                    { userId: userId }
                ]
            }
        });
        res.json(challenges);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch challenges' });
    }
};

// Create a custom challenge
export const createChallenge = async (req, res) => {
    try {
        const { title, description, targetDays } = req.body;
        const userId = req.user.userId;

        const newChallenge = await prisma.challenge.create({
            data: {
                title,
                description,
                targetDays: parseInt(targetDays),
                userId
            }
        });

        res.status(201).json(newChallenge);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create challenge' });
    }
};

// Update a custom challenge
export const updateChallenge = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, targetDays } = req.body;
        const userId = req.user.userId;

        const existing = await prisma.challenge.findUnique({ where: { id: parseInt(id) } });
        if (!existing || existing.userId !== userId) {
            return res.status(403).json({ error: 'Not authorized or challenge not found' });
        }

        const updated = await prisma.challenge.update({
            where: { id: parseInt(id) },
            data: {
                title,
                description,
                targetDays: parseInt(targetDays)
            }
        });
        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update challenge' });
    }
};

// Delete a custom challenge
export const deleteChallenge = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const existing = await prisma.challenge.findUnique({ where: { id: parseInt(id) } });
        if (!existing || existing.userId !== userId) {
            return res.status(403).json({ error: 'Not authorized or challenge not found' });
        }

        // Delete associated active tracking records first
        await prisma.userChallenge.deleteMany({
            where: { challengeId: parseInt(id) }
        });

        await prisma.challenge.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'Challenge deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete challenge' });
    }
};

// Start a new challenge for a user
export const startChallenge = async (req, res) => {
    try {
        const { challengeId } = req.body;
        const userId = req.user.userId;

        // Check if user already has an active challenge of this type
        const existing = await prisma.userChallenge.findFirst({
            where: {
                userId,
                challengeId,
                status: 'Active'
            }
        });

        if (existing) {
            return res.status(400).json({ error: 'You already have an active instance of this challenge.' });
        }

        const newChallenge = await prisma.userChallenge.create({
            data: {
                userId,
                challengeId,
                status: 'Active',
                progressDays: 0,
                // Setting lastProgressDate to null so they can progress immediately on day 1 if they want
            }
        });

        // Update streak logic - if they start a challenge, they are active today
        await updateStreak(userId);

        res.status(201).json(newChallenge);
    } catch (error) {
        res.status(500).json({ error: 'Failed to start challenge' });
    }
};

// Get the user's active challenges
export const getUserChallenges = async (req, res) => {
    try {
        const userId = req.user.userId;
        const userChallenges = await prisma.userChallenge.findMany({
            where: { userId },
            include: { challenge: true }
        });
        res.json(userChallenges);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user challenges' });
    }
};

// Increment progress on a user challenge
export const incrementChallengeProgress = async (req, res) => {
    try {
        const { userChallengeId } = req.params;
        const userId = req.user.userId;

        const userChallenge = await prisma.userChallenge.findUnique({
            where: { id: parseInt(userChallengeId) },
            include: { challenge: true }
        });

        if (!userChallenge || userChallenge.userId !== userId) {
            return res.status(404).json({ error: 'Challenge not found' });
        }

        if (userChallenge.status !== 'Active') {
            return res.status(400).json({ error: 'This challenge is no longer active.' });
        }

        // Daily Lock Validation
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (userChallenge.lastProgressDate) {
            const lastDate = new Date(userChallenge.lastProgressDate);
            lastDate.setHours(0, 0, 0, 0);
            if (lastDate.getTime() === today.getTime()) {
                return res.status(400).json({ error: 'You have already logged progress for this challenge today.' });
            }
        }

        let newProgress = userChallenge.progressDays + 1;
        let newStatus = 'Active';

        if (newProgress >= userChallenge.challenge.targetDays) {
            newProgress = userChallenge.challenge.targetDays;
            newStatus = 'Completed';
        }

        const updated = await prisma.userChallenge.update({
            where: { id: parseInt(userChallengeId) },
            data: {
                progressDays: newProgress,
                status: newStatus,
                lastProgressDate: new Date()
            }
        });

        // Update streak logic
        await updateStreak(userId);

        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update challenge progress' });
    }
};

// Helper function to handle streaks across the app
export const updateStreak = async (userId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const streak = await prisma.streak.findUnique({
        where: { userId }
    });

    if (!streak) {
        // Create initial streak
        await prisma.streak.create({
            data: {
                userId,
                currentCount: 1,
                longestCount: 1,
                lastActivity: new Date()
            }
        });
        return;
    }

    const lastActivity = streak.lastActivity ? new Date(streak.lastActivity) : null;
    if (lastActivity) {
        lastActivity.setHours(0, 0, 0, 0);
    }

    // Difference in days
    const diffTime = lastActivity ? Math.abs(today - lastActivity) : -1;
    const diffDays = lastActivity ? Math.ceil(diffTime / (1000 * 60 * 60 * 24)) : -1;

    let newCurrentCount = streak.currentCount;
    let newLongestCount = streak.longestCount;

    if (!lastActivity || diffDays > 1) {
        // Streak broken or barely started
        newCurrentCount = 1;
    } else if (diffDays === 1) {
        // Streak continues
        newCurrentCount += 1;
    }
    // If diffDays === 0, they already logged activity today, do nothing to counts.

    if (newCurrentCount > newLongestCount) {
        newLongestCount = newCurrentCount;
    }

    await prisma.streak.update({
        where: { userId },
        data: {
            currentCount: newCurrentCount,
            longestCount: newLongestCount,
            lastActivity: new Date()
        }
    });
};
