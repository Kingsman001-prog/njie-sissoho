import { useState, useEffect } from "react";
import { supabase } from "./database/supabase";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Admindash from "./pages/Admindash";
import EmployeeDash from "./pages/EmployeeDash";
import Expense from "./pages/expense";

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ns-user")) || null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [showSignup, setShowSignup] = useState(false);

  useEffect(() => {
    async function init() {
      const { data, error } = await supabase
        .from("users")
        .select("id")
        .eq("role", "admin")
        .limit(1);

      if (error) console.error(error);
      setShowSignup(!data || data.length === 0);
      setLoading(false);
    }
    init();
  }, []);

  const saveUser = (u) => {
    const cleanUser = {
      id: u.id,
      name: u.name,
      email: u.email || "",
      phone: u.phone || "",
      role: u.role,
      position: u.position || "",
      loginCode: u.loginCode || u.login_code || "",
    };
    setUser(cleanUser);
    localStorage.setItem("ns-user", JSON.stringify(cleanUser));
    setShowSignup(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("ns-user");
    setShowSignup(false);
  };
  

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", 
        fontFamily: "Arial", width: "100%", height: '100vh', 
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "3rem",
        fontWeight: "900"

      }}>
        Loading Njie & Sissoho...
      </div>
    );
  }

  if (!user) {
    if (showSignup) return <Signup onSignupSuccess={saveUser} />;
    return <Login onLogin={saveUser} onGoToSignup={() => setShowSignup(true)} />;
  }

  const role = user.role?.toLowerCase();
  const position = user.position?.toLowerCase();

  // CEO
  if (role === "admin") {
    return <Admindash user={user} onLogout={handleLogout} />;
  }

  // Expenses person
  if (position === "expenses") {
    return <Expense user={user} onLogout={handleLogout} />;
  }

  // Cashier, Sales Employee, Store Keeper
  return <EmployeeDash user={user} onLogout={handleLogout} />;
}