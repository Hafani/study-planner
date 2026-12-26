import { NavLink, Outlet } from "react-router";
import type { User } from "../types";

interface LayoutProps{
    user : User;
    onLogout: () => void;
}

//keep the parts that stay the same on every page
export default function Layout({user, onLogout}: LayoutProps){
    return (
        //<>…</> is a fragment: a way to return two elements side by side without wrapping them in an extra <div>
        <>
            <nav className="nav">
                <span className="brand">Study Planner</span>
                
                <NavLink to="/" end>Dashboard</NavLink>
                <NavLink to="/modules">Modules</NavLink>
                <NavLink to="/timer">Study timer</NavLink>
                <span className="muted">{user.email}</span>
                <button onClick={onLogout}>Log out</button>
            </nav>
            
            <main className="page">
                <Outlet />
            </main>
        </>
    );
}