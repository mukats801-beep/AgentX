import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import vitalRoutes from './routes/vitals.js';
import diabetesRoutes from './routes/diabetes.js';
import thyroidRoutes from './routes/thyroid.js';
import medicationRoutes from './routes/medications.js';
import challengeRoutes from './routes/challenges.js';
import streakRoutes from './routes/streaks.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/vitals', vitalRoutes);
app.use('/api/diabetes', diabetesRoutes);
app.use('/api/thyroid', thyroidRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/streaks', streakRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Health Tracker API is running' });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
