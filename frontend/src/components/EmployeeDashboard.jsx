import React, { useState, useEffect } from 'react';
import axios from 'axios';

const EmployeeDashboard = ({ user, handleLogout }) => {
    const [profile, setProfile] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [payrolls, setPayrolls] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user?.token && !localStorage.getItem('token')) return;

            try {
                const [profileRes, attendanceRes, leavesRes, payrollRes] = await Promise.all([
                    axios.get('http://localhost:8081/api/employees/me'),
                    axios.get('http://localhost:8081/api/attendance/my-attendance'),
                    axios.get('http://localhost:8081/api/leaves/my-leaves'),
                    axios.get('http://localhost:8081/api/payroll/my-payroll')
                ]);

                setProfile(profileRes.data);
                setAttendance(attendanceRes.data);
                setLeaves(leavesRes.data);
                setPayrolls(payrollRes.data);
            } catch (error) {
                console.error("Error fetching data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        // Polling for Real-time updates (every 2 seconds)
        const interval = setInterval(fetchData, 2000);
        return () => clearInterval(interval);
    }, [user]);

    useEffect(() => {
        console.log("Profile state updated:", profile);
        console.log("Attendance state updated:", attendance);
    }, [profile, attendance]);

    // Derived State
    const today = new Date().toLocaleDateString('en-CA');
    const todaysRecord = attendance.find(r => r.date === today);
    const isCheckedIn = !!todaysRecord;
    const todayStatus = todaysRecord ? todaysRecord.status : 'Not Checked In';

    // Leaves Calculation
    const totalLeaves = 30;
    const approvedLeavesCount = leaves.filter(l => l.status === 'APPROVED').length;
    // For more accuracy in future we should sum the duration of leaves.
    const availableLeaves = totalLeaves - approvedLeavesCount;

    const handleCheckIn = async () => {
        if (!profile?.id) {
            console.error("Profile ID missing:", profile);
            alert("Error: Employee Profile not loaded. Please refresh.");
            return;
        }
        try {
            await axios.post(`http://localhost:8081/api/attendance/check-in/${profile.id}`);
            alert("Checked in successfully!");
            // Immediate refresh managed by polling
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || (typeof error.response?.data === 'string' ? error.response.data : "Check-in failed");
            alert(msg);
        }
    };

    const handleCheckOut = async () => {
        if (!todaysRecord?.id) return;
        try {
            await axios.put(`http://localhost:8081/api/attendance/check-out/${todaysRecord.id}`);
            alert("Checked out successfully!");
            // Immediate refresh managed by polling
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || (typeof error.response?.data === 'string' ? error.response.data : "Check-out failed");
            alert(msg);
        }
    };

    // Leave Modal State
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
    const [leaveFormData, setLeaveFormData] = useState({
        type: 'SICK',
        startDate: '',
        endDate: '',
        reason: ''
    });

    const handleLeaveSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8081/api/leaves', leaveFormData);
            alert("Leave request submitted successfully!");
            setIsLeaveModalOpen(false);
            // Refresh leaves
            const res = await axios.get('http://localhost:8081/api/leaves/my-leaves');
            setLeaves(res.data);
            setLeaveFormData({
                type: 'SICK',
                startDate: '',
                endDate: '',
                reason: ''
            });
        } catch (error) {
            console.error("Leave request failed", error);
            alert("Failed to submit leave request.");
        }
    };

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editFormData, setEditFormData] = useState({
        firstName: '',
        lastName: '',
        position: '',
        phone: '',
        address: '',
        department: '',
        joiningDate: ''
    });

    useEffect(() => {
        if (profile) {
            setEditFormData({
                firstName: profile.firstName || '',
                lastName: profile.lastName || '',
                position: profile.position || '',
                phone: profile.phone || '',
                address: profile.address || '',
                department: profile.department || '',
                joiningDate: profile.joiningDate || ''
            });
        }
    }, [profile]);

    const handleEditClick = () => {
        setIsEditModalOpen(true);
    };

    const handleEditChange = (e) => {
        setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.put('http://localhost:8081/api/employees/me', editFormData);
            setProfile(res.data); // Real-time update
            setIsEditModalOpen(false);
            alert("Profile updated successfully!");
        } catch (error) {
            console.error("Update failed", error);
            alert("Failed to update profile.");
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Dashboard...</div>;

    return (
        <div className="flex flex-col bg-gray-100 min-h-screen font-sans">
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-900">Employee Self-Service</h1>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Welcome, <span className="font-bold text-gray-800">{profile?.firstName || user.username}</span></span>
                        <button onClick={handleLogout} className="text-red-600 hover:text-red-800 font-medium">Sign Out</button>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Profile Card */}
                    <div className="bg-white p-6 rounded-lg shadow col-span-1 md:col-span-1 border-t-4 border-blue-500">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-3xl">👨‍💻</div>
                            <div>
                                <h3 className="text-lg font-bold">{profile?.firstName} {profile?.lastName}</h3>
                                <p className="text-gray-500 text-sm">{profile?.position || 'Employee'}</p>
                            </div>
                        </div>
                        <div className="space-y-2 text-sm text-gray-600">
                            <p className="flex justify-between"><span>Emp ID:</span> <span className="font-semibold text-gray-800">{profile?.id || 'N/A'}</span></p>
                            <p className="flex justify-between"><span>Department:</span> <span className="font-semibold text-gray-800">{profile?.department || 'N/A'}</span></p>
                            <p className="flex justify-between"><span>Join Date:</span> <span className="font-semibold text-gray-800">{profile?.joiningDate || 'N/A'}</span></p>
                            <p className="flex justify-between"><span>Phone:</span> <span className="font-semibold text-gray-800">{profile?.phone || 'N/A'}</span></p>
                            <p className="flex justify-between"><span>Address:</span> <span className="font-semibold text-gray-800">{profile?.address || 'N/A'}</span></p>
                        </div>
                        <button
                            onClick={handleEditClick}
                            className="mt-6 w-full py-2 border border-blue-500 text-blue-600 rounded hover:bg-blue-50 transition"
                        >
                            Edit Profile
                        </button>
                    </div>

                    {/* Stats & Actions */}
                    <div className="bg-white rounded-lg shadow col-span-1 md:col-span-2 p-6 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold">Attendance & Leave</h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${isCheckedIn && !todaysRecord?.checkOutTime ? 'bg-green-100 text-green-800' : todaysRecord?.checkOutTime ? 'bg-gray-100 text-gray-600' : 'bg-gray-100 text-gray-600'}`}>
                                    Today: {todayStatus}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-green-50 p-4 rounded border border-green-100">
                                    <p className="text-green-800 text-sm font-bold">Available Leave</p>
                                    <p className="text-3xl font-bold text-green-600">{availableLeaves} <span className="text-sm font-normal text-gray-500">/ {totalLeaves} days</span></p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded border border-blue-100">
                                    <p className="text-blue-800 text-sm font-bold">Attendance (Total)</p>
                                    <p className="text-3xl font-bold text-blue-600">{attendance.length} <span className="text-sm font-normal text-gray-500">days</span></p>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            {!isCheckedIn ? (
                                <button
                                    onClick={handleCheckIn}
                                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold shadow transition"
                                >
                                    Mark Check-In
                                </button>
                            ) : !todaysRecord?.checkOutTime ? (
                                <button
                                    onClick={handleCheckOut}
                                    className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded font-bold shadow transition"
                                >
                                    Mark Check-Out
                                </button>
                            ) : (
                                <button
                                    disabled
                                    className="flex-1 py-3 bg-gray-300 text-gray-500 rounded font-bold cursor-not-allowed"
                                >
                                    Checked Out
                                </button>
                            )}
                            <button onClick={() => setIsLeaveModalOpen(true)} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded font-bold border border-gray-300 transition">Apply for Leave</button>
                        </div>
                    </div>
                </div>

                {/* Leave Requests Status */}
                <div className="bg-white rounded-lg shadow p-6 mb-8">
                    <h3 className="text-lg font-bold mb-4">My Leave Requests</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="bg-gray-50 text-xs text-gray-700 uppercase">
                                <tr>
                                    <th className="px-6 py-3">Type</th>
                                    <th className="px-6 py-3">Dates</th>
                                    <th className="px-6 py-3">Reason</th>
                                    <th className="px-6 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaves.length > 0 ? leaves.map((leave, index) => (
                                    <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{leave.type || 'General'}</td>
                                        <td className="px-6 py-4">{leave.startDate} to {leave.endDate}</td>
                                        <td className="px-6 py-4 truncate max-w-xs">{leave.reason}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${leave.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                                leave.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {leave.status}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-4 text-center text-gray-400">No leave requests found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-lg shadow p-6 mb-8">
                    <h3 className="text-lg font-bold mb-4">Recent Attendance History</h3>
                    <ul className="space-y-4">
                        {attendance.slice(0, 5).map((record, index) => (
                            <li key={index} className="flex items-center gap-3 pb-3 border-b border-gray-100 last:border-0">
                                <span className={`w-2 h-2 rounded-full ${record.status === 'PRESENT' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                <span className="flex-1 text-sm text-gray-700">Checked in at {new Date(record.checkInTime).toLocaleTimeString()}</span>
                                <span className="text-xs text-gray-400">{record.date}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Payrolls */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-bold mb-4">My Salary Slips</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3">Month</th>
                                    <th className="px-6 py-3">Base Salary</th>
                                    <th className="px-6 py-3">Net Salary</th>
                                    <th className="px-6 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payrolls.map((payroll) => (
                                    <tr key={payroll.id} className="bg-white border-b">
                                        <td className="px-6 py-4 font-medium text-gray-900">{payroll.month} {payroll.year}</td>
                                        <td className="px-6 py-4">${payroll.baseSalary}</td>
                                        <td className="px-6 py-4 font-bold text-green-600">${payroll.netSalary}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs ${payroll.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                {payroll.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Apply Leave Modal */}
                {isLeaveModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                            <h2 className="text-xl font-bold mb-4">Apply for Leave</h2>
                            <form onSubmit={handleLeaveSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Leave Type</label>
                                    <select
                                        name="type"
                                        value={leaveFormData.type}
                                        onChange={(e) => setLeaveFormData({ ...leaveFormData, type: e.target.value })}
                                        className="mt-1 w-full px-3 py-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="SICK">Sick Leave</option>
                                        <option value="CASUAL">Casual Leave</option>
                                        <option value="VACATION">Vacation</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Start Date</label>
                                        <input
                                            type="date"
                                            name="startDate"
                                            value={leaveFormData.startDate}
                                            onChange={(e) => setLeaveFormData({ ...leaveFormData, startDate: e.target.value })}
                                            className="mt-1 w-full px-3 py-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">End Date</label>
                                        <input
                                            type="date"
                                            name="endDate"
                                            value={leaveFormData.endDate}
                                            onChange={(e) => setLeaveFormData({ ...leaveFormData, endDate: e.target.value })}
                                            className="mt-1 w-full px-3 py-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Reason</label>
                                    <textarea
                                        name="reason"
                                        value={leaveFormData.reason}
                                        onChange={(e) => setLeaveFormData({ ...leaveFormData, reason: e.target.value })}
                                        className="mt-1 w-full px-3 py-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                        rows="3"
                                        required
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsLeaveModalOpen(false)}
                                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition"
                                    >
                                        Submit Request
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Edit Profile Modal */}
                {isEditModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                            <h2 className="text-xl font-bold mb-4">Edit Profile</h2>
                            <form onSubmit={handleEditSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">First Name</label>
                                        <input
                                            type="text"
                                            name="firstName"
                                            value={editFormData.firstName}
                                            onChange={handleEditChange}
                                            className="mt-1 w-full px-3 py-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Last Name</label>
                                        <input
                                            type="text"
                                            name="lastName"
                                            value={editFormData.lastName}
                                            onChange={handleEditChange}
                                            className="mt-1 w-full px-3 py-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        value={editFormData.phone}
                                        onChange={handleEditChange}
                                        className="mt-1 w-full px-3 py-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Address</label>
                                    <textarea
                                        name="address"
                                        value={editFormData.address}
                                        onChange={handleEditChange}
                                        className="mt-1 w-full px-3 py-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                        rows="3"
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditModalOpen(false)}
                                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default EmployeeDashboard;
