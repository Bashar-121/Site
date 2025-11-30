import Navigbar from './components/Navigbar';
import {HashRouter as Router,Routes,Route,useLocation }  from 'react-router-dom';
import React, { useState, useEffect } from "react";
import { SignIn } from './pages/signin';
import axios from "axios";
import { Home } from './pages/Home';
import { Info } from './pages/info';
import { Layout } from './layout';
import { Login } from './pages/Login';
import {UsersR} from './pages/Users'; 
import { Addvideos } from './pages/addvideos';
import { AddVideosPopup } from './pages/addvideos-popup';

function App() {
  const [users, setUsers] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const addUser = (newUser) => {
    setUsers([...users, newUser]);
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };  
  // useEffect(() => {
  //     const fetchdata = async () => {
  //       try {
  //         const response = await axios.get("https://localhost:5000/react");
  //         setUsers(response.data);
  //         console.log("Data fetched successfully:", response.data);
  //       } catch (error) {
  //         console.error("Error fetching data:", error);
  //         alert("Error fetching data. Please try again later.");
  //       }
  //     };
  //     fetchdata();
  //     },[]);

  return (
    <Router>
      <Routes>
        <Route element={<Layout isLoggedIn={isLoggedIn} onLogout={handleLogout} />}>
        <Route path="/" element={<Home />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/info" element={<Info users={users} />} />
        <Route path="/Login" element={<Login users={users} onLoginSuccess={handleLogin} />} />
        <Route path="/SignIn" element={<SignIn addUser={addUser} />} />
        <Route path="/UsersR" element={<UsersR />} />
        <Route path="/addVideos" element={<Addvideos />} />
        <Route path="/addvideospopup" element={<AddVideosPopup />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;


