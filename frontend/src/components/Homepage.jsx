import React from "react";
import { useNavigate } from "react-router-dom";

function HomePage() {
  const navigate = useNavigate();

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
        <h1 className="text-3xl font-bold cursor-pointer" onClick={() => navigate("/")}>
          🚀 Software Portal
        </h1>
        <button
          onClick={() => navigate("/login")}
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

export default HomePage;
