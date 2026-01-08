import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const DeleteEmployeeModal = ({ isOpen, onClose }) => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchEmployees();
        }
    }, [isOpen]);

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:8081/api/employees', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEmployees(response.data);
        } catch (error) {
            console.error("Failed to fetch employees", error.response || error);
            const msg = error.response?.status === 403 ? "Access Denied: You do not have permission." : "Failed to fetch employees";
            toast.error(msg);
        }
        setLoading(false);
    };

    const handleDelete = async (employeeId) => {
        if (!window.confirm("Are you sure you want to delete this employee?")) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:8081/api/employees/${employeeId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Employee deleted successfully");
            fetchEmployees(); // Refresh list
        } catch (error) {
            console.error("Failed to delete employee", error);
            toast.error("Failed to delete employee");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-3xl border border-gray-200 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-800">Delete Employee</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">&times;</button>
                </div>

                <div className="overflow-y-auto flex-1">
                    {loading ? (
                        <p className="text-gray-500">Loading employees...</p>
                    ) : (
                        <table className="w-full text-left text-gray-700">
                            <thead>
                                <tr className="border-b border-gray-200 bg-gray-50">
                                    <th className="py-2 px-4">Name</th>
                                    <th className="py-2 px-4">Department</th>
                                    <th className="py-2 px-4">Email</th>
                                    <th className="py-2 px-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employees.map(emp => (
                                    <tr key={emp.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="py-2 px-4 font-medium">{emp.firstName} {emp.lastName}</td>
                                        <td className="py-2 px-4">{emp.department}</td>
                                        <td className="py-2 px-4 text-sm text-gray-500">{emp.email}</td>
                                        <td className="py-2 px-4 text-right">
                                            <button
                                                onClick={() => handleDelete(emp.id)}
                                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition shadow-sm"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {employees.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="py-4 text-center text-gray-500">No employees found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="mt-6 text-right">
                    <button
                        onClick={onClose}
                        className="py-2 px-4 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteEmployeeModal;
