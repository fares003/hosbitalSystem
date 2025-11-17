'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User } from '@/types';

interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  totalNurses: number;
  totalSessions: number;
  todaySessions: number;
  scheduledSessions: number;
  inProgressSessions: number;
  completedSessions: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    totalDoctors: 0,
    totalNurses: 0,
    totalSessions: 0,
    todaySessions: 0,
    scheduledSessions: 0,
    inProgressSessions: 0,
    completedSessions: 0,
  });

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token || !userData) {
      console.log(
        "before the issue"
      )
      router.push('/auth/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      

    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/auth/login');
    }

    // Load real stats from the API
    const loadStats = async () => {
      try {
        setStatsLoading(true);
        const response = await fetch('/api/dashboard/stats');
        if (response.ok) {
          const statsData = await response.json();
          setStats(statsData);
        } else {
          console.error('Failed to load stats');
          // Set default stats if API fails
          setStats({
            totalPatients: 0,
            totalDoctors: 0,
            totalNurses: 0,
            totalSessions: 0,
            todaySessions: 0,
            scheduledSessions: 0,
            inProgressSessions: 0,
            completedSessions: 0,
          });
        }
      } catch (error) {
        console.error('Error loading stats:', error);
        // Set default stats if API fails
        setStats({
          totalPatients: 0,
          totalDoctors: 0,
          totalNurses: 0,
          totalSessions: 0,
          todaySessions: 0,
          scheduledSessions: 0,
          inProgressSessions: 0,
          completedSessions: 0,
        });
      } finally {
        setStatsLoading(false);
        setLoading(false);
      }
    };

    loadStats();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/auth/login');
  };

  const refreshStats = async () => {
    try {
      setStatsLoading(true);
      const response = await fetch('/api/dashboard/stats');
      if (response.ok) {
        const statsData = await response.json();
        setStats(statsData);
      }
    } catch (error) {
      console.error('Error refreshing stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  if (!user || loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const getRoleBasedContent = () => {
    switch (user.role) {
      case 'doctor':
        return {
          title: 'Doctor Dashboard',
          description: 'Manage your patients and sessions',
          cards: [
            { title: 'Total Patients', value: stats.totalPatients.toString(), description: 'Patients in the system' },
            { title: 'Today\'s Sessions', value: stats.todaySessions.toString(), description: 'Sessions scheduled for today' },
            { title: 'Completed Sessions', value: stats.completedSessions.toString(), description: 'Sessions completed' },
            { title: 'In Progress', value: stats.inProgressSessions.toString(), description: 'Currently active sessions' },
          ],
        };
      case 'nurse':
        return {
          title: 'Nurse Dashboard',
          description: 'Assist doctors and manage patient care',
          cards: [
            { title: 'Total Patients', value: stats.totalPatients.toString(), description: 'Patients in the system' },
            { title: 'Today\'s Sessions', value: stats.todaySessions.toString(), description: 'Sessions for today' },
            { title: 'Scheduled Sessions', value: stats.scheduledSessions.toString(), description: 'Pending sessions' },
            { title: 'Total Sessions', value: stats.totalSessions.toString(), description: 'All sessions in system' },
          ],
        };
      case 'patient':
        return {
          title: 'Patient Dashboard',
          description: 'Manage your health records and sessions',
          cards: [
            { title: 'Available Doctors', value: stats.totalDoctors.toString(), description: 'Doctors available' },
            { title: 'Available Nurses', value: stats.totalNurses.toString(), description: 'Nurses available' },
            { title: 'Today\'s Sessions', value: stats.todaySessions.toString(), description: 'Sessions today' },
            { title: 'Total Sessions', value: stats.totalSessions.toString(), description: 'All sessions scheduled' },
          ],
        };
      default:
        return {
          title: 'Admin Dashboard',
          description: 'Manage the entire hospital system',
          cards: [
            { title: 'Total Patients', value: stats.totalPatients.toString(), description: 'Registered patients' },
            { title: 'Total Doctors', value: stats.totalDoctors.toString(), description: 'Active doctors' },
            { title: 'Total Nurses', value: stats.totalNurses.toString(), description: 'Active nurses' },
            { title: 'Sessions Today', value: stats.todaySessions.toString(), description: 'Scheduled sessions' },
          ],
        };
    }
  };

  const content = getRoleBasedContent();

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Hospital Management System</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user.name}</span>
              <Button onClick={refreshStats} variant="outline" size="sm" disabled={statsLoading}>
                {statsLoading ? 'Loading...' : 'Refresh Stats'}
              </Button>
              <Button onClick={handleLogout} variant="outline" size="sm">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">{content.title}</h2>
            <p className="mt-2 text-gray-600">{content.description}</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {content.cards.map((card, index) => (
              <Card key={index}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">{card.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{card.value}</div>
                  <p className="text-xs text-gray-500 mt-1">{card.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks for your role</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {user.role === 'patient' && (
                  <>
                    <Button className="w-full" variant="outline">
                      View My Sessions
                    </Button>
                    <Button className="w-full" variant="outline">
                      Contact Support
                    </Button>
                  </>
                )}
                {user.role === 'doctor' && (
                  <>
                    <Button 
                      className="w-full" 
                      variant="outline"
                      onClick={() => router.push('/dashboard/nurse')}
                    >
                      Go to Nurse Dashboard
                    </Button>
                    <Button className="w-full" variant="outline">
                      View All Sessions
                    </Button>
                  </>
                )}
                {user.role === 'nurse' && (
                  <>
                    <Button 
                      className="w-full" 
                      onClick={() => router.push('/dashboard/nurse')}
                    >
                      Go to Nurse Dashboard
                    </Button>
                    <Button className="w-full" variant="outline">
                      View Session Schedule
                    </Button>
                  </>
                )}
                {(!user.role || (user.role !== 'patient' && user.role !== 'doctor' && user.role !== 'nurse')) && (
                  <>
                    <Button 
                      className="w-full" 
                      onClick={() => router.push('/dashboard/nurse')}
                    >
                      Go to Nurse Dashboard
                    </Button>
                    <Button className="w-full" variant="outline">
                      System Management
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your recent actions and updates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="text-sm">
                      <p className="font-medium">Profile updated</p>
                      <p className="text-gray-500">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="text-sm">
                      <p className="font-medium">Account created</p>
                      <p className="text-gray-500">Just now</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* User Profile Card */}
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Your account details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Name</p>
                    <p className="text-lg text-gray-900">{user.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Email</p>
                    <p className="text-lg text-gray-900">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Role</p>
                    <p className="text-lg text-gray-900 capitalize">{user.role}</p>
                  </div>
                  {user.phone && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Phone</p>
                      <p className="text-lg text-gray-900">{user.phone}</p>
                    </div>
                  )}
                  {user.dateOfBirth && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Date of Birth</p>
                      <p className="text-lg text-gray-900">{new Date(user.dateOfBirth).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}