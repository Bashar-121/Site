import LoginComponent from '../components/Login';
import React from "react";

export function Login({ users, onLoginSuccess }) {
  return (
    <div className="login-page">
      <LoginComponent users={users} onLoginSuccess={onLoginSuccess} />
    </div>
  );
}

