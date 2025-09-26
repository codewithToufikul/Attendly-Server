/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Camera from '../components/Camera';
import { imageToEmbedding } from '../utils/face';
import { 
  BookOpen, 
  Clock, 
  MapPin, 
  CheckCircle, 
  XCircle, 
  LogOut, 
  User,
  AlertCircle,
  Calendar,
  Target,
  Activity,
  Award
} from 'lucide-react';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeClassId, setActiveClassId] = useState(null);
  const [marking, setMarking] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/v2/student/today-classes');
      setClasses(res.data.classes || []);
      setError('');
    } catch {
      setError('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCapture = async (imageData) => {
    if (!activeClassId) return;
    setMarking(true);
    try {
      const embedding = await imageToEmbedding(imageData);
      const res = await api.post('/v2/student/attendance', { classId: activeClassId, embedding });
      if (res.data?.success) {
        setActiveClassId(null);
        await load();
        alert('Attendance marked!');
      } else {
        alert(res.data?.message || 'Failed to mark attendance');
      }
    } catch {
      alert('Failed to mark attendance');
    } finally {
      setMarking(false);
    }
  };

  const stats = {
    totalClasses: classes.length,
    attendedClasses: classes.filter(cls => cls.attendanceGiven).length,
    ongoingClasses: classes.filter(cls => cls.isOngoing && !cls.attendanceGiven).length,
    attendanceRate: classes.length > 0 ? Math.round((classes.filter(cls => cls.attendanceGiven).length / classes.length) * 100) : 0
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full opacity-20 blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="relative bg-white/80 backdrop-blur-md border-b border-white/20 shadow-lg">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Attendly
                  </h1>
                  <p className="text-sm text-gray-600">Student Portal</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl text-white">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">{user?.name?.[0]}</span>
                </div>
                <div>
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs opacity-75">Roll: {user?.roll}</p>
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
            color="bg-gradient-to-r from-blue-500 to-blue-600"
          />
          <StatCard 
            title="Attended" 
            value={stats.attendedClasses} 
            icon={CheckCircle} 
            color="bg-gradient-to-r from-green-500 to-green-600"
          />
          <StatCard 
            title="Pending" 
            value={stats.ongoingClasses} 
            icon={Clock} 
            color="bg-gradient-to-r from-amber-500 to-amber-600"
          />
          <StatCard 
            title="Attendance Rate" 
            value={`${stats.attendanceRate}%`} 
            icon={Award} 
            color="bg-gradient-to-r from-purple-500 to-purple-600"
          />
        </div>

        {/* Today's Classes */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Calendar className="w-6 h-6 mr-2 text-blue-600" />
            Today's Classes
          </h2>

          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading your classes...</p>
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
                  <div className={`px-6 py-4 ${
                    cls.attendanceGiven 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                      : cls.isOngoing 
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500'
                        : 'bg-gradient-to-r from-gray-400 to-gray-500'
                  } text-white`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold">{cls.subject}</h3>
                        <div className="flex items-center space-x-4 mt-1 text-white/90">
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
                        {cls.attendanceGiven ? (
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="w-8 h-8" />
                            <span className="text-lg font-semibold">Marked</span>
                          </div>
                        ) : cls.isOngoing ? (
                          <div className="flex items-center space-x-2">
                            <Activity className="w-8 h-8 animate-pulse" />
                            <span className="text-lg font-semibold">Ongoing</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <XCircle className="w-8 h-8" />
                            <span className="text-lg font-semibold">Ended</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Class Content */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
                          cls.isOngoing ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <div className={`w-2 h-2 rounded-full ${cls.isOngoing ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                          {cls.isOngoing ? 'Active' : 'Inactive'}
                        </div>
                        
                        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
                          cls.attendanceGiven ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-600'
                        }`}>
                          {cls.attendanceGiven ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          {cls.attendanceGiven ? 'Attendance Given' : 'Attendance Pending'}
                        </div>
                      </div>
                    </div>

                    {/* Attendance Action */}
                    {cls.isOngoing && !cls.attendanceGiven && (
                      <div className="bg-blue-50 rounded-xl p-4 mb-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Target className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-blue-900">Mark Your Attendance</h4>
                              <p className="text-sm text-blue-700">Use face recognition to mark your attendance</p>
                            </div>
                          </div>
                          <button
                            onClick={() => setActiveClassId(activeClassId === cls._id ? null : cls._id)}
                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                          >
                            {activeClassId === cls._id ? 'Cancel' : 'Give Attendance'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Camera Interface */}
                    {activeClassId === cls._id && (
                      <div className="bg-gray-50 rounded-2xl p-6">
                        <div className="text-center mb-4">
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">Face Recognition</h4>
                          <p className="text-sm text-gray-600">Look directly at the camera and ensure good lighting</p>
                        </div>
                        
                        <div className="bg-white rounded-xl p-4 mb-4">
                          <Camera onCapture={handleCapture} />
                        </div>
                        
                        {marking && (
                          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-center space-x-3">
                            <div className="w-5 h-5 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                            <p className="text-blue-700 font-medium">Verifying face and marking attendance...</p>
                          </div>
                        )}

                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-4">
                          <div className="flex items-start space-x-3">
                            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                            <div>
                              <h5 className="font-semibold text-amber-900 mb-1">Recognition Guidelines:</h5>
                              <ul className="text-sm text-amber-800 space-y-1">
                                <li>• Look directly at the camera</li>
                                <li>• Ensure your face is well-lit</li>
                                <li>• Remove glasses if possible</li>
                                <li>• Keep a neutral expression</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Class completed but not marked */}
                    {!cls.isOngoing && !cls.attendanceGiven && (
                      <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
                        <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                        <div>
                          <h4 className="font-semibold text-red-900">Attendance Not Marked</h4>
                          <p className="text-sm text-red-700">This class has ended and attendance can no longer be marked.</p>
                        </div>
                      </div>
                    )}

                    {/* Successfully marked */}
                    {cls.attendanceGiven && (
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <div>
                          <h4 className="font-semibold text-green-900">Attendance Marked Successfully</h4>
                          <p className="text-sm text-green-700">Your attendance for this class has been recorded.</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {classes.length === 0 && (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-12 text-center">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Classes Today</h3>
                  <p className="text-gray-600">You don't have any classes scheduled for today. Enjoy your free time!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;