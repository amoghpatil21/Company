import React, { useState, useEffect } from 'react';
import { Briefcase, UserPlus, Users, ChevronRight, CheckCircle, XCircle, Clock } from 'lucide-react';

const RecruitmentManager = () => {
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showJobModal, setShowJobModal] = useState(false);
    const [showCandidateModal, setShowCandidateModal] = useState(false);

    // Form States
    const [newJob, setNewJob] = useState({ title: '', department: '', description: '' });
    const [newCandidate, setNewCandidate] = useState({ fullName: '', email: '', phone: '' });

    const API_URL = 'http://localhost:8081/api/recruitment';
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchJobs();
    }, []);

    useEffect(() => {
        if (selectedJob) {
            fetchCandidates(selectedJob.id);
            const interval = setInterval(() => {
                fetchCandidates(selectedJob.id);
            }, 30000); // Poll every 30 seconds
            return () => clearInterval(interval);
        }
    }, [selectedJob]);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/jobs`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setJobs(data);
            }
        } catch (error) {
            console.error("Error fetching jobs:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCandidates = async (jobId) => {
        try {
            const response = await fetch(`${API_URL}/candidates/${jobId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setCandidates(data);
            }
        } catch (error) {
            console.error("Error fetching candidates:", error);
        }
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/jobs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newJob)
            });
            if (response.ok) {
                fetchJobs();
                setShowJobModal(false);
                setNewJob({ title: '', department: '', description: '' });
            }
        } catch (error) {
            console.error("Error creating job:", error);
        }
    };

    const handleAddCandidate = async (e) => {
        e.preventDefault();
        if (!selectedJob) return;
        try {
            const response = await fetch(`${API_URL}/apply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ ...newCandidate, jobPostId: selectedJob.id })
            });
            if (response.ok) {
                fetchCandidates(selectedJob.id);
                setShowCandidateModal(false);
                setNewCandidate({ fullName: '', email: '', phone: '' });
            }
        } catch (error) {
            console.error("Error adding candidate:", error);
        }
    };

    const updateStatus = async (candidateId, newStatus) => {
        try {
            const response = await fetch(`${API_URL}/candidates/${candidateId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            if (response.ok) {
                fetchCandidates(selectedJob.id);
            }
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    // Kanban Columns
    const stages = ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED'];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Recruitment & Hiring
                </h2>
                <button
                    onClick={() => setShowJobModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                >
                    <Briefcase size={20} /> Post New Job
                </button>
            </div>

            {/* Job List / Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {jobs.map(job => (
                    <div
                        key={job.id}
                        onClick={() => setSelectedJob(job)}
                        className={`p-4 rounded-xl border cursor-pointer transition-all shadow-sm ${selectedJob?.id === job.id
                            ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                            : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
                            }`}
                    >
                        <h3 className="font-semibold text-gray-900">{job.title}</h3>
                        <p className="text-blue-600 text-sm mt-1">{job.department}</p>
                        <div className="flex justify-between items-center mt-4">
                            <span className="text-xs text-gray-500">Posted: {new Date(job.postedDate).toLocaleDateString()}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${job.status === 'OPEN' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                }`}>{job.status}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Candidate Pipeline Area */}
            {selectedJob ? (
                <div className="mt-8">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                            Candidates for <span className="text-blue-600">{selectedJob.title}</span>
                        </h3>
                        <button
                            onClick={() => setShowCandidateModal(true)}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                        >
                            <UserPlus size={16} /> Add Candidate
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <div className="flex gap-4 min-w-max pb-4">
                            {stages.map(stage => (
                                <div key={stage} className="w-72 flex-shrink-0">
                                    <div className="bg-gray-100 rounded-t-lg p-3 border border-gray-200 flex justify-between items-center">
                                        <h4 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">{stage}</h4>
                                        <span className="bg-white text-xs px-2 py-0.5 rounded-full text-gray-600 border border-gray-200 font-medium">
                                            {candidates.filter(c => c.status === stage).length}
                                        </span>
                                    </div>
                                    <div className="bg-gray-50/50 rounded-b-lg p-3 min-h-[200px] space-y-3 border border-gray-200 border-t-0">
                                        {candidates.filter(c => c.status === stage).map(candidate => (
                                            <div key={candidate.id} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm group hover:shadow-md transition-all">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h5 className="font-medium text-gray-900">{candidate.fullName}</h5>
                                                        <p className="text-xs text-gray-500 mt-0.5">{candidate.email}</p>
                                                    </div>
                                                </div>

                                                {/* Quick Actions */}
                                                <div className="flex justify-end gap-1 mt-3 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {stage !== 'APPLIED' && (
                                                        <button
                                                            onClick={() => updateStatus(candidate.id, stages[stages.indexOf(stage) - 1])}
                                                            className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600"
                                                            title="Move Back"
                                                        >
                                                            ←
                                                        </button>
                                                    )}
                                                    {stage !== 'REJECTED' && stage !== 'HIRED' && (
                                                        <button
                                                            onClick={() => updateStatus(candidate.id, stages[stages.indexOf(stage) + 1])}
                                                            className="p-1 hover:bg-blue-50 rounded text-blue-400 hover:text-blue-600"
                                                            title="Move Forward"
                                                        >
                                                            →
                                                        </button>
                                                    )}
                                                    {stage !== 'REJECTED' && (
                                                        <button
                                                            onClick={() => updateStatus(candidate.id, 'REJECTED')}
                                                            className="p-1 hover:bg-red-50 rounded text-red-400 hover:text-red-600"
                                                            title="Reject"
                                                        >
                                                            <XCircle size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                        {candidates.filter(c => c.status === stage).length === 0 && (
                                            <div className="text-center py-8 text-gray-400 text-sm italic">
                                                No candidates
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-20 bg-gray-50 rounded-xl border border-gray-200 border-dashed">
                    <Briefcase className="mx-auto text-gray-400 mb-4" size={48} />
                    <h3 className="text-xl font-medium text-gray-700">Select a Job to View Candidates</h3>
                    <p className="text-gray-500 mt-2">Click on a job card above to manage its recruitment pipeline.</p>
                </div>
            )}

            {/* Create Job Modal */}
            {showJobModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Post New Job</h3>
                        <form onSubmit={handleCreateJob} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    value={newJob.title}
                                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    value={newJob.department}
                                    onChange={(e) => setNewJob({ ...newJob, department: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-24"
                                    value={newJob.description}
                                    onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowJobModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
                                >
                                    Create Job
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Candidate Modal */}
            {showCandidateModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Add Candidate</h3>
                        <form onSubmit={handleAddCandidate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    value={newCandidate.fullName}
                                    onChange={(e) => setNewCandidate({ ...newCandidate, fullName: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    value={newCandidate.email}
                                    onChange={(e) => setNewCandidate({ ...newCandidate, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    value={newCandidate.phone}
                                    onChange={(e) => setNewCandidate({ ...newCandidate, phone: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowCandidateModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
                                >
                                    Add Candidate
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecruitmentManager;
