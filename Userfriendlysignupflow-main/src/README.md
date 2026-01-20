# TrainHub - Training Management Platform

A beautiful, full-featured training management application that connects trainers with users across various disciplines including fitness, coding, yoga, and business coaching.

## 🌟 Features

### For Users (Trainees)
- **Search & Filter Trainers**: Find trainers by skill, name, or category
- **View Trainer Profiles**: See detailed information including experience, ratings, and fees
- **Book Sessions**: Easy booking with date and time selection
- **Booking Management**: View upcoming and past sessions
- **Cancel Bookings**: Cancel unwanted bookings

### For Trainers
- **Profile Management**: Create and update trainer profiles
- **Availability Management**: Set available time slots
- **Booking Requests**: Accept or reject booking requests
- **Dashboard**: View stats including pending requests, upcoming sessions, and earnings
- **Session Management**: Track confirmed and completed sessions

### General Features
- **Authentication**: Separate login/registration for trainers and users
- **Beautiful Dark Theme**: Purple gradient design with glassmorphism effects
- **Responsive Design**: Works on all devices
- **Real-time Updates**: Backend integration with Supabase

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Edge Functions)
- **Server**: Hono (Edge Functions)
- **Icons**: Lucide React
- **Deployment**: Figma Make Platform

## 📋 Prerequisites

Before you begin, you need:
1. A Supabase account (free tier works)
2. Access to Supabase Dashboard

## 🚀 Setup Instructions

### Step 1: Create Database Tables

Go to your Supabase Dashboard → SQL Editor → New Query, and run the following SQL:

\`\`\`sql
-- Users table (for trainees)
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trainers table
CREATE TABLE IF NOT EXISTS trainers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  skill TEXT NOT NULL,
  experience INTEGER DEFAULT 0,
  fee DECIMAL(10,2) DEFAULT 0,
  location TEXT,
  bio TEXT,
  rating DECIMAL(3,2) DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Availability table
CREATE TABLE IF NOT EXISTS availability (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  trainer_id UUID REFERENCES trainers(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_booked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  trainer_id UUID REFERENCES trainers(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  skill TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view their own data" ON users
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own data" ON users
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for trainers table
CREATE POLICY "Anyone can view trainers" ON trainers
  FOR SELECT USING (true);

CREATE POLICY "Trainers can update their own profile" ON trainers
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for availability table
CREATE POLICY "Anyone can view availability" ON availability
  FOR SELECT USING (true);

CREATE POLICY "Trainers can manage their own availability" ON availability
  FOR ALL USING (
    trainer_id IN (
      SELECT id FROM trainers WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for bookings table
CREATE POLICY "Users can view their own bookings" ON bookings
  FOR SELECT USING (
    auth.uid() = user_id OR 
    trainer_id IN (SELECT id FROM trainers WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can create bookings" ON bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can cancel their own bookings" ON bookings
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Trainers can update booking status" ON bookings
  FOR UPDATE USING (
    trainer_id IN (SELECT id FROM trainers WHERE user_id = auth.uid())
  );

-- Create indexes for better performance
CREATE INDEX idx_trainers_skill ON trainers(skill);
CREATE INDEX idx_trainers_user_id ON trainers(user_id);
CREATE INDEX idx_users_user_id ON users(user_id);
CREATE INDEX idx_availability_trainer_id ON availability(trainer_id);
CREATE INDEX idx_availability_date ON availability(date);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_trainer_id ON bookings(trainer_id);
CREATE INDEX idx_bookings_status ON bookings(status);
\`\`\`

### Step 2: Test the Application

1. **Create a Trainer Account**:
   - Click "Become a Trainer" on the landing page
   - Fill in registration details including skill, experience, and fee
   - Complete registration

2. **Create a User Account**:
   - Use a different browser or incognito mode
   - Click "Find a Trainer" on the landing page
   - Complete user registration

3. **Test Booking Flow**:
   - As a user: Search for trainers, view profile, book a session
   - As a trainer: View booking requests, accept/reject bookings
   - As a trainer: Add availability slots

## 📱 Application Flow

### User Flow
1. User registers/logs in
2. Searches for trainers by skill or name
3. Views trainer profiles with ratings and fees
4. Books a session with date and time
5. Views booking history
6. Can cancel bookings

### Trainer Flow
1. Trainer registers with profile details
2. Sets up availability slots
3. Receives booking requests
4. Accepts or rejects bookings
5. Views dashboard with stats
6. Manages profile and availability

## 🎨 Design Features

- **Dark Purple Gradient Theme**: Matching the provided design reference
- **Glassmorphism Effects**: Modern frosted glass UI elements
- **Smooth Animations**: Transitions and hover effects
- **Responsive Layout**: Mobile-first design
- **Professional Typography**: Clean and readable text hierarchy

## 🔒 Security

- Row Level Security (RLS) enabled on all tables
- Email confirmation for new users (auto-confirmed for demo)
- Secure authentication via Supabase Auth
- Protected API routes requiring authentication

## 📚 Database Schema

### Users Table
- Stores basic user information
- Linked to Supabase Auth

### Trainers Table
- Extended profile for trainers
- Includes skill, experience, fee, rating

### Availability Table
- Trainer time slots
- Date and time ranges

### Bookings Table
- Session bookings
- Status tracking (pending, accepted, rejected, completed, cancelled)

## 🎯 Future Enhancements

- Payment integration (Stripe)
- Rating and review system
- In-app messaging
- Calendar view for availability
- Email notifications
- Advanced search filters (price range, rating)
- Video call integration
- Trainer verification badges

## ⚠️ Important Notes

- This is a **prototype/demo application** built on Figma Make
- **Not designed for production use** with real PII or payment data
- For production deployment, additional security measures are required
- Email service needs to be configured in Supabase for production

## 🐛 Troubleshooting

### "Database error" when registering
- Ensure all SQL tables are created correctly
- Check Supabase Dashboard → Table Editor to verify tables exist

### "Unauthorized" errors
- Check that RLS policies are properly set up
- Verify you're logged in with the correct account

### Trainers not appearing
- Register at least one trainer account first
- Check browser console for error messages

## 📝 License

This project is for educational and demonstration purposes.

## 🤝 Support

For issues or questions, check the browser console for detailed error messages.

---

**Built with ❤️ using Figma Make, React, and Supabase**
