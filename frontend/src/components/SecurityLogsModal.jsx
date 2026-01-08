import { useState, useEffect } from 'react';

const SecurityLogsModal = ({ isOpen, onClose }) => {
    const [logs, setLogs] = useState([]);
    const [filter, setFilter] = useState('ALL');
    const [loading, setLoading] = useState(false);

    // Fetch logs on mount and poll
    // (Using useEffect inside a modal is okay if it only runs when open, 
    // but easier to just fetch when isOpen changes or poll continuously if critical. 
    // For now, poll when open.)
    useEffect(() => {
        if (isOpen) {
            fetchLogs();
            const interval = setInterval(fetchLogs, 3000); // 3s poll for "Real-time" feel
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    const fetchLogs = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8081/api/dashboard/audit-logs', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                const mapped = data.map(log => ({
                    id: log.id,
                    timestamp: log.timestamp,
                    level: mapActionToLevel(log.action),
                    action: log.action,
                    message: log.details || log.action,
                    ip: log.username || 'System'
                }));
                // Sort by timestamp desc
                mapped.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                setLogs(mapped);
            }
        } catch (error) {
            console.error("Failed to fetch logs", error);
        }
    };

    const mapActionToLevel = (action) => {
        if (action.includes('FAILED') || action.includes('ERROR')) return 'ERROR';
        if (action.includes('WARN')) return 'WARN';
        if (action === 'LOGIN_SUCCESS' || action === 'USER_REGISTERED') return 'INFO';
        return 'INFO';
    };

    // Filter Logic
    const filteredLogs = filter === 'ALL' ? logs : logs.filter(log => log.level === filter);

    const getLevelColor = (level) => {
        switch (level) {
            case 'INFO': return 'bg-blue-900 text-blue-200 border-blue-700';
            case 'WARN': return 'bg-yellow-900 text-yellow-200 border-yellow-700';
            case 'ERROR': return 'bg-red-900 text-red-200 border-red-700';
            default: return 'bg-gray-700 text-gray-300';
        }
    };

    const handleExportCSV = () => {
        if (logs.length === 0) return;

        const headers = ["Timestamp", "Level", "Action", "Message", "User/IP"];
        const rows = logs.map(log => [
            new Date(log.timestamp).toLocaleString(),
            log.level,
            log.action,
            `"${log.message.replace(/"/g, '""')}"`, // Escape quotes
            log.ip
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `security_logs_${new Date().toISOString()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-5xl border border-gray-700 h-[85vh] flex flex-col">
                <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                    <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                        <span>🔐</span> Security Audit Logs
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition text-2xl">&times;</button>
                </div>

                {/* Filters */}
                <div className="flex gap-2 mb-4">
                    {['ALL', 'INFO', 'WARN', 'ERROR'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded text-sm font-bold transition ${filter === f
                                ? f === 'ERROR' ? 'bg-red-600 text-white'
                                    : f === 'WARN' ? 'bg-yellow-600 text-white'
                                        : f === 'INFO' ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-900'
                                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}
                        >
                            {f === 'ALL' ? 'All Events' : f}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto bg-gray-900 rounded-lg p-2 border border-gray-700 font-mono text-sm custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 bg-gray-900 z-10">
                            <tr>
                                <th className="p-3 border-b border-gray-700 text-gray-400 w-48">Timestamp</th>
                                <th className="p-3 border-b border-gray-700 text-gray-400 w-24">Level</th>
                                <th className="p-3 border-b border-gray-700 text-gray-400">Message</th>
                                <th className="p-3 border-b border-gray-700 text-gray-400 w-32 text-right">User</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLogs.length > 0 ? filteredLogs.map(log => (
                                <tr key={log.id} className="hover:bg-gray-800 transition group">
                                    <td className="p-3 border-b border-gray-800 text-gray-500 group-hover:text-gray-300">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="p-3 border-b border-gray-800">
                                        <span className={`px-2 py-1 rounded text-xs border ${getLevelColor(log.level)}`}>
                                            {log.level}
                                        </span>
                                    </td>
                                    <td className="p-3 border-b border-gray-800 text-gray-300 group-hover:text-white">
                                        {log.message}
                                    </td>
                                    <td className="p-3 border-b border-gray-800 text-gray-500 text-right font-xs">
                                        {log.ip}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="p-4 text-center text-gray-500">No logs found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-700">
                    <button
                        onClick={handleExportCSV}
                        className="py-2 px-4 bg-gray-600 text-white rounded hover:bg-gray-500 transition font-medium"
                    >
                        Export CSV
                    </button>
                    <button
                        onClick={onClose}
                        className="py-2 px-4 bg-gray-700 text-white rounded hover:bg-gray-600 transition font-bold"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SecurityLogsModal;
