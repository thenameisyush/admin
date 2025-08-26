import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminDashboard from "./components/AdminDashboard";
import UserDashboard from "./components/UserDashboard";

function HomePage({ onLoginClick }) {
  const features = [
    "Easy User Management",
    "Assign Software Quickly",
    "Secure Authentication",
    "Update Profile & Password",
    "Responsive & Modern UI",
    "Real-time Data Updates",
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <h1 className="text-3xl font-bold cursor-pointer">🚀 Software Portal</h1>
        <button
          onClick={onLoginClick}
          className="bg-white text-indigo-700 font-semibold px-5 py-2 rounded hover:bg-gray-100 transition"
        >
          Login
        </button>
      </nav>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col items-center justify-center bg-gradient-to-r from-indigo-50 to-blue-50 px-6 py-20 text-center">
        <h2 className="text-5xl font-extrabold text-indigo-700 mb-6">
          Manage Your Software & Users Effortlessly
        </h2>
        <p className="text-lg text-gray-700 max-w-xl mb-10">
          A powerful dashboard for admins and users to manage software assignments, profiles, and more — all in one place.
        </p>

        {/* Features list */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl w-full">
          {features.map((feat, idx) => (
            <li
              key={idx}
              className="bg-white shadow-md rounded-lg p-6 flex items-center space-x-4 hover:shadow-lg transition cursor-default"
            >
              <span className="text-indigo-600 text-3xl">✔️</span>
              <span className="text-gray-800 font-semibold">{feat}</span>
            </li>
          ))}
        </ul>
      </main>

      {/* Footer */}
      <footer className="bg-indigo-700 text-white text-center py-4 mt-auto">
        <p>© 2025 Software Portal. All rights reserved.</p>
      </footer>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  // Load token & user from localStorage on mount, check expiry
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    const expiry = localStorage.getItem("tokenExpiry");

    if (savedToken && savedUser && expiry) {
      const now = Date.now();
      if (now < Number(expiry)) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } else {
        // Token expired
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("tokenExpiry");
      }
    }
  }, []);

  const handleLogin = (token, user) => {
    setToken(token);
    setUser(user);
    setShowRegister(false);
    setShowLogin(false);

    const expiryTime = Date.now() + 24 * 60 * 60 * 1000; // 24 hours in ms

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("tokenExpiry", expiryTime.toString());
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setShowLogin(false);
    setShowRegister(false);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("tokenExpiry");
  };

  // When logged in, show dashboard with logout navbar
  if (token) {
    return (
      <div className="flex flex-col min-h-screen">
        <nav className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-4 flex justify-between items-center shadow-md">
          <div>
            <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
            <p className="text-sm text-indigo-300">Role: {user.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-500 px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </nav>

        <main className="flex-grow overflow-hidden p-6">
          {user.role === "admin" ? (
            <AdminDashboard token={token} setShowRegister={setShowRegister} />
          ) : (
            <UserDashboard token={token} user={user} />
          )}
        </main>
      </div>
    );
  }

  // If user not logged in, show HomePage or Login/Register form on demand
  return (
    <>
      {showLogin ? (
        <div className="h-screen w-screen flex items-center justify-center bg-gray-100 p-4 overflow-hidden">
          <div className="max-w-md w-full bg-white p-8 rounded shadow">
            <Login
              onLogin={handleLogin}
              onShowRegister={() => {
                setShowLogin(false);
                setShowRegister(true);
              }}
            />
            <button
              className="mt-4 text-indigo-600 underline"
              onClick={() => setShowLogin(false)}
            >
              Back to Home
            </button>
          </div>
        </div>
      ) : showRegister ? (
        <div className="h-screen w-screen flex items-center justify-center bg-gray-100 p-4 overflow-hidden">
          <div className="max-w-md w-full bg-white p-8 rounded shadow">
            <Register
              onRegister={() => {
                setShowRegister(false);
                setShowLogin(true);
              }}
            />
            <button
              className="mt-4 text-indigo-600 underline"
              onClick={() => setShowRegister(false)}
            >
              Back to Home
            </button>
          </div>
        </div>
      ) : (
        <HomePage onLoginClick={() => setShowLogin(true)} />
      )}
    </>
  );
}

export default App;
