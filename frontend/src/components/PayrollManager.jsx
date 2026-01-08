import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const PayrollManager = () => {
    const [payrolls, setPayrolls] = useState([]);
    const [month, setMonth] = useState(new Date().toLocaleString('default', { month: 'long' }).toUpperCase());
    const [year, setYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(false);

    const months = [
        "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
        "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
    ];

    const fetchPayrolls = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get(`http://localhost:8081/api/payroll?month=${month}&year=${year}`, config);
            setPayrolls(res.data);
        } catch (error) {
            console.error("Failed to fetch payrolls", error);
            toast.error("Failed to load payroll data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayrolls();
        const interval = setInterval(() => {
            fetchPayrolls();
        }, 30000); // Poll every 30s for real-time updates
        return () => clearInterval(interval);
    }, [month, year]);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.post('http://localhost:8081/api/payroll/generate', { month, year }, config);
            toast.success("Payroll generated successfully");
            fetchPayrolls();
        } catch (error) {
            console.error(error);
            toast.error("Failed to generate payroll");
        } finally {
            setLoading(false);
        }
    };

    const handlePay = async (id) => {
        if (!window.confirm("Mark this payroll as PAID? This cannot be undone.")) return;
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.post(`http://localhost:8081/api/payroll/${id}/pay`, {}, config);
            toast.success("Marked as Paid");
            fetchPayrolls();
        } catch (error) {
            console.error(error);
            toast.error("Failed to update status");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this payroll record?")) return;

        // Optimistic Update: Remove from UI immediately
        const originalPayrolls = [...payrolls];
        setPayrolls(payrolls.filter(p => p.id !== id));

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.delete(`http://localhost:8081/api/payroll/${id}`, config);
            toast.success("Payroll record deleted");
            // No need to fetch if successful, we already removed it. 
            // But fetching ensures sync in case of other changes.
            // fetchPayrolls(); 
        } catch (error) {
            console.error(error);
            // Revert changes if failed
            setPayrolls(originalPayrolls);
            toast.error("Failed to delete record. Please ensure Backend is restarted.");
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Payroll Management</h2>
                <div className="flex gap-4">
                    <select
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                        className="border rounded px-3 py-2 bg-white"
                    >
                        {months.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <input
                        type="number"
                        value={year}
                        onChange={(e) => setYear(parseInt(e.target.value))}
                        className="border rounded px-3 py-2 w-24 bg-white"
                    />
                    <button
                        onClick={handleGenerate}
                        className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 disabled:opacity-50"
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : 'Generate Payroll'}
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Designation</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Base Salary</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Salary</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {payrolls.map((payroll) => (
                            <tr key={payroll.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                        {payroll.employee ? `${payroll.employee.firstName} ${payroll.employee.lastName}` : "Unknown"}
                                    </div>
                                    <div className="text-sm text-gray-500">{payroll.employee?.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {payroll.employee?.department}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    ${payroll.baseSalary}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                    ${payroll.netSalary}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${payroll.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {payroll.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    {payroll.status !== 'PAID' && (
                                        <button
                                            onClick={() => handlePay(payroll.id)}
                                            className="text-indigo-600 hover:text-indigo-900 font-bold"
                                        >
                                            Pay Now
                                        </button>
                                    )}
                                    {payroll.status === 'PAID' && (
                                        <span className="text-gray-400 block mb-1">Paid on {payroll.paymentDate}</span>
                                    )}
                                    <button
                                        onClick={() => handleDelete(payroll.id)}
                                        className="text-red-500 hover:text-red-700 ml-3 text-xs uppercase font-bold"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {payrolls.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                                    No payroll records found for {month} {year}. Click "Generate Payroll" to create them.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PayrollManager;
