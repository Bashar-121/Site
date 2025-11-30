import { useNavigate,Link } from "react-router-dom";
import React, { useState } from "react";
import "./sign-in.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

export function Sign_In({ addUser }) {
  const navigate = useNavigate();

    const[userName,setuserName]=useState("");
    const[email,setemail]=useState("");
    const[password,setpassword]=useState("");
    const [showPassword, setShowPassword] = useState(false);
    const[data,setdata]=useState([]);
    const [passwordErrors, setPasswordErrors] = useState([]);
    
    const validatePassword = (pwd) => {
      const rules = [
        { test: /[a-z]/, msg: 'At least one lowercase character' },
        { test: /[A-Z]/, msg: 'At least one uppercase character' },
        { test: /\d/, msg: 'At least one number' },
        { test: /[^A-Za-z0-9]/, msg: 'At least one special character' },
        { test: /.{8,}/, msg: 'Minimum 8 characters' },
      ];
      const unmet = rules.filter(r => !r.test.test(pwd)).map(r => r.msg);
      setPasswordErrors(unmet);
      return unmet.length === 0;
    }
        
        const handleRegisterb = async (e) => {
    e.preventDefault();
    if (!userName || !password || !email) {
      alert("All fields are required");
      return;
    }

    // validate password before sending
    if (!validatePassword(password)) {
      alert('Password does not meet the requirements.');
      return;
    }
    
    const userdata = {
      user_name: userName,
      user_email: email,
      user_password: password,
    };

    try {
      const res = await fetch("https://localhost:8081/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName, email, password }),
      });
      const result = await res.json();
      if (res.ok) {
        // prefer server-returned user when available
        const createdUser = result?.user || userdata;
        addUser(createdUser);
        alert(result?.message || "Thank you for registering. You can now log in.");
        setuserName("");
        setpassword("");
        setemail("");
        navigate("/Login");
      } else {
        const msg = result?.message || "Registration failed. Please try again.";
        alert(msg);
      }
    } catch (err) {
      console.error("Registration error:", err);
      alert("Network error. Please try again later.");
    }
  };
 

  return (
    <div className="modal-backdrop" >
      <div className="modal-content" onClick={e => e.stopPropagation()}>
         <h2>Sign In </h2>

        <form className="sign-in-form" onSubmit={handleRegisterb}>
          <input
            type="text"
            placeholder="Username"
            value={userName}
            onChange={(e) => setuserName(e.target.value)}
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setemail(e.target.value)}
          />
          <div className="password-wrapper">
            <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            maxLength={16}
            onChange={(e) => { setpassword(e.target.value); validatePassword(e.target.value); }}
             />
             <button
               type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}>
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
             </button>
           </div>
          {passwordErrors.length > 0 && (
            <ul className="password-errors" style={{color: '#c00', marginTop: '8px'}}>
              {passwordErrors.map((err, i) => <li key={i}>{err}</li>)}
            </ul>
          )}
          <button className="submit" type="submit">sign in </button>
          </form>
        <button className="close" onClick={() => navigate("/home")}> X</button>
           <p className="register-link">
          Already have an account? <Link to ="/Login">Log In </Link></p>     
      </div>
    </div>
  );
}

export default Sign_In;


