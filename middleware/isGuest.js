import jwt from 'jsonwebtoken';

export const isGuest = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return next(); // not logged in → show login
  }

  try {
    jwt.verify(token, process.env.JWT_SECRET);
    // token valid → already logged in
    return res.redirect('/');
  } catch (err) {
    // invalid/expired token → treat as guest
    return next();
  }
};
