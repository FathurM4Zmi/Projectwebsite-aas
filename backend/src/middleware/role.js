/**
 * Middleware role-based access control
 * Urutan hierarki: user < admin < super_admin
 */

const ROLE_HIERARCHY = {
  user: 1,
  admin: 2,
  super_admin: 3,
};

/**
 * Cek apakah user memiliki salah satu dari role yang diizinkan
 * @param {...string} roles - Role yang diizinkan
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. Silakan login terlebih dahulu.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Akses ditolak. Hanya ${roles.join(' atau ')} yang dapat mengakses endpoint ini.`,
      });
    }

    next();
  };
};

/**
 * Cek apakah user memiliki level role minimal
 * @param {string} minRole - Role minimum yang diperlukan
 */
const requireMinRole = (minRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. Silakan login terlebih dahulu.',
      });
    }

    const userLevel = ROLE_HIERARCHY[req.user.role] || 0;
    const requiredLevel = ROLE_HIERARCHY[minRole] || 0;

    if (userLevel < requiredLevel) {
      return res.status(403).json({
        success: false,
        message: `Akses ditolak. Diperlukan role minimal ${minRole}.`,
      });
    }

    next();
  };
};

// Shorthand middleware
const isUser = requireMinRole('user');
const isAdmin = requireMinRole('admin');
const isSuperAdmin = requireRole('super_admin');

module.exports = { requireRole, requireMinRole, isUser, isAdmin, isSuperAdmin };
