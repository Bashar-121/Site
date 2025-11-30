import React, { useEffect, useState } from "react";
import axios from "axios";
import "./userRole.css";
export function UserRole() {

const options = [
  {
    value: "admin",
    label: "admin"
  },
  {
    value: "user",
    label: "user"
  },
  { value: "teacher",
     label: "teacher" }
];    
const [users, setUsers] = useState([]);


const fetchUsers = async () => {
  try {
    const response = await axios.get("https://localhost:8081/auth/users");
    const data = response.data;
    setUsers(Array.isArray(data) ? data : [data]);
  } catch (error) {
    console.error("Error fetching users:", error);
  }
};

useEffect(() => {
  fetchUsers();
}, []);

  return (
    <div>
      <div className="header">
        <h3>ID</h3><h3>Name</h3><h3>Email</h3><h3>Role</h3>
        <br/></div>

        {users.map((user) => (
           
          <div className="row" key={user.user_id || user.id}>
             
             
            <h2>{user.user_id || user.id}</h2>
            <h2>{user.user_name}</h2>
            <h3>{user.user_email}</h3>
            <select defaultValue={user.role || 'user'} onChange={async (e) => {
              const newRole = e.target.value;
              try {
                await axios.put('https://localhost:8081/auth/users/role', { email: user.user_email, role: newRole });
                // update state locally
                setUsers(prev => prev.map(u => u.user_email === user.user_email ? { ...u, role: newRole } : u));
              } catch (err) {
                console.error('Failed to update role', err);
                
              }
            }}>
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <button className="delete-btn" onClick={async () => {
              if (!window.confirm(`Delete user ${user.user_name}?`)) return;
              try {
                await axios.delete(`https://localhost:8081/auth/users/${encodeURIComponent(user.user_email)}`);
                setUsers(prev => prev.filter(u => u.user_email !== user.user_email));
              } catch (err) {
                console.error('Failed to delete user', err);
                alert('Failed to delete user');
              }
            }}> Delete user </button>
          </div>
        ))}
        

      </div>

        
    
  );
}

export default UserRole;

