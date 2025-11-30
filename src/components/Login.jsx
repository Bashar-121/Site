import { useNavigate , Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import "./login.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

export function LoginComponent({users, onLoginSuccess}) {
  console.log("users", users);
  const navigate = useNavigate();
  const[lemail,setlemail]=useState("");
  const[lpassword,setlpassword]=useState("");
  const [data, setdata] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  
  useEffect(() => {
    if (users) {
      setdata(Array.isArray(users) ? users : [users]);
    }
  }, [users]);


    // Perform login by POSTing to backend auth endpoint
    const handleLoginb = async (e) => {
      e.preventDefault();
      if (!lemail || !lpassword) {
        alert("All fields are required");
        return;
      }
      try {
        const res = await fetch("https://localhost:8081/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: lemail, password: lpassword }),
        });
        const result = await res.json();
        if (res.ok) {
          // successful login
          alert("Welcome User");
          setlemail("");
          setlpassword("");
          if (typeof onLoginSuccess === 'function') onLoginSuccess();
          // store token if backend returns one
          if (result?.token) localStorage.setItem('token', result.token);
          navigate("/Home");
        } else {
          // show server-provided message or a fallback
          const msg = result?.message || "Login failed. Check credentials.";
          alert(msg);
        }
      } catch (err) {
        console.error("Login error:", err);
        alert("Network error. Please try again later.");
      }
    };


  return (
    <div className="modal-backdrop" >
      <div className="modal-content" onClick={e => e.stopPropagation()}>
         <h2>Log In </h2>

        <form className="sign-in-form" onSubmit={handleLoginb}>
          <input
            type="email"
            placeholder="Email"
            value={lemail}
            onChange={(e) => setlemail(e.target.value)}
          />
          <div className="password-wrapper">
            <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={lpassword}
            maxLength={16}
            onChange={(e) => setlpassword(e.target.value)}
             />
             <button
               type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}>
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
             </button>
           </div>
          <button className="submit" type="submit">Submit</button>
          </form>
        <button className="close" onClick={() => navigate("/Home")}> X</button>
        <p className="register-link">
          Don't have an account? <Link to ="/SignIn">SignIn</Link></p>
      </div>
    </div>
  );
}

export default LoginComponent;


