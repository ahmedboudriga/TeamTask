import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Report from '../models/Report.js';
import User from '../models/User.js';
import { isValidId } from '../middlewares/validateId.js';
import handleError from './handleError.js';

// Seuls ces champs peuvent venir du client
const pickFields = (body = {}) =>
  Object.fromEntries(
    ['title', 'description', 'status', 'deadline']
      .filter((key) => body[key] !== undefined)
      .map((key) => [key, body[key]])
  );

const notFound = (res) => res.status(404).json({ message: 'Projet introuvable' });

export const getProjects = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { members: req.user._id };
    const projects = await Project.find(filter)
      .populate('members', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(projects);
  } catch (error) {
    handleError(res, error);
  }
};

export const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    const isMember = project.members.some((id) => id.equals(req.user._id));
    if (req.user.role !== 'admin' && !isMember) {
      return res.status(403).json({ message: 'Accès refusé à ce projet' });
    }

    await project.populate('members', 'name email');
    const tasks = await Task.find({ project: project._id }).populate('assignedTo', 'name email');

    res.status(200).json({ ...project.toObject(), tasks });
  } catch (error) {
    handleError(res, error);
  }
};

export const createProject = async (req, res) => {
  try {
    const project = await Project.create({ ...pickFields(req.body), createdBy: req.user._id });
    res.status(201).json(project);
  } catch (error) {
    handleError(res, error);
  }
};

export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    project.set(pickFields(req.body));
    await project.save();
    res.status(200).json(project);
  } catch (error) {
    handleError(res, error);
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    // Suppression en cascade
    await Task.deleteMany({ project: project._id });
    await Report.deleteMany({ project: project._id });
    await project.deleteOne();

    res.status(200).json({ message: 'Projet supprimé' });
  } catch (error) {
    handleError(res, error);
  }
};

export const addMember = async (req, res) => {
  try {
    const { userId } = req.body ?? {};
    if (!isValidId(userId)) {
      return res.status(400).json({ message: 'userId invalide' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);
    if (!(await User.findById(userId))) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    if (project.members.some((id) => id.equals(userId))) {
      return res.status(409).json({ message: 'Déjà membre du projet' });
    }

    project.members.push(userId);
    await project.save();
    await project.populate('members', 'name email');
    res.status(200).json(project);
  } catch (error) {
    handleError(res, error);
  }
};

export const removeMember = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const project = await Project.findById(id);
    if (!project) return notFound(res);
    if (!project.members.some((memberId) => memberId.equals(userId))) {
      return res.status(404).json({ message: 'Ce membre n’est pas dans le projet' });
    }

    project.members.pull(userId);
    await project.save();
    await Task.updateMany({ project: id, assignedTo: userId }, { assignedTo: null });

    await project.populate('members', 'name email');
    res.status(200).json(project);
  } catch (error) {
    handleError(res, error);
  }
};
