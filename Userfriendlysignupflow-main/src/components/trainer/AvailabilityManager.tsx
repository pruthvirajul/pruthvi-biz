import { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2 } from 'lucide-react';
import { availabilityAPI, trainerAPI } from '../../utils/api';

interface TimeSlot {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
}

export function AvailabilityManager() {
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [trainerId, setTrainerId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [newSlot, setNewSlot] = useState({
    date: '',
    start_time: '',
    end_time: ''
  });

  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      // Get trainer profile to find trainer ID
      const trainers = await trainerAPI.getAll({});
      const myProfile = trainers[0]; // Assuming first trainer is current user
      
      if (myProfile) {
        setTrainerId(myProfile.id);
        const availability = await availabilityAPI.getByTrainer(myProfile.id);
        setTimeSlots(availability);
      }
    } catch (error) {
      console.error('Failed to fetch availability:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSlot = async () => {
    if (newSlot.date && newSlot.start_time && newSlot.end_time && trainerId) {
      try {
        await availabilityAPI.add({
          trainer_id: trainerId,
          date: newSlot.date,
          start_time: newSlot.start_time,
          end_time: newSlot.end_time
        });
        
        setNewSlot({ date: '', start_time: '', end_time: '' });
        fetchAvailability(); // Refresh list
      } catch (error: any) {
        console.error('Add availability error:', error);
        alert(error.message || 'Failed to add availability');
      }
    }
  };

  const handleRemoveSlot = async (id: string) => {
    try {
      await availabilityAPI.delete(id);
      fetchAvailability(); // Refresh list
    } catch (error: any) {
      console.error('Delete availability error:', error);
      alert(error.message || 'Failed to delete availability');
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12 text-gray-400">
        Loading availability...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl text-white mb-4">Manage Your Availability</h3>
        <p className="text-gray-400 mb-6">
          Set your available time slots for training sessions
        </p>

        {/* Add New Slot Form */}
        <div className="p-6 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 mb-6">
          <h4 className="text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add New Time Slot
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-2">Date</label>
              <input
                type="date"
                value={newSlot.date}
                onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-2">Start Time</label>
              <input
                type="time"
                value={newSlot.start_time}
                onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-2">End Time</label>
              <input
                type="time"
                value={newSlot.end_time}
                onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
              />
            </div>
          </div>
          <button
            onClick={handleAddSlot}
            className="mt-4 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white transition-all"
          >
            Add Time Slot
          </button>
        </div>

        {/* Current Time Slots */}
        <div>
          <h4 className="text-white mb-4">Current Availability</h4>
          <div className="space-y-3">
            {timeSlots.length === 0 ? (
              <div className="p-8 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-center text-gray-400">
                No time slots added yet. Add your first availability slot above.
              </div>
            ) : (
              timeSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="p-4 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-white">
                        {new Date(slot.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      <p className="text-sm text-gray-400">
                        {slot.start_time} - {slot.end_time}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveSlot(slot.id)}
                    className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}