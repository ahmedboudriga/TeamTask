export const isValidId = (id) => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);

const validateId = (...names) => (req, res, next) => {
  if (names.some((name) => !isValidId(req.params[name]))) {
    return res.status(400).json({ message: 'Identifiant invalide' });
  }
  next();
};

export default validateId;
