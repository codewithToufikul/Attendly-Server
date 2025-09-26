/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { getSocket, joinClassRoom } from '../utils/socket';
import { 
  BookOpen, 
  Users, 
  Clock, 
  MapPin, 
  Calendar, 
  Plus, 
  CheckCircle, 
  XCircle, 
  LogOut, 
  GraduationCap,
  AlertCircle,
  User,
  Mail,
  Building
} from 'lucide-react';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ subject: '', dayOfWeek: 1, start: '09:00', end: '09:45', room: '' });
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [creating, setCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/v2/teacher/today-classes');
      setClasses(res.data.classes || []);
      setError('');
    } catch {
      setError('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Load students for selection
  const loadStudents = async () => {
    try {
      const res = await api.get('/v2/teacher/students');
      setStudents(res.data.students || []);
    } catch {
      // ignore
    }
  };
  useEffect(() => { loadStudents(); }, []);

  // Subscribe to real-time attendance updates
  useEffect(() => {
    const s = getSocket();
    // Join rooms for each class when classes change
    classes.forEach(c => joinClassRoom(c._id));
    const handler = (payload) => {
      // Update local state to mark student present
      setClasses(prev => prev.map(cls => {
        if (String(cls._id) !== String(payload.classId)) return cls;
        const updated = { ...cls };
        updated.students = (updated.students || []).map(stu =>
          String(stu._id) === String(payload.studentId) ? { ...stu, present: true } : stu
        );
        return updated;
      }));
    };
    s.on('attendance:marked', handler);
    return () => {
      s.off('attendance:marked', handler);
    };
  }, [classes]);

  const toggleStudent = (id) => {
    setSelectedStudents(prev => prev.includes(id)
      ? prev.filter(x => x !== id)
      : [...prev, id]
    );
  };

  const submitClass = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const body = {
        subject: form.subject,
        students: selectedStudents,
        dayOfWeek: Number(form.dayOfWeek),
        start: form.start,
        end: form.end,
        room: form.room,
      };
      const res = await api.post('/v2/teacher/classes', body);
      if (res.data?.success) {
        setForm({ subject: '', dayOfWeek: 1, start: '09:00', end: '09:45', room: '' });
        setSelectedStudents([]);
        setShowCreateForm(false);
        await load();
        alert('Class created');
      } else {
        alert(res.data?.message || 'Failed to create class');
      }
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to create class');
    } finally {
      setCreating(false);
    }
  };

  const stats = {
    totalClasses: classes.length,
    totalStudents: classes.reduce((sum, cls) => sum + (cls.students?.length || 0), 0),
    presentStudents: classes.reduce((sum, cls) => sum + (cls.students?.filter(s => s.present).length || 0), 0),
    attendanceRate: classes.length > 0 ? 
      Math.round((classes.reduce((sum, cls) => sum + (cls.students?.filter(s => s.present).length || 0), 0) / 
      classes.reduce((sum, cls) => sum + (cls.students?.length || 0), 0)) * 100) || 0 : 0
  };

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full opacity-20 blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="relative bg-white/80 backdrop-blur-md border-b border-white/20 shadow-lg">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    Attendly
                  </h1>
                  <p className="text-sm text-gray-600">Teacher Dashboard</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl text-white">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">{user?.name?.[0]}</span>
                </div>
                <div>
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs opacity-75">Teacher</p>
                </div>
              </div>
              <button 
                onClick={logout}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="relative p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <StatCard 
            title="Today's Classes" 
            value={stats.totalClasses} 
            icon={BookOpen} 
            color="bg-gradient-to-r from-emerald-500 to-emerald-600"
          />
          <StatCard 
            title="Total Students" 
            value={stats.totalStudents} 
            icon={Users} 
            color="bg-gradient-to-r from-teal-500 to-teal-600"
          />
          <StatCard 
            title="Present Today" 
            value={stats.presentStudents} 
            icon={CheckCircle} 
            color="bg-gradient-to-r from-green-500 to-green-600"
          />
          <StatCard 
            title="Attendance Rate" 
            value={`${stats.attendanceRate}%`} 
            icon={GraduationCap} 
            color="bg-gradient-to-r from-blue-500 to-blue-600"
          />
        </div>

        {/* Create Class Section */}
        <div className="mb-8">
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>Create New Class</span>
          </button>
        </div>

        {showCreateForm && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-6 sm:p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <Plus className="w-6 h-6 mr-2 text-emerald-600" />
                Create New Class
              </h2>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <div onSubmit={submitClass}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Subject and Room */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input 
                        className="w-full pl-10 pr-4 py-3 bg-white/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        value={form.subject} 
                        onChange={e => setForm({ ...form, subject: e.target.value })} 
                        placeholder="Enter subject name"
                        required 
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Room</label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input 
                        className="w-full pl-10 pr-4 py-3 bg-white/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        value={form.room} 
                        onChange={e => setForm({ ...form, room: e.target.value })} 
                        placeholder="Enter room number"
                      />
                    </div>
                  </div>
                </div>

                {/* Schedule */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Day of Week</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select 
                        className="w-full pl-10 pr-4 py-3 bg-white/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all appearance-none"
                        value={form.dayOfWeek} 
                        onChange={e => setForm({ ...form, dayOfWeek: e.target.value })}
                      >
                        {days.map((day, index) => (
                          <option key={index} value={index}>{day}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Start Time</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input 
                          type="time"
                          className="w-full pl-10 pr-4 py-3 bg-white/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                          value={form.start} 
                          onChange={e => setForm({ ...form, start: e.target.value })} 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">End Time</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input 
                          type="time"
                          className="w-full pl-10 pr-4 py-3 bg-white/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                          value={form.end} 
                          onChange={e => setForm({ ...form, end: e.target.value })} 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Student Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Select Students</label>
                <div className="bg-gray-50 rounded-xl p-4 max-h-64 overflow-y-auto">
                  {students.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {students.map(s => (
                        <label key={s._id} className="flex items-center space-x-3 p-3 bg-white rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                          <input 
                            type="checkbox" 
                            checked={selectedStudents.includes(s._id)} 
                            onChange={() => toggleStudent(s._id)}
                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{s.name}</p>
                            <p className="text-xs text-gray-500">{s.roll || s.email}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-500">No approved students available yet.</p>
                    </div>
                  )}
                </div>
                {selectedStudents.length > 0 && (
                  <p className="text-sm text-emerald-600 mt-2 font-medium">
                    {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''} selected
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                onClick={submitClass}
                disabled={creating}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:transform-none"
              >
                {creating ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <span>Creating Class...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <Plus className="w-5 h-5" />
                    <span>Create Class</span>
                  </div>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Today's Classes */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Clock className="w-6 h-6 mr-2 text-emerald-600" />
            Today's Classes
          </h2>

          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mb-4"></div>
              <p className="text-gray-600">Loading classes...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          )}

          {!loading && !error && (
            <div className="grid gap-6">
              {classes.map(cls => (
                <div key={cls._id} className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg overflow-hidden">
                  {/* Class Header */}
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-4 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold">{cls.subject}</h3>
                        <div className="flex items-center space-x-4 mt-1 text-emerald-100">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm">{cls.start} - {cls.end}</span>
                          </div>
                          {cls.room && (
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4" />
                              <span className="text-sm">Room {cls.room}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          {cls.students?.filter(s => s.present).length || 0}/{cls.students?.length || 0}
                        </div>
                        <div className="text-sm text-emerald-100">Present</div>
                      </div>
                    </div>
                  </div>

                  {/* Students List */}
                  <div className="p-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <Users className="w-5 h-5 mr-2" />
                      Students
                    </h4>
                    
                    {cls.students?.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-gray-200">
                              <th className="text-left py-3 px-2 font-semibold text-gray-700">Student</th>
                              <th className="text-left py-3 px-2 font-semibold text-gray-700 hidden sm:table-cell">Roll</th>
                              <th className="text-left py-3 px-2 font-semibold text-gray-700">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cls.students.map(s => (
                              <tr key={s._id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                                <td className="py-4 px-2">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                                      {s.name?.[0]?.toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="font-medium text-gray-900">{s.name}</div>
                                      <div className="text-sm text-gray-500 sm:hidden">{s.roll || '-'}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-2 text-gray-600 hidden sm:table-cell">{s.roll || '-'}</td>
                                <td className="py-4 px-2">
                                  {s.present ? (
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                      <CheckCircle className="w-4 h-4 mr-1" />
                                      Present
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                                      <XCircle className="w-4 h-4 mr-1" />
                                      Absent
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-500">No students enrolled in this class.</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {classes.length === 0 && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-12 text-center">
                  <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Classes Today</h3>
                  <p className="text-gray-600 mb-6">You don't have any classes scheduled for today. Create a new class to get started!</p>
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
                  >
                    Create Your First Class
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;