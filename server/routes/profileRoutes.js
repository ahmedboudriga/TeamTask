import express from 'express';
import { getProfile, saveProfile } from '../controllers/profileController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', protect, getProfile);
router.put('/', protect, saveProfile);

export default router;
