const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  setRefreshCookie,
} = require('../utils/tokens');
const logAudit = require('../utils/audit');

const register = async (req, res, next) => {
  try {
    const { name, email, password, organizationName } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    const organizationId = new mongoose.Types.ObjectId();
    const user = new User({
      name,
      email,
      password,
      role: 'admin',
      organizationName: organizationName || 'GenNexx Global Private Limited',
      organizationId,
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshTokenHash = hashToken(refreshToken);
    user.lastLoginAt = new Date();
    await user.save();

    setRefreshCookie(res, refreshToken);
    res.status(201).json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationName: user.organizationName,
      },
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password +refreshTokenHash');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshTokenHash = hashToken(refreshToken);
    user.lastLoginAt = new Date();
    await user.save();

    setRefreshCookie(res, refreshToken);
    req.user = user;
    await logAudit({ req, action: 'USER_LOGIN', entityType: 'User', entityId: user._id });

    res.json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationName: user.organizationName,
      },
    });
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res) => {
  try {
    const token = req.cookies?.nf_refresh_token;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Refresh token missing.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.sub).select('+refreshTokenHash');

    if (!user || user.refreshTokenHash !== hashToken(token)) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    user.refreshTokenHash = hashToken(newRefreshToken);
    await user.save();

    setRefreshCookie(res, newRefreshToken);
    res.json({ success: true, accessToken: newAccessToken });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expired. Please login again.' });
  }
};

const logout = async (req, res) => {
  try {
    const token = req.cookies?.nf_refresh_token;
    if (token) {
      const user = await User.findOne({ refreshTokenHash: hashToken(token) }).select('+refreshTokenHash');
      if (user) {
        user.refreshTokenHash = undefined;
        await user.save();
      }
    }
    res.clearCookie('nf_refresh_token', { path: '/api/v1/auth' });
    res.json({ success: true, message: 'Logged out securely.' });
  } catch (err) {
    res.json({ success: true, message: 'Logged out.' });
  }
};

const me = async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      organizationName: req.user.organizationName,
    },
  });
};

module.exports = { register, login, refresh, logout, me };
