import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { isValidId } from '../middlewares/validateId.js';
import handleError from './handleError.js';

const pickFields = (body = {}) =>
  Object.fromEntries(
    ['title', 'description', 'status', 'priority', 'dueDate', 'assignedTo']
      .filter((key) => body[key] !== undefined)
      .map((key) => [key, body[key]])
  );

const isMember = (project, userId) => project.members.some((id) => id.equals(userId));

// assignedTo est facultatif, sinon il doit être membre du projet
const isValidAssignee = (project, userId) =>
  userId === undefined || userId === null || (isValidId(userId) && isMember(project, userId));

const notFound = (res) => res.status(404).json({ message: 'Tâche introuvable' });
const forbidden = (res) => res.status(403).json({ message: 'Accès refusé' });
const badAssignee = (res) =>
  res.status(400).json({ message: 'assignedTo doit être membre du projet' });

export const getTasks = async (req, res) => {
  try {
    const { project: projectId } = req.query;
    if (!isValidId(projectId)) {
      return res.status(400).json({ message: 'Paramètre project invalide' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (req.user.role !== 'admin' && !isMember(project, req.user._id)) return forbidden(res);

    const tasks = await Task.find({ project: projectId }).populate('assignedTo', 'name email');
    res.status(200).json(tasks);
  } catch (error) {
    handleError(res, error);
  }
};

export const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id }).populate('project', 'title');
    res.status(200).json(tasks);
  } catch (error) {
    handleError(res, error);
  }
};

export const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return notFound(res);

    const isOwner = task.assignedTo?.equals(req.user._id);
    if (req.user.role !== 'admin' && !isOwner) return forbidden(res);

    await task.populate([
      { path: 'project', select: 'title' },
      { path: 'assignedTo', select: 'name email' },
    ]);
    res.status(200).json(task);
  } catch (error) {
    handleError(res, error);
  }
};

export const createTask = async (req, res) => {
  try {
    const projectId = req.body?.project;
    if (!isValidId(projectId)) {
      return res.status(400).json({ message: 'project invalide' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });

    const fields = pickFields(req.body);
    if (!isValidAssignee(project, fields.assignedTo)) return badAssignee(res);

    const task = await Task.create({ ...fields, project: project._id });
    res.status(201).json(task);
  } catch (error) {
    handleError(res, error);
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return notFound(res);

    if (req.user.role === 'admin') {
      const fields = pickFields(req.body);
      const project = await Project.findById(task.project);
      if (!isValidAssignee(project, fields.assignedTo)) return badAssignee(res);
      task.set(fields);
    } else {
      // Un membre ne change que le statut de ses propres tâches
      if (!task.assignedTo?.equals(req.user._id)) return forbidden(res);
      if (req.body?.status === undefined) {
        return res.status(400).json({ message: 'status est obligatoire' });
      }
      task.status = req.body.status;
    }

    await task.save();
    res.status(200).json(task);
  } catch (error) {
    handleError(res, error);
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return notFound(res);
    res.status(200).json({ message: 'Tâche supprimée' });
  } catch (error) {
    handleError(res, error);
  }
};
