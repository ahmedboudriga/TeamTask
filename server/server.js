import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import statsRoutes from './routes/statsRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/stats', statsRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route introuvable' });
});

// Erreurs non gérées, par exemple un JSON mal formé
app.use((error, req, res, next) => {
  res.status(error.status || 500).json({ message: 'Requête invalide ou erreur serveur' });
});

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
  } catch (error) {
    console.error('Échec du démarrage :', error.message);
    process.exit(1);
  }
};

start();
