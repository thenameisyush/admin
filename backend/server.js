const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3000;
const JWT_SECRET = "your_secret_key_here"; // Best practice hai ise env variable mein store karna

// CORS and JSON parsing setup
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/mydatabase", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch((err) => console.error("MongoDB connection error:", err));

// Schemas
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: { type: String, default: "user", enum: ["admin", "user"] },
  assignedSoftware: [{ type: mongoose.Schema.Types.ObjectId, ref: "Software" }],
  department: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null },
});

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  softwareIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Software" }],
});

const softwareSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
});

const User = mongoose.model("User", userSchema);
const Department = mongoose.model("Department", departmentSchema);
const Software = mongoose.model("Software", softwareSchema);

// Auth middleware
async function authMiddleware(req, res, next) {
  try {
    const header = req.headers["authorization"];
    if (!header) return res.status(401).json({ message: "Authorization header missing" });

    const parts = header.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer")
      return res.status(401).json({ message: "Invalid token format" });

    const token = parts[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.userId);
    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = user;
    next();
  } catch (err) {
    console.error("Auth error:", err);
    res.status(401).json({ message: "Authentication failed" });
  }
}

// LOGIN
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Username and password required" });

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: "Invalid username or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid username or password" });

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: "1d" });
    res.json({
      token,
      user: { id: user._id, name: user.name, role: user.role, username: user.username },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ADMIN: Register user
app.post("/admin/register", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden: Admin only" });

  const { username, password, name, role = "user", departmentId } = req.body;
  if (!username || !password || !name)
    return res.status(400).json({ message: "All fields required" });

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: "Username already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword, name, role });

    if (departmentId && mongoose.Types.ObjectId.isValid(departmentId)) {
      const department = await Department.findById(departmentId);
      if (!department)
        return res.status(404).json({ message: "Department not found" });

      newUser.department = departmentId;

      if (Array.isArray(department.softwareIds)) {
        newUser.assignedSoftware = department.softwareIds;
      }
    }

    await newUser.save();
    res.json({ message: "User registered successfully", user: { id: newUser._id, name: newUser.name } });
  } catch (err) {
    console.error("Registration failed:", err);
    res.status(500).json({ message: "Registration failed" });
  }
});

// ADMIN: Get users
app.get("/users", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden: Admin only" });

  try {
    const users = await User.find({ role: { $ne: "admin" } })
      .populate("department", "name")
      .populate("assignedSoftware", "name url")
      .select("-password");
    res.json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Error fetching users" });
  }
});

// PATCH /users/:id – Update user’s department & assignedSoftware
app.patch("/users/:id", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden: Admin only" });

  const { id } = req.params;
  const { departmentId } = req.body;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json({ message: "Invalid user ID" });

  try {
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (departmentId && mongoose.Types.ObjectId.isValid(departmentId)) {
      const dept = await Department.findById(departmentId);
      if (!dept) return res.status(404).json({ message: "Department not found" });

      user.department = departmentId;
      user.assignedSoftware = Array.isArray(dept.softwareIds) ? dept.softwareIds : [];
    } else {
      user.department = null;
      user.assignedSoftware = [];
    }

    await user.save();

    const updatedUser = await User.findById(id)
      .populate("department", "name")
      .populate("assignedSoftware", "name url");

    res.json({ message: "User updated", user: updatedUser });
  } catch (err) {
    console.error("Failed to update user:", err);
    res.status(500).json({ message: "Failed to update user" });
  }
});

// GET /me
app.get("/me", authMiddleware, async (req, res) => {
  const user = req.user;
  res.json({ id: user._id, name: user.name, username: user.username, role: user.role });
});

// GET assigned software for logged-in user
app.get("/user-software", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("assignedSoftware", "name url");
    res.json({ software: user.assignedSoftware || [] });
  } catch (err) {
    console.error("Failed to fetch user software:", err);
    res.status(500).json({ message: "Failed to fetch user software" });
  }
});

