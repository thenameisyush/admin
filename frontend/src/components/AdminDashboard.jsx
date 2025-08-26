import React, { useState, useEffect } from "react";
import axios from "axios";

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
          // Fix: Add dummy password for testing purpose if not present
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

  // Add new department + assign software apps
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

  // Register user with department assignment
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

  // Get software assigned to a user's department
  const getSoftwareForUser = (user) => {
    if (!user.department) return [];
    const dept = departments.find((d) => d._id === user.department._id);
    if (!dept || !dept.softwareIds) return [];
    return softwareList.filter((sw) => dept.softwareIds.includes(sw._id));
  };

  // Handle user department update (from Departments tab)
  const handleUserDepartmentChange = async (userId, newDeptId) => {
    setMessage("");
    try {
      await axios.patch(
        `http://localhost:3000/users/${userId}`,
        { departmentId: newDeptId },
        { headers }
      );
      // Update users state locally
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

  // Handle department update (edit form submit)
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
      // Update local departments state
      setDepartments((prev) =>
        prev.map((d) => (d._id === editingDepartment._id ? res.data.department : d))
      );
      setEditingDepartment(null);
      setMessage("Department updated successfully");
    } catch {
      setMessage("Failed to update department");
    }
  };

  // Clear message after 4 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <nav className="flex space-x-3 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setMessage("");
              setEditingDepartment(null); // clear editing state when changing tab
            }}
            className={`px-4 py-2 rounded font-semibold ${
              activeTab === tab
                ? "bg-indigo-600 text-white"
                : "bg-white text-indigo-600 hover:bg-indigo-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {message && <p className="mb-4 text-red-600 font-medium">{message}</p>}

      {/* Software List */}
      {activeTab === "Software List" && (
        <ul className="space-y-2 max-w-xl">
          {softwareList.length === 0 && <p>No software available.</p>}
          {softwareList.map((sw) => (
            <li key={sw._id} className="border p-3 rounded bg-white shadow">
              <a
                href={sw.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-700 font-semibold underline"
              >
                {sw.name}
              </a>
            </li>
          ))}
        </ul>
      )}

      {/* Add Software */}
      {activeTab === "Add Software" && (
        <form className="max-w-md space-y-4" onSubmit={handleAddSoftware}>
          <div>
            <label className="block font-semibold mb-1">Software Name</label>
            <input
              type="text"
              value={newSoftwareName}
              onChange={(e) => setNewSoftwareName(e.target.value)}
              className="border rounded w-full p-2"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">URL</label>
            <input
              type="url"
              value={newSoftwareUrl}
              onChange={(e) => setNewSoftwareUrl(e.target.value)}
              className="border rounded w-full p-2"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-indigo-600 text-white px-4 py-2 rounded font-semibold"
          >
            Add Software
          </button>
        </form>
      )}

      {/* Departments */}
      {activeTab === "Departments" && (
        <div>
          {/* Add new department */}
          <form
            onSubmit={handleAddDepartment}
            className="mb-4 max-w-md space-y-3 p-4 border rounded bg-white shadow"
          >
            <div>
              <label className="block font-semibold mb-1">New Department Name</label>
              <input
                type="text"
                placeholder="Department Name"
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                required
                className="border p-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Assign Software Access</label>
              <div className="max-h-48 overflow-auto border rounded p-2 space-y-1">
                {softwareList.map((sw) => (
                  <label key={sw._id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={deptSoftwareIds.includes(sw._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setDeptSoftwareIds((prev) => [...prev, sw._id]);
                        } else {
                          setDeptSoftwareIds((prev) =>
                            prev.filter((id) => id !== sw._id)
                          );
                        }
                      }}
                    />
                    <span>{sw.name}</span>
                  </label>
                ))}
                {softwareList.length === 0 && (
                  <p className="text-gray-500">No software available to assign</p>
                )}
              </div>
            </div>
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded font-semibold"
            >
              Add Department
            </button>
          </form>

          {/* Departments list with Edit button */}
          <div className="mb-4">
            {departments.map((dept) => (
              <div
                key={dept._id}
                className="border rounded p-3 bg-white mb-2 flex justify-between items-center"
              >
                <h3 className="font-semibold">{dept.name}</h3>
                <button
                  onClick={() => {
                    setEditingDepartment(dept);
                    setEditDepartmentName(dept.name);
                    setEditDeptSoftwareIds(dept.softwareIds || []);
                  }}
                  className="text-indigo-600 hover:underline"
                >
                  Edit
                </button>
              </div>
            ))}
            {departments.length === 0 && <p>No departments found.</p>}
          </div>

          {/* Edit Department Form */}
          {editingDepartment && (
            <form
              onSubmit={handleUpdateDepartment}
              className="p-4 border rounded bg-gray-100 max-w-md"
            >
              <h4 className="font-semibold mb-3">Edit Department: {editingDepartment.name}</h4>
              <div>
                <label className="block font-semibold mb-1">Department Name</label>
                <input
                  type="text"
                  value={editDepartmentName}
                  onChange={(e) => setEditDepartmentName(e.target.value)}
                  className="border p-2 rounded w-full mb-3"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Software Access</label>
                <div className="max-h-48 overflow-auto border rounded p-2 space-y-1 mb-3">
                  {softwareList.map((sw) => (
                    <label key={sw._id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={editDeptSoftwareIds.includes(sw._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditDeptSoftwareIds((prev) => [...prev, sw._id]);
                          } else {
                            setEditDeptSoftwareIds((prev) =>
                              prev.filter((id) => id !== sw._id)
                            );
                          }
                        }}
                      />
                      <span>{sw.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-4 py-2 rounded font-semibold"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingDepartment(null)}
                  className="bg-gray-400 text-white px-4 py-2 rounded font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Users */}
      {activeTab === "Users" && (
        <div className="space-y-4 max-w-4xl">
          {users.length === 0 && <p>No users found.</p>}
          {users.map((user) => (
            <div
              key={user._id}
              className="p-3 border rounded bg-white shadow flex flex-col space-y-1"
            >
              <p>
                <strong>Name:</strong> {user.name}
              </p>
              <p>
                <strong>Username:</strong> {user.username}
              </p>
              <p
                className="text-xs text-gray-600 font-mono bg-gray-100 rounded px-1 inline-block mt-1"
                style={{ userSelect: "all" }}
              >
                Password: {user.password}
              </p>
              <p>
                <strong>Role:</strong> {user.role}
              </p>
              <div>
                <label className="block font-semibold text-sm mb-1">Department</label>
                <select
                  value={user.department?._id || ""}
                  onChange={(e) => handleUserDepartmentChange(user._id, e.target.value)}
                  className="border rounded p-1 w-full max-w-xs"
                >
                  <option value="">-- None --</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              {/* List software assigned to user's department */}
              <div className="mt-2">
                <strong>Software Access:</strong>
                <ul className="list-disc ml-5">
                  {getSoftwareForUser(user).map((sw) => (
                    <li key={sw._id}>{sw.name}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Register User */}
      {activeTab === "Register User" && (
        <form
          onSubmit={handleRegisterUser}
          className="max-w-md space-y-4 bg-white p-4 rounded shadow"
        >
          <div>
            <label className="block font-semibold mb-1">Name</label>
            <input
              type="text"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              required
              className="border p-2 rounded w-full"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Username</label>
            <input
              type="text"
              value={regUsername}
              onChange={(e) => setRegUsername(e.target.value)}
              required
              className="border p-2 rounded w-full"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Password</label>
            <input
              type="password"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              required
              className="border p-2 rounded w-full"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Assign Department</label>
            <select
              value={regDepartmentId}
              onChange={(e) => setRegDepartmentId(e.target.value)}
              required
              className="border p-2 rounded w-full"
            >
              <option value="">-- Select Department --</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="bg-indigo-600 text-white px-4 py-2 rounded font-semibold"
          >
            Register User
          </button>
        </form>
      )}
    </div>
  );
}

export default AdminDashboard;
