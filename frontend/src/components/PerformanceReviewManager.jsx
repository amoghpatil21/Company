import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

import { Star, TrendingUp, Calendar, User, MessageCircle, Filter, Trash2 } from 'lucide-react';

const PerformanceReviewManager = () => {
    const [reviews, setReviews] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterEmployeeId, setFilterEmployeeId] = useState('');

    const [newReview, setNewReview] = useState({
        employeeId: '',
        rating: 5,
        comments: '',
        goals: '',
        feedback: ''
    });

    useEffect(() => {
        fetchEmployees();
    }, []);

    useEffect(() => {
        fetchReviews();
    }, [filterEmployeeId]);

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

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const url = filterEmployeeId
                ? `http://localhost:8081/api/performance/employee/${filterEmployeeId}`
                : 'http://localhost:8081/api/performance';

            const res = await axios.get(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReviews(res.data);
        } catch (error) {
            console.error("Failed to fetch reviews", error);
            toast.error("Failed to fetch reviews");
        } finally {
            setLoading(false);
        }
    };

    // List is now already filtered by server if filter is active
    const calculateStats = () => {
        if (reviews.length === 0) return { averageRating: 0, totalReviews: 0 };
        const totalRating = reviews.reduce((acc, curr) => acc + curr.rating, 0);
        const avg = (totalRating / reviews.length).toFixed(1);
        return { averageRating: avg, totalReviews: reviews.length };
    };

    const stats = calculateStats();

    const getFilterLabel = () => {
        if (!filterEmployeeId) return "Organization Average";
        const emp = employees.find(e => e.id === filterEmployeeId);
        return emp ? `${emp.firstName}'s Average` : "Employee Average";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newReview.employeeId) {
            toast.error("Please select an employee");
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:8081/api/performance', newReview, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Review submitted successfully");
            setNewReview({
                employeeId: '',
                rating: 5,
                comments: '',
                goals: '',
                feedback: ''
            });
            fetchReviews();
        } catch (error) {
            toast.error("Failed to submit review");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this review?")) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:8081/api/performance/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Review deleted successfully");
            fetchReviews();
        } catch (error) {
            toast.error("Failed to delete review");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-2">
                    <TrendingUp /> Performance Reviews
                </h2>

                <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                    <Filter className="text-gray-400" size={20} />
                    <select
                        className="border-none bg-transparent focus:ring-0 text-gray-700 font-medium text-sm"
                        value={filterEmployeeId}
                        onChange={(e) => setFilterEmployeeId(e.target.value)}
                    >
                        <option value="">All Employees</option>
                        {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between transition-all hover:shadow-md">
                    <div>
                        <p className="text-gray-500 font-medium text-sm">{getFilterLabel()}</p>
                        <p className="text-4xl font-extrabold text-indigo-600">{stats.averageRating} <span className="text-lg text-gray-400">/ 5</span></p>
                    </div>
                    <Star className="text-yellow-400 h-12 w-12 fill-current" />
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between transition-all hover:shadow-md">
                    <div>
                        <p className="text-gray-500 font-medium text-sm">Reviews Count</p>
                        <p className="text-4xl font-extrabold text-indigo-600">{stats.totalReviews}</p>
                    </div>
                    <MessageCircle className="text-indigo-300 h-12 w-12" />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Review Form */}
                <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit">
                    <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <User size={20} className="text-gray-400" /> New Review
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                            <select
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                value={newReview.employeeId}
                                onChange={(e) => setNewReview({ ...newReview, employeeId: e.target.value })}
                            >
                                <option value="">Select Employee</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        type="button"
                                        key={star}
                                        onClick={() => setNewReview({ ...newReview, rating: star })}
                                        className={`p-2 rounded-lg transition ${newReview.rating >= star ? 'text-yellow-400' : 'text-gray-300'}`}
                                    >
                                        <Star fill="currentColor" size={24} />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Comments</label>
                            <textarea
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                rows="3"
                                value={newReview.comments}
                                onChange={(e) => setNewReview({ ...newReview, comments: e.target.value })}
                                placeholder="Performance summary..."
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Goals</label>
                            <textarea
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                rows="2"
                                value={newReview.goals}
                                onChange={(e) => setNewReview({ ...newReview, goals: e.target.value })}
                                placeholder="Goals for next period..."
                            ></textarea>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg transition shadow-lg shadow-indigo-200"
                        >
                            Submit Review
                        </button>
                    </form>
                </div>

                {/* Reviews List */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <TrendingUp size={20} className="text-gray-400" />
                        {filterEmployeeId ? 'Employee History' : 'Recent Reviews'}
                    </h3>
                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                        {reviews.length === 0 ? (
                            <p className="text-gray-400 text-center py-8">No reviews found.</p>
                        ) : (
                            reviews.map(review => (
                                <div key={review.id} className="p-4 rounded-lg bg-gray-50 border border-gray-100 hover:shadow-md transition">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h4 className="font-bold text-gray-800">{review.employeeName}</h4>
                                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                                <Calendar size={12} /> {review.reviewDate}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="flex bg-yellow-100 px-2 py-1 rounded text-yellow-700 text-xs font-bold items-center gap-1">
                                                {review.rating} <Star size={12} fill="currentColor" />
                                            </div>
                                            <button
                                                onClick={() => handleDelete(review.id)}
                                                className="text-gray-400 hover:text-red-500 transition cursor-pointer"
                                                title="Delete Review"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-gray-600 text-sm mb-2">{review.comments}</p>
                                    {review.goals && (
                                        <div className="mt-2 text-xs bg-indigo-50 text-indigo-700 p-2 rounded">
                                            <strong>Goals:</strong> {review.goals}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PerformanceReviewManager;
