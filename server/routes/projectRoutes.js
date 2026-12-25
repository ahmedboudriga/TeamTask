import express from 'express';
import {
  getProjects, getProject, createProject, updateProject,
  deleteProject, addMember, removeMember,
} from '../controllers/projectController.js';
import { protect, adminOnly } from '../middlewares/auth.js';
import validateId from '../middlewares/validateId.js';

const router = express.Router();

router.use(protect);

router.get('/', getProjects);
router.post('/', adminOnly, createProject);
router.get('/:id', validateId('id'), getProject);
router.put('/:id', adminOnly, validateId('id'), updateProject);
router.delete('/:id', adminOnly, validateId('id'), deleteProject);
router.post('/:id/members', adminOnly, validateId('id'), addMember);
router.delete('/:id/members/:userId', adminOnly, validateId('id', 'userId'), removeMember);

export default router;
