import { useState } from "react";
import "../style/signup.css";
import { supabase } from "../database/supabase";

export default function Login({ onLogin, onGoToSignup }) {
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    const value = input.trim();
    if (!value) {
      setMessage("Enter Email or Employee Code");
      setTimeout(() => {
        setMessage("")
      }, 3000)
      return;
    }

    // ✅ FIX: Try BOTH email AND code in ONE query - no .single() error
    // If input is EMP-XXXX -> finds employee by login_code
    // If input is email -> finds admin by email
    const { data: users, error } = await supabase
      .from('users')
      .select('*')
      .or(`email.eq.${value.toLowerCase()},login_code.eq.${value.toUpperCase()}`);

    if (error) return setMessage("Login failed: " + error.message);
    if (!users || users.length === 0) {
      // ✅ FIX: Don't say "Please Sign Up" for Employee - Employee never signs up
      setMessage("No account found. Ask CEO for your correct Code / Email.");
      setTimeout(() => {
        setMessage("")
      }, 5000)
      return;
      
    }

    const user = users[0];

    // ✅ CEO: Must check password. Employee: Code IS the password, no password needed
    if (user.role === 'admin') {
      if (user.password !== password) return setMessage("Wrong password for CEO");
    }

    // ✅ Success - Go to Dashboard
    onLogin({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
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
            <p style={{fontSize:'13px', color:'#64748b', margin:'0 0 10px'}}>
              CEO: Use Email + Password<br/>
              Employee: Use Code Only (e.g. EMP-4821)
            </p>
            <input
              placeholder="Email (CEO) or Code (Employee)"
              value={input}
              onChange={e=>setInput(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password (CEO only - Employee leave empty)"
              value={password}
              onChange={e=>setPassword(e.target.value)}
            />
            <button type="submit">Login</button>
            <div className="message" style={{color: message.includes("No")|| message.includes("Enter") ? "red" : "green", textAlign: "center", fontSize: "12px", background: message.includes("No") || message.includes("Enter") && "#e205056e", padding: "12px", borderRadius: "12px"}}>{message}</div>
            {/* ❌ REMOVED "Please Sign Up" link for Employee - Only CEO signs up once, and App already handles that */}
            <p style={{textAlign:'center', fontSize:'12px', color:'#94a3b8'}}>
              Employee? Ask CEO for your EMP code on WhatsApp.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}