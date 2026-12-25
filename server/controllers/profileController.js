import Profile from '../models/Profile.js';
import handleError from './handleError.js';

export const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    res.status(200).json(profile ?? {});
  } catch (error) {
    handleError(res, error);
  }
};

export const saveProfile = async (req, res) => {
  try {
    const profile =
      (await Profile.findOne({ user: req.user._id })) ?? new Profile({ user: req.user._id });

    for (const key of ['bio', 'jobTitle', 'phone']) {
      if (req.body?.[key] !== undefined) profile[key] = req.body[key];
    }

    await profile.save();
    res.status(200).json(profile);
  } catch (error) {
    handleError(res, error);
  }
};
