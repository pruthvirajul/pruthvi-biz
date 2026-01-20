import { UserRole } from '../../App';
import { Dumbbell, Code, Heart, Users, Calendar, Star, ArrowRight } from 'lucide-react';
import backgroundImage from 'figma:asset/c9988c1318b786a4791b6733e4d83e063008c6a8.png';

interface LandingPageProps {
  onGetStarted: (role: UserRole) => void;
  onLogin: () => void;
}

const categories = [
  { icon: Dumbbell, name: 'Fitness', color: 'from-purple-500 to-pink-500' },
  { icon: Code, name: 'Coding', color: 'from-blue-500 to-cyan-500' },
  { icon: Heart, name: 'Yoga', color: 'from-green-500 to-emerald-500' },
  { icon: Users, name: 'Business', color: 'from-orange-500 to-red-500' },
];

const features = [
  {
    icon: Calendar,
    title: 'Easy Booking',
    description: 'Book sessions with top trainers in just a few clicks'
  },
  {
    icon: Users,
    title: 'Expert Trainers',
    description: 'Connect with verified professionals in your field'
  },
  {
    icon: Star,
    title: 'Flexible Schedule',
    description: 'Choose time slots that work best for you'
  }
];

export function LandingPage({ onGetStarted, onLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Dumbbell className="w-6 h-6" />
            </div>
            <span className="text-xl">TrainHub</span>
          </div>
          <button
            onClick={onLogin}
            className="px-6 py-2 rounded-lg border border-white/20 hover:bg-white/10 transition-all"
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-block px-4 py-2 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-sm">
                🚀 Your Journey to Excellence Starts Here
              </div>
              
              <h1 className="text-6xl lg:text-7xl leading-tight">
                Intelligent Training for
                <span className="block bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Modern Learners
                </span>
              </h1>
              
              <p className="text-xl text-gray-300 max-w-lg">
                Connect with expert trainers across fitness, coding, yoga, and more. 
                Book sessions that fit your schedule and accelerate your growth.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => onGetStarted('user')}
                  className="group px-8 py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all flex items-center justify-center gap-2"
                >
                  Find a Trainer
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => onGetStarted('trainer')}
                  className="px-8 py-4 rounded-xl border border-white/20 hover:bg-white/10 transition-all"
                >
                  Become a Trainer
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-pink-500/30 blur-3xl rounded-full" />
              <div className="relative rounded-2xl overflow-hidden border border-white/10 backdrop-blur-xl bg-white/5 p-8">
                <img
                  src={backgroundImage}
                  alt="Platform Preview"
                  className="w-full rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4">Explore Categories</h2>
            <p className="text-gray-400">Find trainers in your area of interest</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <div
                  key={category.name}
                  className="group p-8 rounded-2xl backdrop-blur-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                >
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg">{category.name}</h3>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4">Why Choose TrainHub?</h2>
            <p className="text-gray-400">Everything you need for successful learning</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-8 rounded-2xl backdrop-blur-xl bg-white/5 border border-white/10"
                >
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-6">
                    <Icon className="w-7 h-7 text-purple-400" />
                  </div>
                  <h3 className="text-xl mb-3">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-90" />
            <div className="relative p-12 text-center">
              <h2 className="text-4xl mb-4">Ready to Get Started?</h2>
              <p className="text-xl text-white/90 mb-8">
                Join thousands of learners and trainers already on the platform
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => onGetStarted('user')}
                  className="px-8 py-4 rounded-xl bg-white text-purple-600 hover:bg-gray-100 transition-all"
                >
                  Get Started as User
                </button>
                <button
                  onClick={() => onGetStarted('trainer')}
                  className="px-8 py-4 rounded-xl border border-white hover:bg-white/10 transition-all"
                >
                  Get Started as Trainer
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center text-gray-400">
          <p>© 2026 TrainHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
