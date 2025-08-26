import React, { useState, useEffect } from "react";
import axios from "axios";
import { Pencil, Plus, UserPlus } from "lucide-react";

const tabs = ["Software List", "Add Software", "Departments", "Users", "Register User"];

function AdminDashboard({ token }) {
  const [activeTab, setActiveTab] = useState("Software List");

  const [softwareList, setSoftwareList] = useState([]);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [message, setMessage] = useState("");

  // Software add
  const [newSoftwareName, setNewSoftwareName] = useState("");
  const [newSoftwareUrl, setNewSoftwareUrl] = useState("");

  // Department add
  const [newDepartment, setNewDepartment] = useState("");
  const [deptSoftwareIds, setDeptSoftwareIds] = useState([]);

  // Register user
  const [regName, setRegName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regDepartmentId, setRegDepartmentId] = useState("");

  // Department edit states
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [editDepartmentName, setEditDepartmentName] = useState("");
  const [editDeptSoftwareIds, setEditDeptSoftwareIds] = useState([]);

  const headers = { Authorization: `Bearer ${token}` };

  // Load initial data
  useEffect(() => {
    axios
      .all([
        axios.get("http://localhost:3000/software", { headers }),
        axios.get("http://localhost:3000/users", { headers }),
        axios.get("http://localhost:3000/departments", { headers }),
      ])
      .then(
        axios.spread((swRes, usersRes, depsRes) => {
          setSoftwareList(swRes.data);
          setUsers(
            usersRes.data.map((user) => ({
              ...user,
              password: user.password || "dummyPassword123",
            }))
          );
          setDepartments(depsRes.data);
        })
      )
      .catch(() => setMessage("Failed to load initial data"));
  }, [token]);

  // Add new software
  const handleAddSoftware = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await axios.post(
        "http://localhost:3000/software",
        { name: newSoftwareName, url: newSoftwareUrl },
        { headers }
      );
      setSoftwareList((prev) => [...prev, res.data.software]);
      setNewSoftwareName("");
      setNewSoftwareUrl("");
      setMessage("Software added successfully");
    } catch {
      setMessage("Error adding software");
    }
  };

  // Add new department
  const handleAddDepartment = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!newDepartment.trim()) {
      setMessage("Department name is required");
      return;
    }
    try {
      const res = await axios.post(
        "http://localhost:3000/department",
        { name: newDepartment, softwareIds: deptSoftwareIds },
        { headers }
      );
      setDepartments((prev) => [...prev, res.data.department]);
      setNewDepartment("");
      setDeptSoftwareIds([]);
      setMessage("Department added with assigned software");
    } catch {
      setMessage("Failed to add department");
    }
  };

  // Register user
  const handleRegisterUser = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!regDepartmentId) {
      setMessage("Please select a department for the user");
      return;
    }
    try {
      await axios.post(
        "http://localhost:3000/admin/register",
        {
          name: regName,
          username: regUsername,
          password: regPassword,
          role: "user",
          departmentId: regDepartmentId,
        },
        { headers }
      );
      setRegName("");
      setRegUsername("");
      setRegPassword("");
      setRegDepartmentId("");
      setMessage("User registered and assigned to department");

      // Refresh users
      const usersRes = await axios.get("http://localhost:3000/users", { headers });
      setUsers(
        usersRes.data.map((user) => ({
          ...user,
          password: user.password || "dummyPassword123",
        }))
      );
    } catch {
      setMessage("Registration failed");
    }
  };

  // Get software for user's department
  const getSoftwareForUser = (user) => {
    if (!user.department) return [];
    const dept = departments.find((d) => d._id === user.department._id);
    if (!dept || !dept.softwareIds) return [];
    return softwareList.filter((sw) => dept.softwareIds.includes(sw._id));
  };

  // Update user department
  const handleUserDepartmentChange = async (userId, newDeptId) => {
    setMessage("");
    try {
      await axios.patch(
        `http://localhost:3000/users/${userId}`,
        { departmentId: newDeptId },
        { headers }
      );
      setUsers((prevUsers) =>
        prevUsers.map((u) =>
          u._id === userId
            ? {
                ...u,
                department: departments.find((d) => d._id === newDeptId) || null,
              }
            : u
        )
      );
      setMessage("User department updated");
    } catch {
      setMessage("Failed to update user department");
    }
  };

  // Update department
  const handleUpdateDepartment = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await axios.patch(
        `http://localhost:3000/department/${editingDepartment._id}`,
        {
          name: editDepartmentName,
          softwareIds: editDeptSoftwareIds,
        },
        { headers }
      );
      setDepartments((prev) =>
        prev.map((d) => (d._id === editingDepartment._id ? res.data.department : d))
      );
      setEditingDepartment(null);
      setMessage("Department updated successfully");
    } catch {
      setMessage("Failed to update department");
    }
  };

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="p-6 bg-gradient-to-b from-gray-100 to-gray-50 min-h-screen">
      {/* Tabs */}
      <nav className="flex space-x-3 mb-6 overflow-x-auto py-2 px-1 bg-white shadow-md rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setMessage("");
              setEditingDepartment(null);
            }}
            className={`px-5 py-2 rounded-full font-semibold transition-all duration-200 ${
              activeTab === tab
                ? "bg-indigo-600 text-white shadow-lg scale-105"
                : "bg-white text-indigo-600 hover:bg-indigo-100 hover:scale-105"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {message && (
        <p className="mb-4 text-red-600 font-medium text-center animate-pulse">{message}</p>
      )}

     {/* --- SOFTWARE LIST --- */}
{activeTab === "Software List" && (
  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
    {softwareList.length === 0 && (
      <p className="text-gray-500 text-center col-span-full">No software available.</p>
    )}
    {softwareList.map((sw) => (
      <div
        key={sw._id}
        className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-shadow duration-300 p-5 flex flex-col justify-between border-t-4 border-indigo-500"
      >
        {/* Header / Name */}
        <h3 className="text-indigo-700 font-bold text-lg mb-3">{sw.name}</h3>

        {/* Optional description or icon */}
        <div className="flex-1">
          <p className="text-gray-600 text-sm mb-3">Click below to open the software.</p>
        </div>

        {/* Open button */}
        <a
          href={sw.url}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-gradient-to-r from-indigo-500 to-indigo-700 text-white px-4 py-2 rounded-xl font-semibold text-center hover:scale-105 transition-transform duration-200 shadow-md flex items-center justify-center gap-2"
        >
          Open <Plus className="w-4 h-4" />
        </a>
      </div>
    ))}
  </div>
)}

      {/* --- ADD SOFTWARE --- */}
      {activeTab === "Add Software" && (
        <form
          className="max-w-md mx-auto space-y-4 bg-white p-6 rounded-2xl shadow-lg border border-gray-200"
          onSubmit={handleAddSoftware}
        >
          <div>
            <label className="block font-semibold mb-1">Software Name</label>
            <input
              type="text"
              value={newSoftwareName}
              onChange={(e) => setNewSoftwareName(e.target.value)}
              className="border rounded-lg w-full p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">URL</label>
            <input
              type="url"
              value={newSoftwareUrl}
              onChange={(e) => setNewSoftwareUrl(e.target.value)}
              className="border rounded-lg w-full p-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-gradient-to-r from-indigo-500 to-indigo-700 text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition-transform duration-200 shadow-md flex items-center justify-center gap-2"
          >
            Add Software <Plus className="w-5 h-5" />
          </button>
        </form>
      )}

      {/* --- DEPARTMENTS --- */}
{activeTab === "Departments" && (
  <div className="max-w-4xl mx-auto space-y-6">
    {/* Add Department */}
    <form
      onSubmit={handleAddDepartment}
      className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 space-y-4 flex flex-col md:flex-row md:items-end md:space-x-4 md:space-y-0"
    >
      <div className="flex-1">
        <label className="block font-semibold mb-1">Department Name</label>
        <input
          type="text"
          placeholder="Department Name"
          value={newDepartment}
          onChange={(e) => setNewDepartment(e.target.value)}
          className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-400"
          required
        />
      </div>
      <div className="flex-1">
        <label className="block font-semibold mb-1">Assign Software</label>
        <div className="max-h-32 overflow-auto border rounded p-2 flex flex-wrap gap-2">
          {softwareList.length === 0 && <span className="text-gray-500">No software</span>}
          {softwareList.map((sw) => (
            <label key={sw._id} className="flex items-center space-x-1 bg-gray-100 px-2 py-1 rounded-full hover:bg-indigo-100 cursor-pointer">
              <input
                type="checkbox"
                checked={deptSoftwareIds.includes(sw._id)}
                onChange={(e) => {
                  if (e.target.checked) setDeptSoftwareIds((prev) => [...prev, sw._id]);
                  else setDeptSoftwareIds((prev) => prev.filter((id) => id !== sw._id));
                }}
              />
              <span className="text-sm">{sw.name}</span>
            </label>
          ))}
        </div>
      </div>
      <button className="bg-gradient-to-r from-green-400 to-green-600 text-white px-5 py-3 rounded-xl font-bold hover:scale-105 transition-transform duration-200 flex items-center gap-2 mt-3 md:mt-0">
        <Plus className="w-4 h-4" /> Add Department
      </button>
    </form>

    {/* Departments List */}
    <div className="grid md:grid-cols-2 gap-4">
      {departments.length === 0 && <p className="text-gray-500 text-center col-span-2">No departments found.</p>}
      {departments.map((dept) => (
        <div
          key={dept._id}
          className="bg-white p-5 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col space-y-3"
        >
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-indigo-600 text-lg">{dept.name}</h4>
            <button
              onClick={() => {
                setEditingDepartment(dept);
                setEditDepartmentName(dept.name);
                setEditDeptSoftwareIds(dept.softwareIds || []);
              }}
              className="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-3 py-1 rounded-full flex items-center gap-1 font-semibold"
            >
              <Pencil className="w-4 h-4" /> Edit
            </button>
          </div>
          {/* Assigned software badges */}
          <div className="flex flex-wrap gap-2">
            {dept.softwareIds && dept.softwareIds.length > 0 ? (
              dept.softwareIds.map((swId) => {
                const sw = softwareList.find((s) => s._id === swId);
                return sw ? (
                  <span key={sw._id} className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full text-sm">
                    {sw.name}
                  </span>
                ) : null;
              })
            ) : (
              <span className="text-gray-400 text-sm">No software assigned</span>
            )}
          </div>
        </div>
      ))}
    </div>

    {/* Edit Department Form (Modal style) */}
    {editingDepartment && (
      <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
        <form
          onSubmit={handleUpdateDepartment}
          className="bg-white p-6 rounded-2xl shadow-lg w-96 space-y-4"
        >
          <h4 className="font-bold text-lg text-indigo-600 flex items-center gap-2">
            <Pencil className="w-5 h-5" /> Edit {editingDepartment.name}
          </h4>
          <input
            type="text"
            value={editDepartmentName}
            onChange={(e) => setEditDepartmentName(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-400"
            required
          />
          <div className="max-h-48 overflow-auto border rounded p-2 flex flex-wrap gap-2">
            {softwareList.map((sw) => (
              <label
                key={sw._id}
                className="flex items-center space-x-1 bg-gray-100 px-2 py-1 rounded-full hover:bg-indigo-100 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={editDeptSoftwareIds.includes(sw._id)}
                  onChange={(e) => {
                    if (e.target.checked)
                      setEditDeptSoftwareIds((prev) => [...prev, sw._id]);
                    else
                      setEditDeptSoftwareIds((prev) => prev.filter((id) => id !== sw._id));
                  }}
                />
                <span className="text-sm">{sw.name}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end space-x-3">
            <button className="bg-indigo-600 text-white px-5 py-2 rounded-xl font-semibold hover:scale-105 transition-transform duration-200">
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditingDepartment(null)}
              className="bg-gray-400 text-white px-5 py-2 rounded-xl font-semibold hover:scale-105 transition-transform duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )}
  </div>
)}


      {/* --- USERS --- */}
      {activeTab === "Users" && (
        <div className="space-y-5 max-w-4xl mx-auto">
          {users.length === 0 && <p className="text-gray-500 text-center">No users found.</p>}
          {users.map((user) => (
            <div
              key={user._id}
              className="p-5 border rounded-2xl bg-white shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col space-y-2"
            >
              <div className="flex justify-between items-center">
                <p className="text-lg font-semibold">{user.name}</p>
                <span
                  className={`px-2 py-1 rounded-full text-sm font-semibold ${
                    user.role === "admin" ? "bg-red-200 text-red-800" : "bg-green-200 text-green-800"
                  }`}
                >
                  {user.role.toUpperCase()}
                </span>
              </div>
              <p className="text-gray-700">@{user.username}</p>
              <p className="text-xs font-mono bg-gray-100 rounded px-1 inline-block mt-1">
                Password: {user.password}
              </p>
              <div>
                <label className="block font-semibold text-sm mb-1">Department</label>
                <select
                  value={user.department?._id || ""}
                  onChange={(e) => handleUserDepartmentChange(user._id, e.target.value)}
                  className="border rounded-lg p-2 w-full max-w-xs focus:ring-2 focus:ring-indigo-400"
                >
                  <option value="">-- None --</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2">
                <strong className="text-sm text-gray-600">Software Access:</strong>
                <ul className="list-disc ml-5 mt-1 text-gray-700">
                  {getSoftwareForUser(user).map((sw) => (
                    <li key={sw._id}>{sw.name}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- REGISTER USER --- */}
      {activeTab === "Register User" && (
        <form
          onSubmit={handleRegisterUser}
          className="max-w-md space-y-4 bg-white p-6 rounded-2xl shadow-lg border border-gray-200 mx-auto"
        >
          <h3 className="text-xl font-bold flex items-center gap-2">
            <UserPlus className="w-5 h-5" /> Register User
          </h3>
          <input
            type="text"
            placeholder="Name"
            value={regName}
            onChange={(e) => setRegName(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-400"
            required
          />
          <input
            type="text"
            placeholder="Username"
            value={regUsername}
            onChange={(e) => setRegUsername(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-400"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-400"
            required
          />
          <select
            value={regDepartmentId}
            onChange={(e) => setRegDepartmentId(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-400"
            required
          >
            <option value="">-- Select Department --</option>
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>
                {dept.name}
              </option>
            ))}
          </select>
          <button className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition-transform duration-200 shadow-md flex items-center justify-center gap-2">
            Register <UserPlus className="w-5 h-5" />
          </button>
        </form>
      )}
    </div>
  );
}

export default AdminDashboard;
