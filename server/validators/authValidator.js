const isText = (value) => typeof value === 'string' && value.trim() !== '';

export const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body ?? {};
  if (!isText(name) || !isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'name, email et password sont obligatoires' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: 'Email invalide' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Mot de passe : 8 caractères minimum' });
  }
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body ?? {};
  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'email et password sont obligatoires' });
  }
  next();
};
