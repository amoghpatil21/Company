import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const SystemSettingsModal = ({ isOpen, onClose }) => {
    const [settings, setSettings] = useState({
        companyName: 'TechCorp Solutions',
        currency: 'INR',
        maintenanceMode: false,
        allowRegistration: true,
        emailNotifications: true
    });

    useEffect(() => {
        // Load from local storage if available
        const savedSettings = localStorage.getItem('systemSettings');
        if (savedSettings) {
            setSettings(JSON.parse(savedSettings));
        }
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSave = () => {
        localStorage.setItem('systemSettings', JSON.stringify(settings));
        toast.success("System settings updated successfully!");
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-lg border border-gray-700 transform transition-all">
                <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                    <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                        <span>⚙️</span> System Settings
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition text-2xl">&times;</button>
                </div>

                <div className="space-y-6">
                    {/* General Settings */}
                    <div>
                        <h4 className="text-blue-400 text-sm font-bold uppercase mb-3">General</h4>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-gray-300 text-sm font-bold mb-2">Company Name</label>
                                <input
                                    type="text"
                                    name="companyName"
                                    value={settings.companyName}
                                    onChange={handleChange}
                                    className="w-full p-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 text-sm font-bold mb-2">Default Currency</label>
                                <select
                                    name="currency"
                                    value={settings.currency}
                                    onChange={handleChange}
                                    className="w-full p-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none transition"
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="INR">INR (₹)</option>
                                    <option value="GBP">GBP (£)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Access Control */}
                    <div>
                        <h4 className="text-red-400 text-sm font-bold uppercase mb-3">Access & Control</h4>
                        <div className="space-y-3">
                            <label className="flex items-center space-x-3 cursor-pointer p-2 rounded hover:bg-gray-700 transition">
                                <input
                                    type="checkbox"
                                    name="maintenanceMode"
                                    checked={settings.maintenanceMode}
                                    onChange={handleChange}
                                    className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600"
                                />
                                <span className="text-gray-300">Maintenance Mode</span>
                            </label>
                            <label className="flex items-center space-x-3 cursor-pointer p-2 rounded hover:bg-gray-700 transition">
                                <input
                                    type="checkbox"
                                    name="allowRegistration"
                                    checked={settings.allowRegistration}
                                    onChange={handleChange}
                                    className="form-checkbox h-5 w-5 text-green-600 rounded bg-gray-700 border-gray-600"
                                />
                                <span className="text-gray-300">Allow User Registration</span>
                            </label>
                            <label className="flex items-center space-x-3 cursor-pointer p-2 rounded hover:bg-gray-700 transition">
                                <input
                                    type="checkbox"
                                    name="emailNotifications"
                                    checked={settings.emailNotifications}
                                    onChange={handleChange}
                                    className="form-checkbox h-5 w-5 text-purple-600 rounded bg-gray-700 border-gray-600"
                                />
                                <span className="text-gray-300">Enable Email Notifications</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-gray-700">
                    <button
                        onClick={onClose}
                        className="py-2 px-4 bg-gray-600 text-white rounded hover:bg-gray-500 transition font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="py-2 px-6 bg-blue-600 text-white rounded hover:bg-blue-500 transition font-bold shadow-lg"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SystemSettingsModal;
