import { createContext, useState, useEffect, useContext } from 'react';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                // Check expiry if needed
                setUser({ username: decoded.sub, roles: decoded.roles, token });
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            } catch (error) {
                console.error("Invalid token", error);
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    const register = async (username, email, password, role) => {
        try {
            await axios.post('http://localhost:8081/api/auth/register', { username, email, password, role });
            toast.success("Registration successful! You can now login.");
            return true;
        } catch (error) {
            console.error("Registration failed", error);
            const message = error.response?.data || "Registration failed. Try again.";
            toast.error(message);
            return false;
        }
    };

    const login = async (username, password) => {
        try {
            // Assuming backend runs on 8080. Using proxy in vite config is better or absolute URL.
            // For now, hardcoding or using environment variable is fine.
            // I'll set a base URL in axios or use a proxy.
            // Let's assume proxy will be set up or use absolute URL.
            // Using absolute URL http://localhost:8081/api/auth/login
            const response = await axios.post('http://localhost:8081/api/auth/login', { username, password });
            const { token } = response.data;

            localStorage.setItem('token', token);
            const decoded = jwtDecode(token);
            setUser({ username: decoded.sub, roles: decoded.roles, token });
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            toast.success("Login successful!");
            return true;
        } catch (error) {
            console.error("Login failed", error);
            toast.error("Login failed. Check credentials.");
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        delete axios.defaults.headers.common['Authorization'];
        toast.info("Logged out.");
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
