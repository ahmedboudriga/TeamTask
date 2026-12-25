import Report from '../models/Report.js';
import Project from '../models/Project.js';
import { isValidId } from '../middlewares/validateId.js';
import handleError from './handleError.js';

const pickFields = (body = {}) =>
  Object.fromEntries(
    ['title', 'content', 'progress']
      .filter((key) => body[key] !== undefined)
      .map((key) => [key, body[key]])
  );

// Admin, ou membre du projet
const canAccess = (user, project) =>
  user.role === 'admin' || project.members.some((id) => id.equals(user._id));

const forbidden = (res) => res.status(403).json({ message: 'Accès refusé' });

export const getReports = async (req, res) => {
  try {
    const { project: projectId } = req.query;
    if (!isValidId(projectId)) {
      return res.status(400).json({ message: 'Paramètre project invalide' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (!canAccess(req.user, project)) return forbidden(res);

    const reports = await Report.find({ project: projectId })
      .populate('author', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(reports);
  } catch (error) {
    handleError(res, error);
  }
};

export const createReport = async (req, res) => {
  try {
    const projectId = req.body?.project;
    if (!isValidId(projectId)) {
      return res.status(400).json({ message: 'project invalide' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (!canAccess(req.user, project)) return forbidden(res);

    const report = await Report.create({
      ...pickFields(req.body),
      project: project._id,
      author: req.user._id,
    });
    res.status(201).json(report);
  } catch (error) {
    handleError(res, error);
  }
};

// Vérifie que le rapport existe et que l'utilisateur peut le modifier
const findEditableReport = async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404).json({ message: 'Rapport introuvable' });
    return null;
  }

  if (req.user.role !== 'admin') {
    const project = await Project.findById(report.project);
    const isAuthor = report.author.equals(req.user._id);
    if (!isAuthor || !project || !canAccess(req.user, project)) {
      forbidden(res);
      return null;
    }
  }
  return report;
};

export const updateReport = async (req, res) => {
  try {
    const report = await findEditableReport(req, res);
    if (!report) return;

    report.set(pickFields(req.body));
    await report.save();
    res.status(200).json(report);
  } catch (error) {
    handleError(res, error);
  }
};

export const deleteReport = async (req, res) => {
  try {
    const report = await findEditableReport(req, res);
    if (!report) return;

    await report.deleteOne();
    res.status(200).json({ message: 'Rapport supprimé' });
  } catch (error) {
    handleError(res, error);
  }
};
