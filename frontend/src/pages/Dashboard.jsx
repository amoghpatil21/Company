import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AdminDashboard from '../components/AdminDashboard';
import HRDashboard from '../components/HRDashboard';
import EmployeeDashboard from '../components/EmployeeDashboard';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) {
        return <div className="p-4 text-center">Loading user data...</div>;
    }

    // Determine Role (assuming user.roles is an array like [{authority: "ROLE_ADMIN"}, ...])
    // Or simplified based on AuthController: roles is a Set/Array of Strings like ["ROLE_ADMIN"]
    const roles = user.roles || [];

    // Check roles
    if (roles.includes('ROLE_ADMIN')) {
        return <AdminDashboard user={user} handleLogout={handleLogout} />;
    } else if (roles.includes('ROLE_HR')) {
        return <HRDashboard user={user} handleLogout={handleLogout} />;
    } else {
        // Default to Employee Dashboard
        return <EmployeeDashboard user={user} handleLogout={handleLogout} />;
    }
};

export default Dashboard;
