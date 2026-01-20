import { Star, MapPin, DollarSign, Calendar } from 'lucide-react';
import { Trainer } from '../pages/UserDashboard';

interface TrainerCardProps {
  trainer: Trainer;
  onSelect: (trainer: Trainer) => void;
}

export function TrainerCard({ trainer, onSelect }: TrainerCardProps) {
  return (
    <div className="group rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all overflow-hidden cursor-pointer">
      <div className="relative h-48 overflow-hidden">
        <img
          src={trainer.image}
          alt={trainer.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-sm flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          {trainer.rating}
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg text-white mb-2">{trainer.name}</h3>
        
        <div className="flex items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs border border-purple-500/30">
            {trainer.skill}
          </span>
          <span className="text-xs text-gray-400">{trainer.experience} years</span>
        </div>

        <p className="text-sm text-gray-400 mb-4 line-clamp-2">{trainer.bio}</p>

        <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {trainer.location.split(',')[0]}
          </span>
          <span className="flex items-center gap-1 text-green-400">
            <DollarSign className="w-4 h-4" />
            ${trainer.fee}/session
          </span>
        </div>

        <button
          onClick={() => onSelect(trainer)}
          className="w-full py-2.5 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-sm transition-all"
        >
          View Profile & Book
        </button>
      </div>
    </div>
  );
}
