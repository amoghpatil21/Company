import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const FinancialReportsModal = ({ isOpen, onClose }) => {
    const [departmentStats, setDepartmentStats] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalPayroll, setTotalPayroll] = useState(0);

    useEffect(() => {
        if (isOpen) {
            fetchData();
            const interval = setInterval(fetchData, 30000); // 30s polling
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:8081/api/employees', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const employees = response.data || [];
            processStats(employees);
        } catch (error) {
            console.error("Failed to fetch financial data", error);
            // toast.error("Failed to load financial data"); // Suppress toast on polling to avoid spam
            setDepartmentStats([]);
            setTotalPayroll(0);
        }
        setLoading(false);
    };

    const processStats = (employees) => {
        const stats = {};
        let total = 0;

        employees.forEach(emp => {
            const dept = emp.department || 'Unassigned';
            const salary = emp.salary || 0;

            if (!stats[dept]) {
                stats[dept] = { count: 0, totalSalary: 0 };
            }
            stats[dept].count += 1;
            stats[dept].totalSalary += salary;
            total += salary;
        });

        const sortedStats = Object.entries(stats)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.totalSalary - a.totalSalary);

        setDepartmentStats(sortedStats);
        setTotalPayroll(total);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const handlePrint = () => {
        const printContent = document.getElementById('financial-report-content');
        const originalContents = document.body.innerHTML;

        // Simple print approach: Open new window
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Financial Report - ${new Date().toLocaleDateString()}</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        body { font-family: sans-serif; padding: 20px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .currency { text-align: right; font-family: monospace; }
                        .header { margin-bottom: 30px; text-align: center; }
                        .summary { display: flex; justify-content: space-between; margin-bottom: 20px; padding: 10px; border: 1px solid #ccc; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1 class="text-2xl font-bold">Financial Report</h1>
                        <p>Generated on: ${new Date().toLocaleString()}</p>
                    </div>

                    <div class="summary">
                        <div><strong>Total Monthly Payroll:</strong></div>
                        <div class="text-xl font-bold">${formatCurrency(totalPayroll)}</div>
                    </div>

                    <h2 class="text-xl font-bold mt-6 mb-2">Department Breakdown</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Department</th>
                                <th class="text-center">Employees</th>
                                <th class="currency">Total Salary</th>
                                <th class="currency">Avg. Salary</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${departmentStats.map(dept => `
                                <tr>
                                    <td>${dept.name}</td>
                                    <td class="text-center">${dept.count}</td>
                                    <td class="currency">${formatCurrency(dept.totalSalary)}</td>
                                    <td class="currency">${formatCurrency(dept.count > 0 ? dept.totalSalary / dept.count : 0)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    
                    <script>
                        setTimeout(() => {
                            window.print();
                            window.close();
                        }, 500);
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-4xl border border-gray-700 h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                    <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                        <span>📊</span> Financial Reports
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition text-2xl">&times;</button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar" id="financial-report-content">

                    {/* Summary Card */}
                    <div className="bg-gradient-to-r from-green-900 to-green-800 p-6 rounded-lg mb-8 shadow-md border border-green-700">
                        <div className="flex flex-col md:flex-row justify-between items-center">
                            <div>
                                <h4 className="text-green-300 font-bold uppercase text-sm mb-1">Total Monthly Payroll Liability</h4>
                                <p className="text-green-100 text-xs opacity-75">Estimated based on current employee salaries</p>
                            </div>
                            <p className="text-4xl font-extrabold text-white mt-4 md:mt-0 shadow-sm">{formatCurrency(totalPayroll)}</p>
                        </div>
                    </div>

                    {/* Charts / Visuals (Simple Bar Graph) */}
                    <div className="mb-8">
                        <h4 className="text-white font-bold mb-4">Cost Distribution by Department</h4>
                        <div className="space-y-4">
                            {departmentStats.map((dept) => {
                                const percentage = totalPayroll > 0 ? (dept.totalSalary / totalPayroll) * 100 : 0;
                                return (
                                    <div key={dept.name} className="relative pt-1">
                                        <div className="flex mb-2 items-center justify-between">
                                            <div>
                                                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-200 bg-blue-900 last:mr-0 mr-1">
                                                    {dept.name}
                                                </span>
                                                <span className="text-xs text-gray-400 ml-2">({dept.count} employees)</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-xs font-semibold inline-block text-blue-200">
                                                    {percentage.toFixed(1)}%
                                                </span>
                                                <span className="text-sm font-bold block text-white">
                                                    {formatCurrency(dept.totalSalary)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-gray-700">
                                            <div style={{ width: `${percentage}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500"></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Detailed Table */}
                    <div className="bg-gray-700 rounded-lg overflow-hidden shadow-sm">
                        <table className="min-w-full leading-normal">
                            <thead>
                                <tr>
                                    <th className="px-5 py-3 border-b-2 border-gray-600 bg-gray-800 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                                        Department
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-600 bg-gray-800 text-center text-xs font-semibold text-gray-300 uppercase tracking-wider">
                                        Employee Count
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-600 bg-gray-800 text-right text-xs font-semibold text-gray-300 uppercase tracking-wider">
                                        Total Salary
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-600 bg-gray-800 text-right text-xs font-semibold text-gray-300 uppercase tracking-wider">
                                        Avg. Salary
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="4" className="text-center py-4 text-gray-400">Loading data...</td></tr>
                                ) : (
                                    departmentStats.map((dept) => (
                                        <tr key={dept.name}>
                                            <td className="px-5 py-4 border-b border-gray-600 bg-gray-750 text-sm">
                                                <div className="flex items-center">
                                                    <span className="text-gray-200 font-medium">{dept.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 border-b border-gray-600 bg-gray-750 text-sm text-center">
                                                <span className="py-1 px-3 rounded-full bg-gray-600 text-gray-200 text-xs font-bold">
                                                    {dept.count}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 border-b border-gray-600 bg-gray-750 text-sm text-right text-green-400 font-mono">
                                                {formatCurrency(dept.totalSalary)}
                                            </td>
                                            <td className="px-5 py-4 border-b border-gray-600 bg-gray-750 text-sm text-right text-gray-400">
                                                {formatCurrency(dept.count > 0 ? dept.totalSalary / dept.count : 0)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-700">
                    <button
                        onClick={handlePrint}
                        className="py-2 px-4 bg-gray-600 text-white rounded hover:bg-gray-500 transition font-medium"
                    >
                        Print Report
                    </button>
                    <button
                        onClick={onClose}
                        className="py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-500 transition font-bold"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FinancialReportsModal;
