import { useState, useEffect } from 'react';
import { User } from '../../App';
import { Calendar, Clock, DollarSign, Users, Settings, LogOut, CheckCircle, XCircle, Star } from 'lucide-react';
import { AvailabilityManager } from '../trainer/AvailabilityManager';
import { bookingAPI, statsAPI, trainerAPI } from '../../utils/api';

interface TrainerDashboardProps {
  user: User;
  onLogout: () => void;
}

interface Booking {
  id: string;
  userName: string;
  userEmail: string;
  date: string;
  time: string;
  status: 'pending' | 'accepted' | 'rejected';
  skill: string;
}

interface TrainerProfile {
  id: string;
  name: string;
  email: string;
  skill: string;
  experience: number;
  fee: number;
  location: string;
  bio: string;
}

export function TrainerDashboard({ user, onLogout }: TrainerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'bookings' | 'availability' | 'profile'>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [trainerProfile, setTrainerProfile] = useState<TrainerProfile | null>(null);
  const [stats, setStats] = useState({
    pending: 0,
    upcoming: 0,
    completed: 0,
    rating: 4.8,
    totalEarnings: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTrainerData();
  }, []);

  const fetchTrainerData = async () => {
    try {
      // Fetch trainer profile
      const trainers = await trainerAPI.getAll({});
      const myProfile = trainers.find((t: any) => t.email === user.email);
      
      if (myProfile) {
        setTrainerProfile(myProfile);
        
        // Fetch bookings
        const bookingsData = await bookingAPI.getTrainerBookings(myProfile.id);
        const mappedBookings = bookingsData.map((b: any) => ({
          id: b.id,
          userName: b.users?.name || 'Unknown User',
          userEmail: b.users?.email || '',
          date: b.date,
          time: b.time,
          status: b.status,
          skill: b.skill
        }));
        setBookings(mappedBookings);

        // Fetch stats
        const statsData = await statsAPI.getTrainerStats(myProfile.id);
        setStats(statsData);
      }
    } catch (error) {
      console.error('Failed to fetch trainer data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptBooking = async (bookingId: string) => {
    try {
      await bookingAPI.updateStatus(bookingId, 'accepted');
      fetchTrainerData(); // Refresh data
    } catch (error: any) {
      console.error('Accept booking error:', error);
      alert(error.message || 'Failed to accept booking');
    }
  };

  const handleRejectBooking = async (bookingId: string) => {
    try {
      await bookingAPI.updateStatus(bookingId, 'rejected');
      fetchTrainerData(); // Refresh data
    } catch (error: any) {
      console.error('Reject booking error:', error);
      alert(error.message || 'Failed to reject booking');
    }
  };

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const upcomingBookings = bookings.filter(b => b.status === 'accepted');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-white">{user.name}</h2>
              <p className="text-sm text-gray-400">Trainer Dashboard</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-2xl text-white">{upcomingBookings.length}</p>
                <p className="text-sm text-gray-400">Upcoming</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-pink-400" />
              </div>
              <div>
                <p className="text-2xl text-white">{pendingBookings.length}</p>
                <p className="text-sm text-gray-400">Pending</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl text-white">$1,250</p>
                <p className="text-sm text-gray-400">This Month</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Star className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl text-white">4.8</p>
                <p className="text-sm text-gray-400">Rating</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-white/10">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-3 text-sm transition-colors relative ${
              activeTab === 'bookings'
                ? 'text-purple-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Booking Requests
            {activeTab === 'bookings' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('availability')}
            className={`px-4 py-3 text-sm transition-colors relative ${
              activeTab === 'availability'
                ? 'text-purple-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Availability
            {activeTab === 'availability' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-3 text-sm transition-colors relative ${
              activeTab === 'profile'
                ? 'text-purple-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Profile
            {activeTab === 'profile' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500" />
            )}
          </button>
        </div>

        {/* Content */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl text-white mb-4">Pending Requests</h3>
              <div className="space-y-4">
                {pendingBookings.length === 0 ? (
                  <div className="p-8 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-center text-gray-400">
                    No pending booking requests
                  </div>
                ) : (
                  pendingBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-white mb-1">{booking.userName}</h4>
                          <p className="text-sm text-gray-400 mb-3">{booking.userEmail}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-300">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(booking.date).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {booking.time}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAcceptBooking(booking.id)}
                            className="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition-all flex items-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={() => handleRejectBooking(booking.id)}
                            className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all flex items-center gap-2"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xl text-white mb-4">Upcoming Sessions</h3>
              <div className="space-y-4">
                {upcomingBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-white mb-1">{booking.userName}</h4>
                        <div className="flex items-center gap-4 text-sm text-gray-300">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(booking.date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {booking.time}
                          </span>
                        </div>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm">
                        Confirmed
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'availability' && <AvailabilityManager />}

        {activeTab === 'profile' && (
          <div className="max-w-2xl">
            <div className="p-8 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10">
              <h3 className="text-xl text-white mb-6">Profile Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">Name</label>
                  <input
                    type="text"
                    defaultValue={user.name}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-2">Email</label>
                  <input
                    type="email"
                    defaultValue={user.email}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-2">Bio</label>
                  <textarea
                    rows={4}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white resize-none"
                    placeholder="Tell us about your experience and expertise..."
                  />
                </div>
                <button className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white transition-all">
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}