import { useState, useEffect } from "react";
import { supabase } from "./database/supabase";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Admindash from "./pages/Admindash";
import EmployeeDash from "./pages/EmployeeDash";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSignup, setShowSignup] = useState(false);

  useEffect(() => {
    async function init() {
      const { data } = await supabase.from('users').select('id').eq('role', 'admin').limit(1);
      if (!data || data.length === 0) {
        setShowSignup(true); // No CEO yet -> Show Signup
      } else {
        setShowSignup(false); // CEO exists -> Show Login
      }
      setLoading(false);
    }
    init();
  }, []);

  // ✅ FIX 1: After Signup, turn OFF Signup forever
  const handleSignupSuccess = (u) => {
    setUser({ id: u.id, name: u.name, email: u.email, role: u.role, loginCode: u.login_code });
    setShowSignup(false);
  };

  // ✅ FIX 2: After Logout, go to LOGIN, not Signup
  const handleLogout = () => {
    setUser(null);
    setShowSignup(false); // This is the line that was missing
  };

  if (loading) return <div style={{padding: 40, textAlign: 'center'}}>Loading Njie & Sissoho...</div>;

  if (!user) {
    if (showSignup) return <Signup onSignupSuccess={handleSignupSuccess} />;
    return <Login onLogin={setUser} onGoToSignup={() => setShowSignup(true)} />;
  }

  if (user.role === 'admin') return <Admindash user={user} onLogout={handleLogout} />;
  return <EmployeeDash user={user} onLogout={handleLogout} />;
}