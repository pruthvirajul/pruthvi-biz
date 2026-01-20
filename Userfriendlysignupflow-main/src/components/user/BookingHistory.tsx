import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, XCircle } from 'lucide-react';
import { bookingAPI } from '../../utils/api';

interface Booking {
  id: string;
  trainerName: string;
  skill: string;
  date: string;
  time: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  location: string;
  fee: number;
}

export function BookingHistory() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const data = await bookingAPI.getUserBookings();
      
      // Map backend data to UI format
      const mappedBookings = data.map((b: any) => ({
        id: b.id,
        trainerName: b.trainers?.name || 'Unknown Trainer',
        skill: b.skill,
        date: b.date,
        time: b.time,
        status: b.status,
        location: b.trainers?.location || 'Remote',
        fee: b.trainers?.fee || 0
      }));

      setBookings(mappedBookings);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const upcomingBookings = bookings.filter(b => 
    (b.status === 'pending' || b.status === 'accepted') && new Date(b.date) >= new Date()
  );
  const pastBookings = bookings.filter(b => b.status === 'completed');

  const handleCancelBooking = async (bookingId: string) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingAPI.cancel(bookingId);
        alert('Booking cancelled successfully');
        fetchBookings(); // Refresh bookings
      } catch (error: any) {
        console.error('Cancel booking error:', error);
        alert(error.message || 'Failed to cancel booking');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12 text-gray-400">
        Loading bookings...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Upcoming Bookings */}
      <div>
        <h3 className="text-xl text-white mb-4">Upcoming Sessions</h3>
        <div className="space-y-4">
          {upcomingBookings.length === 0 ? (
            <div className="p-8 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-center text-gray-400">
              No upcoming bookings. Find a trainer to get started!
            </div>
          ) : (
            upcomingBookings.map((booking) => (
              <div
                key={booking.id}
                className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h4 className="text-lg text-white">{booking.trainerName}</h4>
                      <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs border border-purple-500/30">
                        {booking.skill}
                      </span>
                      {booking.status === 'pending' && (
                        <span className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs border border-yellow-500/30">
                          Pending Approval
                        </span>
                      )}
                      {booking.status === 'accepted' && (
                        <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs border border-green-500/30">
                          Confirmed
                        </span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-300">
                      <span className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(booking.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        {booking.time}
                      </span>
                      <span className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        {booking.location}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-lg text-white">${booking.fee}</span>
                    {booking.status !== 'cancelled' && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all text-sm flex items-center gap-1"
                      >
                        <XCircle className="w-4 h-4" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Past Bookings */}
      <div>
        <h3 className="text-xl text-white mb-4">Past Sessions</h3>
        <div className="space-y-4">
          {pastBookings.length === 0 ? (
            <div className="p-8 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-center text-gray-400">
              No past bookings yet
            </div>
          ) : (
            pastBookings.map((booking) => (
              <div
                key={booking.id}
                className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 opacity-75"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h4 className="text-lg text-white">{booking.trainerName}</h4>
                      <span className="px-3 py-1 rounded-full bg-gray-500/20 text-gray-400 text-xs border border-gray-500/30">
                        {booking.skill}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs border border-green-500/30">
                        Completed
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-6 text-sm text-gray-400">
                      <span className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(booking.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {booking.time}
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <button className="px-4 py-2 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-all text-sm">
                      Book Again
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}