import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Clock, Calendar, Search, ArrowRight, UserX, UserCheck, AlertCircle, Trash2 } from 'lucide-react';

const AttendanceManager = () => {
    const [view, setView] = useState('today'); // 'today' or 'history'
    const [attendance, setAttendance] = useState([]);
    const [history, setHistory] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);

    // Filter Stats
    const [stats, setStats] = useState({ present: 0, absent: 0, late: 0 });

    // History Filters
    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        date.setDate(date.getDate() - 30);
        return date.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        fetchTodayAttendance();
        fetchEmployees(); // Needed for selecting employee to check in

        // Auto-refresh every 30 seconds
        const interval = setInterval(() => {
            if (view === 'today') {
                fetchTodayAttendance();
            }
        }, 30000);

        return () => clearInterval(interval);
    }, [view]);

    useEffect(() => {
        if (view === 'history') {
            fetchHistory();
        }
    }, [view]);

    const fetchEmployees = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:8081/api/employees', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEmployees(res.data);
        } catch (error) {
            console.error("Failed to fetch employees", error);
        }
    };

    const fetchTodayAttendance = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:8081/api/attendance/today', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAttendance(res.data);
            calculateStats(res.data);
        } catch (error) {
            console.error("Failed to fetch attendance", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:8081/api/attendance/history?startDate=${startDate}&endDate=${endDate}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHistory(res.data);
        } catch (error) {
            console.error("Failed to fetch history", error);
            toast.error("Failed to fetch history");
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const p = data.filter(r => r.status === 'PRESENT').length;
        const a = data.filter(r => r.status === 'ABSENT').length;
        const l = data.filter(r => r.status === 'LATE').length;
        setStats({ present: p, absent: a, late: l });
    };

    const handleCheckIn = async (employeeId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`http://localhost:8081/api/attendance/check-in/${employeeId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Checked in successfully");

            // Real-time update: Add to list immediately
            const newRecord = res.data;
            setAttendance(prev => [...prev, newRecord]);

            // Update stats
            setStats(prev => ({
                ...prev,
                present: prev.present + 1
            }));

        } catch (error) {
            console.error("Check-in Error:", error);
            const msg = error.response?.data?.message || (typeof error.response?.data === 'string' ? error.response.data : "Check-in failed");
            toast.error(msg);
        }
    };

    const handleCheckOut = async (attendanceId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:8081/api/attendance/check-out/${attendanceId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Checked out successfully");
            fetchTodayAttendance();
        } catch (error) {
            toast.error(error.response?.data?.message || "Check-out failed");
        }
    };

    const handleMarkStatus = async (employeeId, status) => {
        try {
            const token = localStorage.getItem('token');
            // Fix: Use local date instead of UTC to avoid timezone mismatches
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const localDate = `${year}-${month}-${day}`;

            await axios.post(`http://localhost:8081/api/attendance/status`, {
                employeeId,
                status,
                date: localDate
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`Marked as ${status}`);
            fetchTodayAttendance();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const handleDelete = async (attendanceId) => {
        if (!window.confirm("Are you sure you want to delete this attendance record?")) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:8081/api/attendance/${attendanceId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Record deleted successfully");
            if (view === 'today') {
                fetchTodayAttendance();
            } else {
                fetchHistory();
            }
        } catch (error) {
            toast.error("Failed to delete record");
        }
    };

    // Helper to get remaining employees not in attendance list
    const getUnmarkedEmployees = () => {
        const markedIds = attendance.map(a => a.employeeId);
        return employees.filter(e => !markedIds.includes(e.id));
    };

    const handleMarkAllAbsent = async () => {
        const unmarked = getUnmarkedEmployees();
        if (unmarked.length === 0) {
            toast.info("No pending employees to mark.");
            return;
        }

        if (!window.confirm(`Mark all ${unmarked.length} pending employees as ABSENT?`)) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const localDate = `${year}-${month}-${day}`;

            await Promise.all(unmarked.map(emp =>
                axios.post(`http://localhost:8081/api/attendance/status`, {
                    employeeId: emp.id,
                    status: 'ABSENT',
                    date: localDate
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ));

            toast.success(`Marked ${unmarked.length} employees as ABSENT`);
            fetchTodayAttendance();
        } catch (error) {
            toast.error("Failed to batch update");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-3">
                    Attendance
                    <span className="flex h-3 w-3 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                </h2>
                <div className="flex bg-gray-200 rounded-lg p-1">
                    <button
                        onClick={() => setView('today')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${view === 'today' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                        Today's View
                    </button>
                    <button
                        onClick={() => setView('history')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${view === 'history' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                        History & Reports
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            {view === 'today' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-green-50 p-6 rounded-xl border border-green-100 flex items-center justify-between">
                        <div>
                            <p className="text-green-600 font-medium text-sm">Present</p>
                            <p className="text-3xl font-bold text-green-700">{stats.present}</p>
                        </div>
                        <UserCheck className="text-green-300 h-10 w-10" />
                    </div>
                    <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex items-center justify-between">
                        <div>
                            <p className="text-red-600 font-medium text-sm">Absent</p>
                            <p className="text-3xl font-bold text-red-700">{stats.absent}</p>
                        </div>
                        <UserX className="text-red-300 h-10 w-10" />
                    </div>
                    <div className="bg-orange-50 p-6 rounded-xl border border-orange-100 flex items-center justify-between">
                        <div>
                            <p className="text-orange-600 font-medium text-sm">Late / Issues</p>
                            <p className="text-3xl font-bold text-orange-700">{stats.late}</p>
                        </div>
                        <AlertCircle className="text-orange-300 h-10 w-10" />
                    </div>
                </div>
            )}

            {view === 'today' ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Unmarked Employees List */}
                    <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center justify-between">
                            <span className="flex items-center gap-2"><Clock size={18} className="text-gray-400" /> Pending Actions</span>
                            {getUnmarkedEmployees().length > 0 && (
                                <button
                                    onClick={handleMarkAllAbsent}
                                    className="text-xs text-red-600 hover:text-red-800 underline font-medium"
                                >
                                    Mark Remaining Absent
                                </button>
                            )}
                        </h3>
                        <div className="space-y-3 max-h-[500px] overflow-y-auto">
                            {getUnmarkedEmployees().map(emp => (
                                <div key={emp.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100 flex justify-between items-center group">
                                    <div>
                                        <p className="font-medium text-gray-800 text-sm">{emp.firstName} {emp.lastName}</p>
                                        <p className="text-xs text-gray-500">{emp.department}</p>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleCheckIn(emp.id)}
                                            className="p-1.5 bg-green-100 hover:bg-green-200 text-green-700 rounded text-xs px-2"
                                            title="Check In"
                                        >
                                            In
                                        </button>
                                        <button
                                            onClick={() => handleMarkStatus(emp.id, 'ABSENT')}
                                            className="p-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded text-xs px-2"
                                            title="Mark Absent"
                                        >
                                            Abs
                                        </button>
                                        <button
                                            onClick={() => handleMarkStatus(emp.id, 'LATE')}
                                            className="p-1.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs px-2"
                                            title="Mark Late"
                                        >
                                            Late
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {getUnmarkedEmployees().length === 0 && (
                                <p className="text-center text-gray-400 text-sm py-4">All employees marked for today.</p>
                            )}
                        </div>
                    </div>

                    {/* Today's Log */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-bold text-gray-800 mb-4">Today's Log</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead className="bg-gray-50/50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {attendance.map(record => (
                                        <tr key={record.id} className="hover:bg-gray-50/50 transition">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {record.date}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {record.employeeName}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${record.status === 'PRESENT' ? 'bg-green-100 text-green-800' :
                                                    record.status === 'ABSENT' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {record.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {!record.checkOutTime && record.status === 'PRESENT' && (
                                                    <button
                                                        onClick={() => handleCheckOut(record.id)}
                                                        className="text-indigo-600 hover:text-indigo-900 text-xs border border-indigo-200 px-2 py-1 rounded hover:bg-indigo-50 mr-2"
                                                    >
                                                        Check Out
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(record.id)}
                                                    className="text-red-600 hover:text-red-900 text-xs border border-red-200 px-2 py-1 rounded hover:bg-red-50"
                                                    title="Delete Record"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex flex-col md:flex-row gap-4 mb-6 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <button
                            onClick={fetchHistory}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition"
                        >
                            <Search size={16} /> Search
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead className="bg-gray-50/50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {history.map(record => (
                                    <tr key={record.id} className="hover:bg-gray-50/50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {record.date}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {record.employeeName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${record.status === 'PRESENT' ? 'bg-green-100 text-green-800' :
                                                record.status === 'ABSENT' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleDelete(record.id)}
                                                className="text-red-600 hover:text-red-900 text-xs border border-red-200 px-2 py-1 rounded hover:bg-red-50"
                                                title="Delete Record"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {history.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-gray-400 text-sm">
                                            No records found for selected range.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceManager;
