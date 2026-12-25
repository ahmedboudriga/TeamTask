import express from 'express';
import {
  getReports, createReport, updateReport, deleteReport,
} from '../controllers/reportController.js';
import { protect } from '../middlewares/auth.js';
import validateId from '../middlewares/validateId.js';

const router = express.Router();

router.use(protect);

router.get('/', getReports);
router.post('/', createReport);
router.put('/:id', validateId('id'), updateReport);
router.delete('/:id', validateId('id'), deleteReport);

export default router;
