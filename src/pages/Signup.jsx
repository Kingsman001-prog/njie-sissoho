import { useState } from "react";
import "../style/signup.css";
import { supabase } from "../database/supabase";

export default function Signup({ onSignupSuccess }) {
  const [form, setForm] = useState({ fullname: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!form.fullname || !form.email || !form.password) return setMessage("Please fill all fields");
    if (form.password !== form.confirmPassword) return setMessage("Passwords do not match");

    // Check if admin already exists in Supabase
    const { data: existingAdmin } = await supabase.from('users').select('*').eq('role', 'admin').limit(1).single();
    if (existingAdmin) return setMessage("Admin already exists. Please Login.");

    const { data, error } = await supabase.from('users').insert([{
      name: form.fullname.trim(),
      email: form.email.toLowerCase().trim(),
      password: form.password,
      role: 'admin',
      login_code: '',
    }]).select().single();

    if (error) return setMessage("Failed: " + error.message);
    setMessage("Admin account created! Going to Dashboard...");
    setTimeout(() => onSignupSuccess(data), 500);
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="signup-left"><h1>POS System</h1><p>NJIE & SISSOHO ENTERPRISE</p><p>CEO Signup - First Time Setup</p></div>
        <div className="signup-right">
          <form onSubmit={handleSubmit}>
            <h2>Sign Up - Admin</h2>
            <input placeholder="Full Name" value={form.fullname} onChange={e=>setForm({...form, fullname:e.target.value})} />
            <input placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
            <input type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} />
            <input type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={e=>setForm({...form, confirmPassword:e.target.value})} />
            <button type="submit">Create Admin Account</button>
            <div className="message">{message}</div>
          </form>
        </div>
      </div>
    </div>
  );
}