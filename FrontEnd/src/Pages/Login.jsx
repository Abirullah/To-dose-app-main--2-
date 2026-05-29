import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../lib/api";
import AuthShell from "../Components/AuthShell";
import { storeAuthSession } from "../lib/authSession";
import { useTheme } from "../context/ThemeContext";


export default function Login() {
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
   
  const navigate = useNavigate();
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
     const response= await api.post("/users/Login", formData);
      toast.success("Login successful!");
      setLoading(false);
      
      const { token } = response.data
      const { user } = response.data;

      storeAuthSession({ token, userId: user[0]._id });
      
      navigate("/dishboard")

    } catch (error) {
      if (
        error.response &&
        error.response.data.message === "Please verify your email before logging in"
      ) {
        toast.info("Please verify your email before logging in. Redirecting...")
        setTimeout(() => {
          navigate("/OTPconformation", { state: { Email: formData.email } });
        }, 3000);
        setLoading(false);
        return; 
      }
      toast.error(`Login failed: ${error.response ? error.response.data.message : error.message} `);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Login to manage private work, team tasks, and submissions."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={`text-xs font-semibold ${isDark ? "text-gray-400" : "text-gray-600"}`}>Email</label>
          <input
            type="email"
            name="email"
            placeholder="you@email.com"
            value={formData.email}
            onChange={handleChange}
            required
            className={`mt-1 w-full rounded-lg px-4 py-3 text-sm font-semibold outline-none transition-all ${
              isDark
                ? "bg-white/10 text-white ring-1 ring-white/20 placeholder:text-white/40 focus:ring-2 focus:ring-indigo-500"
                : "bg-gray-100 text-gray-900 ring-1 ring-gray-300 placeholder:text-gray-500 focus:ring-2 focus:ring-indigo-500"
            }`}
            autoComplete="email"
          />
        </div>

        <div>
          <label className={`text-xs font-semibold ${isDark ? "text-gray-400" : "text-gray-600"}`}>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Your password"
            value={formData.password}
            onChange={handleChange}
            required
            className={`mt-1 w-full rounded-lg px-4 py-3 text-sm font-semibold outline-none transition-all ${
              isDark
                ? "bg-white/10 text-white ring-1 ring-white/20 placeholder:text-white/40 focus:ring-2 focus:ring-indigo-500"
                : "bg-gray-100 text-gray-900 ring-1 ring-gray-300 placeholder:text-gray-500 focus:ring-2 focus:ring-indigo-500"
            }`}
            autoComplete="current-password"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg px-4 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 disabled:opacity-60"
          style={{
            background: "var(--accent-color)",
            color: "#fff",
          }}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className={`pt-2 text-center text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Don't have an account?{" "}
          <Link className="font-bold hover:underline" style={{ color: "var(--accent-color)" }} to="/AccountRegistration">
            Register
          </Link>
        </p>
      </form>
    </AuthShell>


  );
}
