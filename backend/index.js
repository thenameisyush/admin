// Get current logged-in user info
app.get('/me', authMiddleware, (req, res) => {
  const { _id, name, username, role, assignedTaskId } = req.user;
  res.json({ user: { _id, name, username, role, assignedTaskId } });
});
