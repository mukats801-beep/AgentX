import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        console.log("Checking DB...");

        // Find any user
        const user = await prisma.user.findFirst();
        if (!user) {
            console.log("No users found.");
            return;
        }

        console.log(`Testing with user: ${user.email} (ID: ${user.id})`);

        // Check streak
        let streak = await prisma.streak.findUnique({
            where: { userId: user.id }
        });

        console.log("Current Streak DB entry:", streak);

        if (!streak) {
            console.log("Creating streak...");
            streak = await prisma.streak.create({
                data: {
                    userId: user.id,
                    currentCount: 1,
                    longestCount: 1,
                    lastActivity: new Date()
                }
            });
            console.log("Created streak:", streak);
        } else {
            console.log("Updating streak...");
            streak = await prisma.streak.update({
                where: { userId: user.id },
                data: { currentCount: streak.currentCount + 1 }
            });
            console.log("Updated streak:", streak);
        }

    } catch (e) {
        console.error("Test failed:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
