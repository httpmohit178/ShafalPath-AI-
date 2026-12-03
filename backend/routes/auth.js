const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const crypto = require('crypto');
const { recordDailyActivity } = require('../utils/streak');

const router = express.Router();
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validUsername = (value) => /^[a-zA-Z0-9][a-zA-Z0-9_.]{1,18}[a-zA-Z0-9]$/.test(value);
const validPassword = (value) => typeof value === 'string' && value.length >= 8 && value.length <= 128 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value);
const passwordHelp = 'Use 8-128 characters with at least one uppercase letter, lowercase letter, number, and symbol.';
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const hasJwtSecret = (res) => {
  if (process.env.JWT_SECRET) return true;
  res.status(503).json({ error: 'JWT_SECRET is missing. Add it to backend/.env before creating or signing into accounts.' });
  return false;
};
const publicUser = (user) => { const value = user.toObject ? user.toObject() : { ...user }; delete value.password; delete value.passwordResetTokenHash; delete value.passwordResetExpires; return value; };
const emailFilter = (email) => ({ email: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });

router.post('/register', async (req, res) => {
  try {
    if (!hasJwtSecret(res)) return;
    const { password, targetRole, degree } = req.body;
    const username = String(req.body.username || req.body.name || '').trim().toLowerCase();
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
    if (!username || !normalizedEmail || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required.' });
    }
    if (!validUsername(username)) return res.status(400).json({ error: 'Username must be 3-20 characters, begin/end with a letter or number, and use only letters, numbers, dots, or underscores.' });
    if (!validEmail(normalizedEmail)) return res.status(400).json({ error: 'Enter a valid email address with @ and a domain (for example, name@gmail.com).' });
    if (!validPassword(password)) return res.status(400).json({ error: passwordHelp });
    const exists = await User.findOne({ $or: [emailFilter(normalizedEmail), { username }] });
    if (exists) return res.status(400).json({ error: exists.username === username ? 'That username is already taken.' : 'Email already registered.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const displayName = String(req.body.name || '').trim().slice(0, 60) || username;
    const user = await User.create({
      name: displayName,
      username,
      email: normalizedEmail,
      password: hashedPassword,
      targetRole: targetRole || 'Software Engineer',
      degree: degree || 'Other / not listed',
      badges: ['First Step'],
      activityLog: [{ date: new Date().toISOString().split('T')[0], title: 'Joined SafalPath', score: 40 }]
    });

    res.json({ token: signToken(user._id), user: publicUser(user), levelInfo: user.getLevelInfo() });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'That username or email is already in use.' });
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    if (!hasJwtSecret(res)) return;
    const { password } = req.body;
    const identifier = String(req.body.email || req.body.identifier || '').trim().toLowerCase();
    if (!identifier || !password) return res.status(400).json({ error: 'Email or username and password are required.' });
    if (!validEmail(identifier) && !validUsername(identifier)) return res.status(400).json({ error: 'Enter a valid email address or username.' });
    const user = await User.findOne(validEmail(identifier) ? emailFilter(identifier) : { username: identifier });
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    recordDailyActivity(user);
    await user.save();

    res.json({ token: signToken(user._id), user: publicUser(user), levelInfo: user.getLevelInfo() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/google', async (req, res) => {
  try {
    if (!hasJwtSecret(res)) return;
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const credential = String(req.body.credential || '');
    if (!clientId) return res.status(503).json({ error: 'Google sign-in is not configured. Add GOOGLE_CLIENT_ID to the backend and VITE_GOOGLE_CLIENT_ID to the frontend.' });
    if (!credential || credential.length > 10000) return res.status(400).json({ error: 'Google did not return a valid sign-in credential.' });
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, { signal: AbortSignal.timeout(8000) });
    const claims = await response.json().catch(() => ({}));
    const tokenExpired = Number(claims.exp) * 1000 <= Date.now();
    if (!response.ok || claims.aud !== clientId || !['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss) || claims.email_verified !== 'true' || tokenExpired || !claims.sub || !validEmail(String(claims.email || ''))) return res.status(401).json({ error: 'Google could not verify this account. Try again or use email and password.' });
    const email = String(claims.email).toLowerCase();
    const user = await User.findOne(emailFilter(email));
    if (!user) return res.status(404).json({ error: 'Google sign-in is for existing accounts only. Create an account with email and password first.' });
    if (!user.name && claims.name) user.name = claims.name;
    recordDailyActivity(user);
    await user.save();
    res.json({ token: signToken(user._id), user: publicUser(user), levelInfo: user.getLevelInfo() });
  } catch (err) {
    res.status(502).json({ error: err.name === 'TimeoutError' ? 'Google sign-in timed out. Try again.' : 'Google sign-in could not be completed. Try again.' });
  }
});

router.post('/forgot-password', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address with @ and a domain.' });
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM || !process.env.FRONTEND_URL) return res.status(503).json({ error: 'Password reset email is not configured. Set RESEND_API_KEY, MAIL_FROM, and FRONTEND_URL on the backend.' });
  try {
    const user = await User.findOne(emailFilter(email));
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.passwordResetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
      user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();
      const link = `${process.env.FRONTEND_URL.replace(/\/$/, '')}/forgot-password?token=${token}`;
      const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.MAIL_FROM, to: [email], subject: 'Reset your SafalPath password', html: `<p>Use this link to choose a new SafalPath password. It expires in 30 minutes.</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, ignore this email.</p>` }) });
      if (!response.ok) { user.passwordResetTokenHash = ''; user.passwordResetExpires = null; await user.save(); throw new Error('Reset email could not be sent. Check the email provider settings.'); }
    }
    res.json({ message: 'If an account exists for that email, a password reset link has been sent.' });
  } catch (err) { res.status(502).json({ error: err.message || 'Could not send the password reset email.' }); }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !validPassword(password)) return res.status(400).json({ error: `Use a valid reset link. ${passwordHelp}` });
    const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');
    const user = await User.findOne({ passwordResetTokenHash: tokenHash, passwordResetExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ error: 'This password reset link is invalid or expired. Request a new one.' });
    user.password = await bcrypt.hash(String(password), 10); user.passwordResetTokenHash = ''; user.passwordResetExpires = null; await user.save();
    res.json({ message: 'Password updated. You can now log in.' });
  } catch (err) { res.status(500).json({ error: 'Could not update the password. Request a fresh reset link and try again.' }); }
});

router.get('/me', auth, async (req, res) => {
  res.json({ user: publicUser(req.user), levelInfo: req.user.getLevelInfo() });
});

module.exports = router;
