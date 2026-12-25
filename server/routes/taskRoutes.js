import express from 'express';
import {
  getTasks, getMyTasks, getTask, createTask, updateTask, deleteTask,
} from '../controllers/taskController.js';
import { protect, adminOnly } from '../middlewares/auth.js';
import validateId from '../middlewares/validateId.js';

const router = express.Router();

router.use(protect);

router.get('/', getTasks);
router.get('/mine', getMyTasks); // avant /:id
router.post('/', adminOnly, createTask);
router.get('/:id', validateId('id'), getTask);
router.put('/:id', validateId('id'), updateTask);
router.delete('/:id', adminOnly, validateId('id'), deleteTask);

export default router;
