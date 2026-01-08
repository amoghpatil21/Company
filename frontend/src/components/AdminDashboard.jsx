import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import CreateUserModal from './CreateUserModal';
import DeleteUserModal from './DeleteUserModal';
import SystemSettingsModal from './SystemSettingsModal';
import FinancialReportsModal from './FinancialReportsModal';
import SecurityLogsModal from './SecurityLogsModal';

const AdminDashboard = ({ user, handleLogout }) => {
    // Modal States
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isManageUsersModalOpen, setIsManageUsersModalOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [isFinancialModalOpen, setIsFinancialModalOpen] = useState(false);
    const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);

    // Stats State
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeSessions: 0,
        totalPayroll: 0,
        departmentCounts: {},
        // Dashboard Expansion Metrics
        activeUsers: 0,
        inactiveUsers: 0,
        employeesOnLeave: 0,
        attritionCount: 0,
        recentRoleChanges: 0,
        failedLoginAttempts: 0,
        lockedAccounts: 0,
        privilegeEscalations: 0,
        pendingApprovals: 0,
        payrollAnomalies: 0,
        unassignedDeptCount: 0
    });

    // Department Colors
    const DEPT_COLORS = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-pink-500', 'bg-indigo-500', 'bg-red-500', 'bg-teal-500'];

    useEffect(() => {
        fetchStats();
        const interval = setInterval(() => {
            fetchStats();
        }, 30000); // Real-time polling
        return () => clearInterval(interval);
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };

            const [usersRes, employeesRes, activeCountRes, dashboardStatsRes] = await Promise.all([
                axios.get('http://localhost:8081/api/users', config),
                axios.get('http://localhost:8081/api/employees', config),
                axios.get('http://localhost:8081/api/users/active-count', config),
                axios.get('http://localhost:8081/api/dashboard/stats', config)
            ]);

            const users = usersRes.data || [];
            const employees = employeesRes.data || [];
            const activeSessionsCount = activeCountRes.data || 0;
            const dashStats = dashboardStatsRes.data || {};

            const totalSalary = employees.reduce((sum, emp) => sum + (emp.salary || 0), 0);

            // Department distribution
            const deptCounts = {};
            employees.forEach(emp => {
                const dept = emp.department || 'Unassigned';
                deptCounts[dept] = (deptCounts[dept] || 0) + 1;
            });

            setStats({
                totalUsers: users.length,
                activeSessions: activeSessionsCount,
                totalPayroll: totalSalary,
                departmentCounts: deptCounts,

                // Expansion Data - Mapped from Backend
                activeUsers: dashStats.activeEmployees || 0,
                inactiveUsers: dashStats.inactiveEmployees || 0,
                employeesOnLeave: dashStats.employeesOnLeave || 0,
                attritionCount: dashStats.attritionCount || 0,
                recentRoleChanges: dashStats.roleChanges || 0,
                failedLoginAttempts: dashStats.failedLoginAttempts || 0,
                lockedAccounts: dashStats.lockedAccounts || 0,
                privilegeEscalations: dashStats.privilegeEscalations || 0,
                pendingApprovals: dashStats.pendingApprovals || 0,
                payrollAnomalies: dashStats.payrollAnomalies || 0,
                unassignedDeptCount: dashStats.incompleteProfiles || 0
            });

        } catch (error) {
            console.error("Failed to fetch dashboard stats", error);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="flex bg-gray-900 min-h-screen text-gray-100 font-sans">
            {/* Modals */}
            <CreateUserModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                allowedRoles={['ROLE_ADMIN', 'ROLE_HR', 'ROLE_EMPLOYEE']}
            />
            <DeleteUserModal
                isOpen={isManageUsersModalOpen}
                onClose={() => setIsManageUsersModalOpen(false)}
            />
            <SystemSettingsModal
                isOpen={isSettingsModalOpen}
                onClose={() => setIsSettingsModalOpen(false)}
            />
            <FinancialReportsModal
                isOpen={isFinancialModalOpen}
                onClose={() => setIsFinancialModalOpen(false)}
            />
            <SecurityLogsModal
                isOpen={isSecurityModalOpen}
                onClose={() => setIsSecurityModalOpen(false)}
            />

            {/* Sidebar */}
            <aside className="w-64 bg-gray-800 flex-shrink-0 flex flex-col">
                <div className="p-6 border-b border-gray-700">
                    <h1 className="text-2xl font-bold text-blue-500">Admin Portal</h1>
                    <p className="text-gray-400 text-sm mt-1">{user.username}</p>
                </div>
                <nav className="p-4 space-y-2 flex-1">
                    <div className="px-4 py-2 bg-gray-700 text-white rounded cursor-pointer">Dashboard Overview</div>
                    <div onClick={() => setIsManageUsersModalOpen(true)} className="px-4 py-2 text-gray-300 hover:bg-gray-700 rounded cursor-pointer">Manage Users</div>
                    <div onClick={() => setIsSettingsModalOpen(true)} className="px-4 py-2 text-gray-300 hover:bg-gray-700 rounded cursor-pointer">System Settings</div>
                    <div onClick={() => setIsFinancialModalOpen(true)} className="px-4 py-2 text-gray-300 hover:bg-gray-700 rounded cursor-pointer">Financial Reports</div>
                    <div onClick={() => setIsSecurityModalOpen(true)} className="px-4 py-2 text-gray-300 hover:bg-gray-700 rounded cursor-pointer">Security Logs</div>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold">System Overview</h2>
                    <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-white font-bold transition">Logout</button>
                </div>

                {/* Top Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-gray-400 text-sm font-bold uppercase mb-2">Total Users</h3>
                        <p className="text-4xl font-bold text-white">{stats.totalUsers}</p>
                    </div>
                    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-gray-400 text-sm font-bold uppercase mb-2">Active Sessions</h3>
                        <p className="text-4xl font-bold text-blue-400">{stats.activeSessions}</p>
                    </div>
                    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-gray-400 text-sm font-bold uppercase mb-2">Monthly Expenses</h3>
                        <p className="text-4xl font-bold text-green-400">{formatCurrency(stats.totalPayroll)}</p>
                    </div>
                    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-gray-400 text-sm font-bold uppercase mb-2">Payroll Issues</h3>
                        <p className={`text-4xl font-bold ${stats.payrollAnomalies > 0 ? 'text-red-500' : 'text-gray-200'}`}>{stats.payrollAnomalies}</p>
                    </div>
                </div>

                {/* Expanded Dashboard Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">

                    {/* Organization Health */}
                    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-xl font-bold mb-4 border-b border-gray-600 pb-2 text-purple-400">Organization Health</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Total Employees</span>
                                <span className="font-bold text-white text-lg">{stats.totalUsers}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Active vs Inactive</span>
                                <span className="text-sm bg-gray-700 px-2 py-1 rounded">
                                    <span className="text-green-400 font-bold">{stats.activeUsers}</span> / <span className="text-gray-500">{stats.inactiveUsers}</span>
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Employees On Leave</span>
                                <span className="font-bold text-gray-400">{stats.employeesOnLeave}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Monthly Attrition</span>
                                <span className="font-bold text-gray-400">{stats.attritionCount}</span>
                            </div>
                        </div>
                    </div>

                    {/* Role & Access Audit */}
                    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-xl font-bold mb-4 border-b border-gray-600 pb-2 text-indigo-400">Role & Access Audit</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Recent Role Changes</span>
                                <span className="font-bold text-gray-400">{stats.recentRoleChanges}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Failed Login Attempts</span>
                                <span className={`font-bold ${stats.failedLoginAttempts > 0 ? 'text-red-400' : 'text-gray-400'}`}>{stats.failedLoginAttempts}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Locked / Disabled Accounts</span>
                                <span className="font-bold text-gray-400">{stats.lockedAccounts}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-300">Privilege Escalations</span>
                                <span className="font-bold text-gray-400">{stats.privilegeEscalations}</span>
                            </div>
                        </div>
                    </div>

                    {/* Critical Alerts */}
                    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-xl font-bold mb-4 border-b border-gray-600 pb-2 text-red-500 flex items-center gap-2">
                            <span>⚠️</span> Critical Alerts
                        </h3>
                        <div className="space-y-3">
                            <div className="bg-gray-700 p-3 rounded flex justify-between items-center">
                                <span className="text-sm text-gray-300">Pending HR Approvals</span>
                                <span className="font-bold text-gray-400">{stats.pendingApprovals}</span>
                            </div>
                            <div className="bg-gray-700 p-3 rounded flex justify-between items-center">
                                <span className="text-sm text-gray-300">Payroll Anomalies ($0 Salary)</span>
                                <span className={`font-bold ${stats.payrollAnomalies > 0 ? 'text-red-400' : 'text-green-400'}`}>{stats.payrollAnomalies}</span>
                            </div>
                            <div className="bg-gray-700 p-3 rounded flex justify-between items-center">
                                <span className="text-sm text-gray-300">Employees w/o Dept/Manager</span>
                                <span className={`font-bold ${stats.unassignedDeptCount > 0 ? 'text-yellow-400' : 'text-green-400'}`}>{stats.unassignedDeptCount}</span>
                            </div>
                            <div className="bg-gray-700 p-3 rounded flex justify-between items-center">
                                <span className="text-sm text-gray-300">Inactive Accounts (&gt;90 days)</span>
                                <span className="font-bold text-gray-400">0</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Department Distribution & Quick Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

                    {/* Department Widget */}
                    <div className="bg-gray-800 p-8 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-xl font-bold mb-6 border-b border-gray-600 pb-2">Department Distribution <span className="text-xs font-normal text-green-500 float-right mt-1 flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Live Representation</span></h3>
                        <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                            {Object.entries(stats.departmentCounts).map(([dept, count], index) => {
                                const total = Object.values(stats.departmentCounts).reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? (count / total) * 100 : 0;
                                const colorClass = DEPT_COLORS[index % DEPT_COLORS.length];
                                return (
                                    <div key={dept}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-gray-300 font-medium">{dept}</span>
                                            <span className="text-gray-400">{count} Employees ({percentage.toFixed(0)}%)</span>
                                        </div>
                                        <div className="w-full bg-gray-700 rounded-full h-2.5">
                                            <div
                                                className={`h-2.5 rounded-full ${colorClass}`}
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                            {Object.keys(stats.departmentCounts).length === 0 && (
                                <p className="text-gray-500 italic">No employee data available.</p>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-gray-800 p-8 rounded-lg shadow-md border border-gray-700">
                        <h3 className="text-xl font-bold mb-4 border-b border-gray-600 pb-2">Admin Actions</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="p-4 bg-gray-700 hover:bg-gray-600 rounded flex flex-col items-center justify-center gap-2 transition border border-gray-600 hover:border-blue-500 group"
                            >
                                <span className="text-3xl group-hover:scale-110 transition">👤</span>
                                <span className="font-bold">Create User</span>
                            </button>
                            <button
                                onClick={() => setIsManageUsersModalOpen(true)}
                                className="p-4 bg-gray-700 hover:bg-gray-600 rounded flex flex-col items-center justify-center gap-2 transition border border-gray-600 hover:border-blue-500 group"
                            >
                                <span className="text-3xl group-hover:scale-110 transition">👥</span>
                                <span className="font-bold">Manage Users</span>
                            </button>
                            <button onClick={() => setIsSettingsModalOpen(true)} className="p-4 bg-gray-700 hover:bg-gray-600 rounded flex flex-col items-center justify-center gap-2 transition border border-gray-600 hover:border-blue-500 group">
                                <span className="text-3xl group-hover:scale-110 transition">⚙️</span>
                                <span className="font-bold">Global Settings</span>
                            </button>
                            <button onClick={() => setIsSecurityModalOpen(true)} className="p-4 bg-gray-700 hover:bg-gray-600 rounded flex flex-col items-center justify-center gap-2 transition border border-gray-600 hover:border-blue-500 group">
                                <span className="text-3xl group-hover:scale-110 transition">🔐</span>
                                <span className="font-bold">Security Logs</span>
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
