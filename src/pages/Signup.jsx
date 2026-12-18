import { useState } from "react";
import bcrypt from "bcryptjs";
import "../style/signup.css";
import { supabase } from "../database/supabase";

export default function Signup({ onSignupSuccess }) {
  const [form, setForm] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.fullname.trim() || !form.email.trim() || !form.password) {
      return setMessage("Please fill all fields");
    }
    if (form.password.length < 6) {
      return setMessage("Password must be at least 6 characters");
    }
    if (form.password !== form.confirmPassword) {
      return setMessage("Passwords do not match");
    }

    setLoading(true);

    // Check if admin already exists
    const { data: existingAdmin, error: checkError } = await supabase
      .from("users")
      .select("id")
      .eq("role", "admin")
      .limit(1)
      .maybeSingle();

    if (checkError) {
      setLoading(false);
      return setMessage("Failed: " + checkError.message);
    }
    if (existingAdmin) {
      setLoading(false);
      return setMessage("Admin already exists. Please Login.");
    }

    // HASH PASSWORD HERE
    const hashedPassword = await bcrypt.hash(form.password, 10);

    const { data, error } = await supabase
      .from("users")
      .insert([{
        name: form.fullname.trim(),
        email: form.email.toLowerCase().trim(),
        password: hashedPassword, // $2a$10$... not plain password
        role: "admin",
        position: "CEO",
        login_code: "",
      }])
      .select()
      .single();

    setLoading(false);

    if (error) return setMessage("Failed: " + error.message);

    setMessage("Admin account created! Going to Dashboard...");
    setTimeout(() => onSignupSuccess(data), 500);
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="signup-left">
          <h1>POS System</h1>
          <p>NJIE & SISSOHO ENTERPRISE</p>
          <p>CEO Signup - First Time Setup</p>
        </div>

        <div className="signup-right">
          <form onSubmit={handleSubmit}>
            <h2>Sign Up - Admin</h2>

            <input
              name="fullname"
              placeholder="Full Name"
              value={form.fullname}
              onChange={handleChange}
            />
            <input
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
            />
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Admin Account"}
            </button>

            <div className="message">{message}</div>
          </form>
        </div>
      </div>
    </div>
  );
}