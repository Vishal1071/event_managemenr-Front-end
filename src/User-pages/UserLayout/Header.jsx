import './UserLayout.css'
import { NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../Context/AuthContext';

const Header = () => {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false); // for mobile menu
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        let active = true;
        const fetchCategories = async () => {
            try {
                const res = await axios.get("http://localhost:5050/api/category/public");
                if (active) {
                    setCategories(res.data?.data || []);
                }
            } catch (err) {
                console.error("Failed to load event categories:", err);
            }
        };
        fetchCategories();
        return () => {
            active = false;
        };
    }, []);

    const handleLogin = () => {
        setUser(null);
        navigate("/signin");
    };

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        delete axios.defaults.headers.common["Authorization"];
        setUser(null);
        navigate("/signin");
    };

    return (
        <>
            <div className="header">
                <div className="tital" onClick={() => navigate(`/`)}>
                    <img src="/logo.png" alt="logo.png" />
                    <div className="titalText">
                        <h4>HARMONI</h4>
                        <p>EVENT MANAGEMENT</p>
                    </div>
                </div>

                {/* Hamburger only on small screen */}
                <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
                    ☰
                </div>

                {/* Menu */}
                <div className={`menu ${menuOpen ? "active" : ""}`}>
                    <NavLink to="/" className={({ isActive }) => { return isActive ? "heloo" : "" }}>HOME</NavLink>
                    <div className="dropdown">
                        <button className="dropbtn">EVENT▾</button>
                        <div className="dropdown-content">
                            {categories.length === 0 ? (
                                <span style={{ display: "block", padding: "10px", color: "#bbb", fontSize: "13px" }}>
                                    No categories
                                </span>
                            ) : (
                                categories.map((cat) => (
                                    <NavLink
                                        key={cat._id}
                                        to={`/events/${cat.slug}`}
                                        className={({ isActive }) => (isActive ? "heloo" : "")}
                                    >
                                        {cat.name} Event
                                    </NavLink>
                                ))
                            )}
                        </div>
                    </div>
                    <NavLink to="/gallery" className={({ isActive }) => { return isActive ? "heloo" : "" }}>GALLERY</NavLink>
                    {user && (
                        <NavLink
                            to="/mybooking"
                            className={({ isActive }) => (isActive ? "heloo" : "")}
                            onClick={() => setMenuOpen(false)}
                        >
                            MY BOOKINGS
                        </NavLink>
                    )}
                    <NavLink to="/contact" className={({ isActive }) => { return isActive ? "heloo" : "" }}>CONTACT</NavLink>
                    <NavLink to="/about" className={({ isActive }) => { return isActive ? "heloo" : "" }}>ABOUT</NavLink>
                </div>

                {/* User menu */}
                <div className="user-menu">
                    {user ? (
                        <>
                            <img
                                src={user?.avatar?.url || "/proPic.jpg"}
                                alt="STI-modified.png"
                                className='profile-img'
                                onClick={() => setOpen(!open)}
                            />
                            {open && (
                                <div className="drop-down">
                                    <NavLink to="/profile" onClick={() => setOpen(false)}><button>Profile</button></NavLink>
                                    <NavLink to="/mybooking" onClick={() => setOpen(false)}><button>My booking</button></NavLink>
                                    <button onClick={handleLogout}>Logout</button>
                                </div>
                            )}
                            <span className='span'>{user?.name}</span>
                        </>
                    ) : (
                        <button className='mail-login-btn' onClick={handleLogin}>Login</button>
                    )}

                </div>
            </div>
        </>
    );
}

export default Header;
