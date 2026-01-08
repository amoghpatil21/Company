import React from 'react';

const EmployeeTable = ({ employees, onEdit, onDelete, currentUser }) => {
    const isAdmin = currentUser?.roles?.includes('ROLE_ADMIN');

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-gray-800 text-white rounded-lg overflow-hidden">
                <thead className="bg-gray-700">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Department</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Salary</th>
                        {isAdmin && <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                    {employees.map((employee) => (
                        <tr key={employee.id} className="hover:bg-gray-700 transition duration-150">
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium">{employee.firstName} {employee.lastName}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{employee.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{employee.department}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">${employee.salary}</td>
                            {isAdmin && (
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => onEdit(employee)}
                                        className="text-blue-400 hover:text-blue-300 mr-4"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => onDelete(employee.id)}
                                        className="text-red-400 hover:text-red-300"
                                    >
                                        Delete
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                    {employees.length === 0 && (
                        <tr>
                            <td colSpan={isAdmin ? 5 : 4} className="px-6 py-4 text-center text-gray-400">
                                No employees found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default EmployeeTable;
