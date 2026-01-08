import { useState, useEffect } from 'react';
import axios from 'axios';
import CreateUserModal from './CreateUserModal';
import DeleteEmployeeModal from './DeleteEmployeeModal';
import EmployeeTable from './EmployeeTable';
import EditEmployeeModal from './EditEmployeeModal';
import LeaveManagement from './LeaveManagement';
import AttendanceManager from './AttendanceManager';
import AddEmployeeModal from './AddEmployeeModal';
import PayrollManager from './PayrollManager';
import RecruitmentManager from './RecruitmentManager';
import PerformanceReviewManager from './PerformanceReviewManager';

const HRDashboard = ({ user, handleLogout }) => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [stats, setStats] = useState({
        totalEmployees: 0,
        newHires: 0,
        pendingLeaves: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const res = await axios.get('http://localhost:8081/api/dashboard/stats', config);
                setStats({
                    totalEmployees: res.data.totalEmployees || 0,
                    newHires: res.data.newHires || 0,
                    pendingLeaves: res.data.pendingApprovals || 0
                });
            } catch (error) {
                console.error("Failed to fetch HR stats", error);
            }
        };

        const fetchEmployees = async () => {
            if (activeTab === 'employees') {
                try {
                    const token = localStorage.getItem('token');
                    const config = { headers: { Authorization: `Bearer ${token}` } };
                    const res = await axios.get('http://localhost:8081/api/employees', config);
                    setEmployees(res.data);
                } catch (error) {
                    console.error("Failed to fetch employees", error);
                }
            }
        };

        fetchStats();
        fetchEmployees();
    }, [activeTab]);

    const handleEditClick = (employee) => {
        setEditingEmployee(employee);
        setIsEditModalOpen(true);
    };

    const handleEmployeeUpdate = (updatedEmployee) => {
        setEmployees(employees.map(emp => emp.id === updatedEmployee.id ? updatedEmployee : emp));
    };

    const handleEmployeeAdded = (newEmployee) => {
        setEmployees([...employees, newEmployee]);
        setStats(prev => ({ ...prev, totalEmployees: prev.totalEmployees + 1 }));
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <>
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-3xl font-bold text-gray-800">HR Dashboard</h2>
                            <button onClick={handleLogout} className="bg-gray-800 hover:bg-gray-900 px-4 py-2 rounded text-white font-bold transition">Logout</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <h3 className="text-gray-500 text-sm font-bold uppercase mb-2">Total Employees</h3>
                                <p className="text-4xl font-extrabold text-indigo-600">{stats.totalEmployees}</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <h3 className="text-gray-500 text-sm font-bold uppercase mb-2">New Hires (Month)</h3>
                                <p className="text-4xl font-extrabold text-green-600">{stats.newHires}</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <h3 className="text-gray-500 text-sm font-bold uppercase mb-2">Pending Leaves</h3>
                                <p className="text-4xl font-extrabold text-orange-500">{stats.pendingLeaves}</p>
                            </div>
                        </div>
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 mb-8">
                            <h3 className="text-xl font-bold mb-4 text-gray-800">Quick Actions</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <button
                                    onClick={() => setIsAddEmployeeModalOpen(true)}
                                    className="p-4 border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50 rounded flex flex-col items-center justify-center gap-2 transition group"
                                >
                                    <span className="text-2xl group-hover:scale-110 transition">➕</span>
                                    <span className="font-bold text-gray-700 group-hover:text-indigo-700">Add Employee</span>
                                </button>
                                <button
                                    onClick={() => setIsDeleteModalOpen(true)}
                                    className="p-4 border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50 rounded flex flex-col items-center justify-center gap-2 transition group"
                                >
                                    <span className="text-2xl group-hover:scale-110 transition">🗑️</span>
                                    <span className="font-bold text-gray-700 group-hover:text-indigo-700">Delete Employee</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('attendance')}
                                    className="p-4 border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50 rounded flex flex-col items-center justify-center gap-2 transition group">
                                    <span className="text-2xl group-hover:scale-110 transition">📊</span>
                                    <span className="font-bold text-gray-700 group-hover:text-indigo-700">Attendance</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('performance')}
                                    className="p-4 border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50 rounded flex flex-col items-center justify-center gap-2 transition group">
                                    <span className="text-2xl group-hover:scale-110 transition">📝</span>
                                    <span className="font-bold text-gray-700 group-hover:text-indigo-700">Perf. Review</span>
                                </button>
                            </div>
                        </div>
                    </>
                );
            case 'employees':
                return (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">Employee Management</h2>
                            <button onClick={() => setIsAddEmployeeModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700">Add Employee</button>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <EmployeeTable
                                employees={employees}
                                currentUser={user} // Pass user to check roles if needed, though EmployeeTable uses 'currentUser.roles'
                                onEdit={handleEditClick}
                                onDelete={(id) => { /* Reuse logic or pass existing handler */ }}
                            />
                        </div>
                    </div>
                );
            case 'leaves':
                return <LeaveManagement />;
            case 'attendance':
                return <AttendanceManager />;
            case 'recruitment':
                return <RecruitmentManager />;
            case 'payroll':
                return <PayrollManager />;
            case 'performance':
                return <PerformanceReviewManager />;
            default:
                return <div>Select a tab</div>;
        }
    };

    return (
        <div className="flex bg-gray-50 min-h-screen text-gray-800 font-sans">
            <CreateUserModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                allowedRoles={['ROLE_EMPLOYEE']}
            />
            <AddEmployeeModal
                isOpen={isAddEmployeeModalOpen}
                onClose={() => setIsAddEmployeeModalOpen(false)}
                onAdd={handleEmployeeAdded}
            />
            <DeleteEmployeeModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
            />
            <EditEmployeeModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                employee={editingEmployee}
                onUpdate={handleEmployeeUpdate}
            />

            <aside className="w-64 bg-white shadow-md flex-shrink-0 z-10">
                <div className="p-6 border-b border-gray-200">
                    <h1 className="text-2xl font-extrabold text-indigo-600">HR Connect</h1>
                    <p className="text-gray-500 text-sm mt-1">{user.username}</p>
                </div>
                <nav className="p-4 space-y-2">
                    <div
                        onClick={() => setActiveTab('dashboard')}
                        className={`px-4 py-2 rounded font-medium cursor-pointer ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Dashboard
                    </div>
                    <div
                        onClick={() => setActiveTab('employees')}
                        className={`px-4 py-2 rounded font-medium cursor-pointer ${activeTab === 'employees' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Employees
                    </div>
                    <div
                        onClick={() => setActiveTab('leaves')}
                        className={`px-4 py-2 rounded font-medium cursor-pointer ${activeTab === 'leaves' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Leave Requests
                    </div>
                    <div
                        onClick={() => setActiveTab('attendance')}
                        className={`px-4 py-2 rounded font-medium cursor-pointer ${activeTab === 'attendance' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Attendance
                    </div>
                    <div
                        onClick={() => setActiveTab('recruitment')}
                        className={`px-4 py-2 rounded font-medium cursor-pointer ${activeTab === 'recruitment' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Recruitment
                    </div>
                    <div
                        onClick={() => setActiveTab('payroll')}
                        className={`px-4 py-2 rounded font-medium cursor-pointer ${activeTab === 'payroll' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Payroll
                    </div>
                    <div
                        onClick={() => setActiveTab('performance')}
                        className={`px-4 py-2 rounded font-medium cursor-pointer ${activeTab === 'performance' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Performance
                    </div>
                </nav>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto">
                {renderContent()}
            </main>
        </div>
    );
};

export default HRDashboard;
