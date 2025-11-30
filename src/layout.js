import Navigbar from "./components/Navigbar";
import { Outlet } from "react-router-dom";

export function Layout({ isLoggedIn, onLogout }) {
  return (
 <>
    <Navigbar isLoggedIn={isLoggedIn} onLogout={onLogout} />
    <main style={{ paddingTop: '80px', margin: '0 20px' }}>
        <Outlet />
    </main>
 </>
  );
}

