import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Report from '../models/Report.js';
import User from '../models/User.js';
import handleError from './handleError.js';

export const getStats = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    // Admin : tout. Membre : ses projets et ses tâches
    const projects = await Project.find(isAdmin ? {} : { members: req.user._id }).select('_id');
    const stats = {
      projects: projects.length,
      tasks: await Task.countDocuments(isAdmin ? {} : { assignedTo: req.user._id }),
      reports: await Report.countDocuments(
        isAdmin ? {} : { project: { $in: projects.map((p) => p._id) } }
      ),
    };
    if (isAdmin) stats.users = await User.countDocuments();

    res.status(200).json(stats);
  } catch (error) {
    handleError(res, error);
  }
};
