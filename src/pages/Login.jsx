import { useState } from "react";
import bcrypt from "bcryptjs";
import "../style/signup.css";
import { supabase } from "../database/supabase";

export default function Login({ onLogin }) {
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 4000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    const value = input.trim();
    if (!value) return showMessage("Enter Email or Employee Code");

    setLoading(true);

    const { data: users, error } = await supabase
      .from("users")
      .select("*")
      .or(`email.eq.${value.toLowerCase()},login_code.eq.${value.toUpperCase()}`);

    if (error) {
      setLoading(false);
      return showMessage("Login failed: " + error.message);
    }

    if (!users || users.length === 0) {
      setLoading(false);
      return showMessage("No account found. Ask CEO for your correct Code / Email.");
    }

    const user = users[0];

    // CEO must check hashed password
    if (user.role === "admin") {
      if (!password) {
        setLoading(false);
        return showMessage("Enter CEO password");
      }

      const isCorrect = await bcrypt.compare(password, user.password || "");
      if (!isCorrect) {
        setLoading(false);
        return showMessage("Wrong password for CEO");
      }
    }

    setLoading(false);

    console.log("LOGIN USER:", user);

    onLogin({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      position: user.position, // ✅ THIS WAS MISSING
      loginCode: user.login_code,
    });
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="signup-left">
          <h1>POS System</h1>
          <p>NJIE & SISSOHO ENTERPRISE</p>
          <p>CEO in US + Employee in Gambia</p>
        </div>

        <div className="signup-right">
          <form onSubmit={handleLogin}>
            <h2>Login</h2>
            <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 10px" }}>
              CEO: Use Email + Password<br />
              Employee: Use Code Only (e.g. EMP-4821)
            </p>

            <input
              placeholder="Email (CEO) or Code (Employee)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password (CEO only - Employee leave empty)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>

            {message && (
              <div
                className="message"
                style={{
                  color: "red",
                  textAlign: "center",
                  fontSize: "12px",
                  background: "#fee2e2",
                  padding: "12px",
                  borderRadius: "12px",
                }}
              >
                {message}
              </div>
            )}

            <p style={{ textAlign: "center", fontSize: "12px", color: "#94a3b8" }}>
              Employee? Ask CEO for your EMP code on WhatsApp.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}