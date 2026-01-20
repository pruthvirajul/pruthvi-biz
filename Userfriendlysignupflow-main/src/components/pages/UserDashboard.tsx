import { useState, useEffect } from 'react';
import { User } from '../../App';
import { Search, LogOut, Calendar, Clock, Star, MapPin, DollarSign, Filter } from 'lucide-react';
import { TrainerCard } from '../user/TrainerCard';
import { BookingHistory } from '../user/BookingHistory';
import { trainerAPI, bookingAPI } from '../../utils/api';
import { initDbSql } from '../../supabase/initDbSql';

interface UserDashboardProps {
  user: User;
  onLogout: () => void;
}

export interface Trainer {
  id: string;
  name: string;
  skill: string;
  experience: number;
  rating: number;
  reviews: number;
  fee: number;
  location: string;
  image: string;
  bio: string;
  availability: string[];
}

export function UserDashboard({ user, onLogout }: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<'search' | 'bookings'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [bookingTrainer, setBookingTrainer] = useState<Trainer | null>(null);

  // Fetch trainers
  useEffect(() => {
    fetchTrainers();
  }, [selectedSkill, searchQuery]);

  const fetchTrainers = async () => {
    setIsLoading(true);
    try {
      const filters: any = {};
      if (selectedSkill !== 'all') filters.skill = selectedSkill;
      if (searchQuery) filters.search = searchQuery;

      const data = await trainerAPI.getAll(filters);
      
      // Map database trainers to UI format
      const mappedTrainers = data.map((t: any) => ({
        id: t.id,
        name: t.name,
        skill: t.skill,
        experience: t.experience,
        rating: t.rating || 4.8,
        reviews: t.reviews || 0,
        fee: t.fee,
        location: t.location || 'Remote',
        image: getTrainerImage(t.skill),
        bio: t.bio || `Expert ${t.skill} trainer`,
        availability: []
      }));

      setTrainers(mappedTrainers);
    } catch (error: any) {
      console.error('Failed to fetch trainers:', error);
      const message = error?.message?.toString() || String(error);
      if (message.includes('Database not initialized')) {
        setDbError(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getTrainerImage = (skill: string) => {
    const images: Record<string, string> = {
      'fitness': 'https://images.unsplash.com/photo-1540205453279-389ebbc43b5b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaXRuZXNzJTIwdHJhaW5lciUyMGNvYWNoaW5nfGVufDF8fHx8MTc2ODg4NTU2M3ww&ixlib=rb-4.1.0&q=80&w=1080',
      'yoga': 'https://images.unsplash.com/photo-1667890786022-83bca6c4f4c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b2dhJTIwaW5zdHJ1Y3RvciUyMG1lZGl0YXRpb258ZW58MXx8fHwxNzY4ODEyMjQ4fDA&ixlib=rb-4.1.0&q=80&w=1080',
      'coding': 'https://images.unsplash.com/photo-1763568258208-a5af30d5a31b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2RpbmclMjBtZW50b3IlMjBwcm9ncmFtbWluZ3xlbnwxfHx8fDE3Njg4ODg2NTh8MA&ixlib=rb-4.1.0&q=80&w=1080',
      'business': 'https://images.unsplash.com/photo-1533560904424-a0c61dc306fc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb25hbCUyMHRyYWluaW5nJTIwZ3ltfGVufDF8fHx8MTc2ODc5NzAyOXww&ixlib=rb-4.1.0&q=80&w=1080'
    };
    return images[skill.toLowerCase()] || images['fitness'];
  };

  const handleBookSession = async (trainer: Trainer) => {
    setBookingTrainer(trainer);
  };

  const confirmBooking = async (date: string, time: string) => {
    if (!bookingTrainer) return;

    try {
      await bookingAPI.create({
        trainer_id: bookingTrainer.id,
        date,
        time,
        skill: bookingTrainer.skill
      });

      alert('Booking request sent successfully! 🎉');
      setBookingTrainer(null);
      setSelectedTrainer(null);
    } catch (error: any) {
      console.error('Booking error:', error);
      alert(error.message || 'Failed to create booking');
    }
  };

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
              <p className="text-sm text-gray-400">Find Your Perfect Trainer</p>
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
        {dbError && (
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="p-4 rounded-md bg-yellow-800/20 border border-yellow-700 text-yellow-100">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <strong className="block">Database not initialized</strong>
                  <p className="text-sm text-yellow-200 mt-1">{dbError}</p>
                  <p className="text-sm text-yellow-200 mt-2">Run the SQL below in your Supabase project's SQL editor to create the required tables.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(initDbSql);
                        alert('SQL copied to clipboard');
                      } catch (e) {
                        alert('Copy failed — open src/supabase/functions/server/init-db.tsx to view SQL.');
                      }
                    }}
                    className="px-3 py-2 bg-yellow-600 rounded text-black font-medium"
                  >
                    Copy SQL
                  </button>
                  <a
                    href="https://app.supabase.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 bg-yellow-700 rounded text-white font-medium"
                  >
                    Open Supabase
                  </a>
                </div>
              </div>
              <details className="mt-3 text-sm text-yellow-100">
                <summary className="cursor-pointer">Show SQL</summary>
                <pre className="mt-2 max-h-64 overflow-auto text-xs whitespace-pre-wrap">{initDbSql}</pre>
              </details>
            </div>
          </div>
        )}
        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-white/10">
          <button
            onClick={() => setActiveTab('search')}
            className={`px-4 py-3 text-sm transition-colors relative ${
              activeTab === 'search'
                ? 'text-purple-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Search Trainers
            {activeTab === 'search' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-3 text-sm transition-colors relative ${
              activeTab === 'bookings'
                ? 'text-purple-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            My Bookings
            {activeTab === 'bookings' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500" />
            )}
          </button>
        </div>

        {/* Search Tab */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or skill..."
                  className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-500"
                />
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <select
                    value={selectedSkill}
                    onChange={(e) => setSelectedSkill(e.target.value)}
                    className="pl-10 pr-8 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white appearance-none cursor-pointer"
                  >
                    <option value="all" className="bg-[#1a0b2e]">All Categories</option>
                    <option value="fitness" className="bg-[#1a0b2e]">Fitness</option>
                    <option value="coding" className="bg-[#1a0b2e]">Coding</option>
                    <option value="yoga" className="bg-[#1a0b2e]">Yoga</option>
                    <option value="business" className="bg-[#1a0b2e]">Business</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="text-center py-12 text-gray-400">
                Loading trainers...
              </div>
            )}

            {/* Trainers Grid */}
            {!isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trainers.map((trainer) => (
                  <TrainerCard
                    key={trainer.id}
                    trainer={trainer}
                    onSelect={setSelectedTrainer}
                  />
                ))}
              </div>
            )}

            {!isLoading && trainers.length === 0 && (
              <div className="p-12 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-center">
                <p className="text-gray-400">No trainers found matching your criteria</p>
              </div>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && <BookingHistory />}
      </div>

      {/* Trainer Detail Modal */}
      {selectedTrainer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="max-w-2xl w-full bg-[#1a0b2e] rounded-2xl border border-white/10 overflow-hidden">
            <div className="relative h-64">
              <img
                src={selectedTrainer.image}
                alt={selectedTrainer.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a0b2e] to-transparent" />
            </div>
            
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl text-white mb-2">{selectedTrainer.name}</h2>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {selectedTrainer.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      {selectedTrainer.rating} ({selectedTrainer.reviews} reviews)
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTrainer(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="px-4 py-2 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    {selectedTrainer.skill}
                  </div>
                  <span className="text-gray-400">{selectedTrainer.experience} years experience</span>
                </div>
                
                <p className="text-gray-300">{selectedTrainer.bio}</p>
                
                <div className="flex items-center gap-2 text-white">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <span className="text-2xl">${selectedTrainer.fee}</span>
                  <span className="text-gray-400">per session</span>
                </div>
              </div>

              <button
                onClick={() => handleBookSession(selectedTrainer)}
                className="w-full py-4 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white transition-all"
              >
                Book a Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingTrainer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#1a0b2e] rounded-2xl border border-white/10 p-8">
            <h3 className="text-2xl text-white mb-6">Book Session with {bookingTrainer.name}</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              confirmBooking(
                formData.get('date') as string,
                formData.get('time') as string
              );
            }} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Date</label>
                <input
                  type="date"
                  name="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm text-gray-300 mb-2">Time</label>
                <select
                  name="time"
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                >
                  <option value="" className="bg-[#1a0b2e]">Select time</option>
                  <option value="9:00 AM" className="bg-[#1a0b2e]">9:00 AM</option>
                  <option value="10:00 AM" className="bg-[#1a0b2e]">10:00 AM</option>
                  <option value="11:00 AM" className="bg-[#1a0b2e]">11:00 AM</option>
                  <option value="2:00 PM" className="bg-[#1a0b2e]">2:00 PM</option>
                  <option value="3:00 PM" className="bg-[#1a0b2e]">3:00 PM</option>
                  <option value="4:00 PM" className="bg-[#1a0b2e]">4:00 PM</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setBookingTrainer(null)}
                  className="flex-1 px-4 py-3 border border-white/20 text-white rounded-lg hover:bg-white/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white transition-all"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}