// ADMIN: Add software
app.post("/software", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden: Admin only" });

  const { name, url } = req.body;
  if (!name || !url)
    return res.status(400).json({ message: "All fields required" });

  try {
    const software = new Software({ name, url });
    await software.save();
    res.json({ message: "Software added", software });
  } catch (err) {
    console.error("Failed to add software:", err);
    res.status(500).json({ message: "Failed to add software" });
  }
});

// GET all software
app.get("/software", authMiddleware, async (req, res) => {
  try {
    const softwareList = await Software.find();
    res.json(softwareList);
  } catch (err) {
    console.error("Failed to fetch software:", err);
    res.status(500).json({ message: "Failed to fetch software" });
  }
});

// ASSIGN software to user
app.post("/assign-software", authMiddleware, async (req, res) => {
  const { userId, softwareIds } = req.body;
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden: Admin only" });
  if (!userId || !Array.isArray(softwareIds))
    return res.status(400).json({ message: "Invalid input" });

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const validIds = softwareIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
    const softwareExists = await Software.find({ _id: { $in: validIds } });
    if (softwareExists.length !== validIds.length)
      return res.status(400).json({ message: "Some software IDs are invalid" });

    user.assignedSoftware = validIds;
    await user.save();

    const updatedUser = await User.findById(userId).populate("assignedSoftware", "name url");
    res.json({ message: "Software assigned successfully", software: updatedUser.assignedSoftware });
  } catch (err) {
    console.error("Error assigning software:", err);
    res.status(500).json({ message: "Failed to assign software" });
  }
});

// REMOVE software from user
app.post("/remove-software", authMiddleware, async (req, res) => {
  const { userId, softwareId } = req.body;
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden: Admin only" });
  if (!userId || !softwareId)
    return res.status(400).json({ message: "userId and softwareId required" });

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.assignedSoftware = user.assignedSoftware.filter((id) => id.toString() !== softwareId);
    await user.save();
    res.json({ message: "Software removed" });
  } catch (err) {
    console.error("Failed to remove software:", err);
    res.status(500).json({ message: "Failed to remove software" });
  }
});

// ADMIN: Add department
app.post("/department", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden: Admin only" });

  const { name } = req.body;
  if (!name) return res.status(400).json({ message: "Name required" });

  try {
    const existing = await Department.findOne({ name });
    if (existing) return res.status(400).json({ message: "Department already exists" });

    const dept = new Department({ name });
    await dept.save();
    res.json({ message: "Department added", department: dept });
  } catch (err) {
    console.error("Failed to add department:", err);
    res.status(500).json({ message: "Failed to add department" });
  }
});

// PATCH department
app.patch("/department/:id", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden: Admin only" });

  const { id } = req.params;
  const { name, softwareIds } = req.body;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json({ message: "Invalid department ID" });

  try {
    const department = await Department.findById(id);
    if (!department) return res.status(404).json({ message: "Department not found" });

    if (name) department.name = name;
    if (Array.isArray(softwareIds)) department.softwareIds = softwareIds.filter((i) => mongoose.Types.ObjectId.isValid(i));
    await department.save();
    res.json({ message: "Department updated", department });
  } catch (err) {
    console.error("Failed to update department:", err);
    res.status(500).json({ message: "Failed to update department" });
  }
});

// GET departments
app.get("/departments", authMiddleware, async (req, res) => {
  try {
    const list = await Department.find();
    res.json(list);
  } catch (err) {
    console.error("Failed to get departments:", err);
    res.status(500).json({ message: "Failed to get departments" });
  }
});

// DELETE department
app.delete("/department/:id", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden: Admin only" });

  const deptId = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(deptId))
    return res.status(400).json({ message: "Invalid department ID" });

  try {
    await Department.findByIdAndDelete(deptId);
    await User.updateMany({ department: deptId }, { $set: { department: null, assignedSoftware: [] } });
    res.json({ message: "Department deleted and unassigned from users" });
  } catch (err) {
    console.error("Failed to delete department:", err);
    res.status(500).json({ message: "Failed to delete department" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
