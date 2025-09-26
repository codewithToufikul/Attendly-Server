/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { Users, BookOpen, CheckCircle, XCircle, UserCheck, UserX, Trash2, Menu, X, LogOut, Shield, Clock, Calendar } from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('users');

  const load = async () => {
    setLoading(true);
    try {
      const [u, c] = await Promise.all([
        api.get('/v2/admin/users'),
        api.get('/v2/admin/classes'),
      ]);
      setUsers(u.data.users || []);
      setClasses(c.data.classes || []);
      setError('');
    } catch {
      setError('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (id, action) => {
    try {
      await api.post(`/v2/admin/users/${id}/${action}`);
      await load();
    } catch {
      alert(`Failed to ${action} user`);
    }
  };

  const deleteClass = async (id) => {
    try {
      await api.delete(`/v2/admin/classes/${id}`);
      await load();
    } catch {
      alert('Failed to delete class');
    }
  };

  const stats = {
    totalUsers: users.length,
    pendingApprovals: users.filter(u => !u.approved).length,
    activeClasses: classes.length,
    totalTeachers: users.filter(u => u.role === 'teacher').length
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const ActionButton = ({ onClick, variant, children, size = "sm" }) => {
    const variants = {
      approve: "bg-emerald-500 hover:bg-emerald-600 text-white",
      reject: "bg-red-500 hover:bg-red-600 text-white",
      activate: "bg-blue-500 hover:bg-blue-600 text-white",
      deactivate: "bg-amber-500 hover:bg-amber-600 text-white",
      delete: "bg-red-500 hover:bg-red-600 text-white"
    };
    
    const sizes = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-4 py-2 text-sm"
    };

    return (
      <button
        onClick={onClick}
        className={`${variants[variant]} ${sizes[size]} rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-md`}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full w-64 bg-white/90 backdrop-blur-md border-r border-white/20 shadow-xl transform transition-transform duration-300 z-50 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Attendly
              </h1>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 hover:bg-gray-100 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'users', label: 'Users', icon: Users },
              { id: 'classes', label: 'Classes', icon: BookOpen }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === item.id 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl p-4 text-white">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">{user?.name?.[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-xs opacity-75 truncate">{user?.email}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="w-full flex items-center justify-center space-x-2 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-white/20 px-4 sm:px-6 py-4 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-xl"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Admin Dashboard</h2>
                <p className="text-sm text-gray-600">Manage users and classes</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-4 sm:p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            <StatCard 
              title="Total Users" 
              value={stats.totalUsers} 
              icon={Users} 
              color="bg-gradient-to-r from-blue-500 to-blue-600"
            />
            <StatCard 
              title="Pending Approvals" 
              value={stats.pendingApprovals} 
              icon={Clock} 
              color="bg-gradient-to-r from-amber-500 to-amber-600"
            />
            <StatCard 
              title="Active Classes" 
              value={stats.activeClasses} 
              icon={BookOpen} 
              color="bg-gradient-to-r from-emerald-500 to-emerald-600"
            />
            <StatCard 
              title="Teachers" 
              value={stats.totalTeachers} 
              icon={Shield} 
              color="bg-gradient-to-r from-purple-500 to-purple-600"
            />
          </div>

          {/* Loading & Error States */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
              <p className="text-gray-600">Loading admin data...</p>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center">
                <XCircle className="w-5 h-5 text-red-500 mr-3" />
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Users Section */}
              {activeTab === 'users' && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                      <Users className="w-6 h-6 text-indigo-600" />
                      <h3 className="text-xl font-semibold text-gray-900">Users Management</h3>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50/50">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Role</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Roll</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {users.map(u => (
                          <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium text-sm mr-4">
                                  {u.name?.[0]?.toUpperCase()}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{u.name}</div>
                                  <div className="text-sm text-gray-500">{u.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 hidden sm:table-cell">
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                u.role === 'teacher' 
                                  ? 'bg-purple-100 text-purple-800' 
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900 hidden md:table-cell">
                              {u.roll || '-'}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col space-y-1">
                                <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                                  u.approved 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {u.approved ? (
                                    <>
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Approved
                                    </>
                                  ) : (
                                    <>
                                      <Clock className="w-3 h-3 mr-1" />
                                      Pending
                                    </>
                                  )}
                                </span>
                                <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                                  u.active 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {u.active ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-2">
                                {!u.approved && (
                                  <>
                                    <ActionButton onClick={() => act(u._id, 'approve')} variant="approve">
                                      Approve
                                    </ActionButton>
                                    <ActionButton onClick={() => act(u._id, 'reject')} variant="reject">
                                      Reject
                                    </ActionButton>
                                  </>
                                )}
                                {u.approved && (
                                  <ActionButton 
                                    onClick={() => act(u._id, u.active ? 'deactivate' : 'activate')} 
                                    variant={u.active ? 'deactivate' : 'activate'}
                                  >
                                    {u.active ? 'Deactivate' : 'Activate'}
                                  </ActionButton>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    
                    {users.length === 0 && (
                      <div className="text-center py-12">
                        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No users found</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Classes Section */}
              {activeTab === 'classes' && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                      <BookOpen className="w-6 h-6 text-indigo-600" />
                      <h3 className="text-xl font-semibold text-gray-900">Classes Management</h3>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50/50">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Teacher</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Schedule</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {classes.map(c => (
                          <tr key={c._id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white mr-4">
                                  <BookOpen className="w-5 h-5" />
                                </div>
                                <div className="text-sm font-medium text-gray-900">{c.subject}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900 hidden sm:table-cell">
                              {c.teacherId}
                            </td>
                            <td className="px-6 py-4 hidden md:table-cell">
                              <div className="text-sm text-gray-900">
                                <div className="flex items-center mb-1">
                                  <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                  {c.dayOfWeek}
                                </div>
                                <div className="flex items-center">
                                  <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                  {c.start} - {c.end}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <ActionButton 
                                onClick={() => deleteClass(c._id)} 
                                variant="delete"
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Delete
                              </ActionButton>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    
                    {classes.length === 0 && (
                      <div className="text-center py-12">
                        <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No classes found</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;