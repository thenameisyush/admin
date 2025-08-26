import React, { useState } from "react";
import axios from "axios";
import { FaUser, FaLock } from "react-icons/fa";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post("http://localhost:3000/login", {
        username,
        password,
      });
      onLogin(res.data.token, res.data.user);
    } catch (err) {
      setError("Invalid username or password");
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-br from-blue-400 via-pink-300 to-purple-600 p-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white bg-opacity-90 backdrop-blur-md rounded-3xl shadow-2xl w-full max-w-4xl p-12
          flex flex-col md:flex-row md:items-center md:justify-between gap-10 transition-transform duration-300 hover:scale-[1.02]"
      >
        {/* Left side - Welcome message */}
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-5xl font-extrabold text-purple-800 mb-6 tracking-tight">
            Welcome Back! <span className="animate-wave inline-block">👋</span>
          </h2>
          <p className="text-gray-600 text-lg max-w-md mx-auto md:mx-0">
            Please login to access your dashboard and enjoy all the features we offer.
          </p>
        </div>

        {/* Right side - Form */}
        <div className="flex-1 max-w-md mx-auto w-full">
          {error && (
            <p className="bg-red-100 text-red-700 px-4 py-2 rounded mb-6 text-center font-medium">
              {error}
            </p>
          )}

          {/* Username */}
          <div className="relative mb-8">
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="peer w-full px-5 pt-6 pb-2 bg-transparent border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-300 transition"
              placeholder="Username"
            />
            <label
              htmlFor="username"
              className="absolute left-5 top-2 text-gray-600 text-sm transition-all
                peer-placeholder-shown:top-5 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400
                peer-focus:top-2 peer-focus:text-sm peer-focus:text-purple-700 flex items-center gap-2"
            >
              <FaUser /> Username
            </label>
          </div>

          {/* Password */}
          <div className="relative mb-10">
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="peer w-full px-5 pt-6 pb-2 bg-transparent border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-300 transition"
              // placeholder="Password"
            />
            <label
              htmlFor="password"
              className="absolute left-5 top-2 text-gray-600 text-sm transition-all
                peer-placeholder-shown:top-5 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400
                peer-focus:top-2 peer-focus:text-sm peer-focus:text-purple-700 flex items-center gap-2"
            >
              <FaLock /> Password
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl shadow-lg transition"
          >
            Login
          </button>
        </div>
      </form>
    </div>
  );
}

export default Login;
