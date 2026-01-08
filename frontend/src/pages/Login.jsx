import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const [serverStatus, setServerStatus] = useState(false);
    const [setupRequired, setSetupRequired] = useState(false);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                // Check Health
                await fetch('http://localhost:8081/api/auth/health');
                setServerStatus(true);
            } catch (error) {
                setServerStatus(false);
            }
        };
        checkStatus();
    }, []);


    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await login(username, password);
        if (success) navigate('/dashboard');
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white relative">
            <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${serverStatus ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    <span className="text-sm font-mono">{serverStatus ? 'System Online' : 'System Offline (Backend unreachable)'}</span>
                </div>
            </div>

            <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded shadow-lg">
                <h2 className="text-3xl font-bold text-center text-blue-500">
                    Login to Management System
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block mb-1 text-sm font-medium">Username / Email</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-sm font-medium">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-2 font-bold text-white bg-blue-600 rounded hover:bg-blue-700 transition duration-200"
                    >
                        Sign In
                    </button>

                    <div className="text-center pt-2">
                        <button
                            type="button"
                            onClick={() => navigate('/register')}
                            className="text-sm text-blue-400 hover:text-blue-300 underline font-bold"
                        >
                            Register New Account
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
