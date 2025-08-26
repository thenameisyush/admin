import React, { useEffect, useState } from "react";
import axios from "axios";

function UserDashboard({ token }) {
  const [user, setUser] = useState(null);
  const [softwareAssigned, setSoftwareAssigned] = useState([]);
  const [view, setView] = useState("dashboard");
  const [password, setPassword] = useState("");

  // Fetch logged-in user info
  const fetchUserInfo = async () => {
    try {
      const res = await axios.get("http://localhost:3000/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
    } catch (err) {
      console.error("Failed to fetch user info:", err);
    }
  };

  // Fetch assigned software (with cache-busting param)
  const fetchSoftwareAssigned = async () => {
    try {
      const res = await axios.get("http://localhost:3000/user-software", {
        headers: { Authorization: `Bearer ${token}` },
        params: { t: Date.now() }, // Force fresh fetch
      });
      console.log("Updated software list:", res.data.software);
      setSoftwareAssigned(res.data.software || []);
    } catch (err) {
      console.error("Failed to fetch assigned software:", err);
      setSoftwareAssigned([]);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUserInfo();
      fetchSoftwareAssigned();
    }
  }, [token, view]);

  const handlePasswordChange = (e) => {
    e.preventDefault();
    axios
      .post(
        "http://localhost:3000/change-password",
        { password },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(() => {
        alert("Password updated");
        setPassword("");
      })
      .catch(() => alert("Failed to update password"));
  };

  if (!user)
    return (
      <div className="flex items-center justify-center h-full text-gray-600 text-xl font-semibold">
        Loading...
      </div>
    );

  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-gradient-to-br from-purple-100 via-indigo-100 to-white">
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-purple-700 to-indigo-700 text-white shadow-md w-full flex-shrink-0">
        <div className="w-full px-8 py-4 flex justify-between items-center max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold tracking-wide drop-shadow-md">
            👤 User Dashboard
          </h1>
          <div className="flex gap-4">
            {view === "dashboard" && (
              <button
                onClick={fetchSoftwareAssigned}
                className="bg-white text-indigo-700 font-semibold px-4 py-2 rounded-lg shadow hover:bg-indigo-100 transition"
              >
                🔄 Refresh
              </button>
            )}
            <button
              onClick={() =>
                setView(view === "dashboard" ? "profile" : "dashboard")
              }
              className="bg-white text-indigo-700 font-semibold px-5 py-2 rounded-lg shadow hover:bg-indigo-100 transition"
            >
              {view === "dashboard" ? "Profile" : "Back to Dashboard"}
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-grow px-8 py-8 overflow-y-auto max-w-6xl mx-auto">
        {view === "dashboard" ? (
          <>
            <h2 className="text-4xl font-bold mb-8 text-indigo-900">
              Welcome,{" "}
              <span className="text-purple-700 underline decoration-purple-400 decoration-4">
                {user.name}
              </span>{" "}
              🎉
            </h2>

            {softwareAssigned.length ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {softwareAssigned.map((soft) => (
                  <a
                    key={soft._id}
                    href={soft.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white p-6 rounded-2xl shadow-xl border-l-8 border-purple-500 hover:shadow-2xl transition transform hover:-translate-y-1 hover:scale-105"
                  >
                    <h3 className="text-xl font-semibold text-indigo-800 mb-1">
                      💻 {soft.name}
                    </h3>
                    <p className="text-sm text-indigo-400">
                      Click to open software
                    </p>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-indigo-500 text-lg font-medium">
                No software assigned.
              </p>
            )}
          </>
        ) : (
          <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-md mx-auto border border-indigo-300">
            <h2 className="text-3xl font-bold text-indigo-900 mb-8 text-center">
              🧑‍💼 Your Profile
            </h2>
            <div className="mb-8 space-y-4 text-indigo-700">
              <p>
                <span className="font-semibold">Name:</span> {user.name}
              </p>
              <p>
                <span className="font-semibold">Username:</span> {user.username}
              </p>
            </div>

            <form onSubmit={handlePasswordChange}>
              <label className="block text-indigo-700 font-semibold mb-2">
                Change Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="New password"
                className="w-full px-4 py-3 border border-indigo-300 rounded-lg mb-6 focus:outline-none focus:ring-4 focus:ring-purple-300 transition"
              />
              <button
                type="submit"
                className="w-full bg-purple-700 text-white py-3 rounded-lg hover:bg-purple-800 transition font-semibold shadow-lg"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default UserDashboard;
