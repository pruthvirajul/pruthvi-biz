# Quick Setup Guide for TrainHub

## ⚡ Quick Start (5 minutes)

### 1. Open Supabase SQL Editor
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click on **SQL Editor** in the left sidebar
4. Click **New Query**

### 2. Copy and Paste the Database Setup

Copy the entire SQL code from `/supabase/functions/server/init-db.tsx` or use this:

```sql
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

-- Create indexes
CREATE INDEX idx_trainers_skill ON trainers(skill);
CREATE INDEX idx_trainers_user_id ON trainers(user_id);
CREATE INDEX idx_users_user_id ON users(user_id);
CREATE INDEX idx_availability_trainer_id ON availability(trainer_id);
CREATE INDEX idx_availability_date ON availability(date);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_trainer_id ON bookings(trainer_id);
CREATE INDEX idx_bookings_status ON bookings(status);
```

### 3. Run the Query
Click the **Run** button (or press Cmd/Ctrl + Enter)

You should see: `Success. No rows returned`

### 4. Verify Tables Created
1. Go to **Table Editor** in left sidebar
2. You should see 4 new tables:
   - `users`
   - `trainers`
   - `availability`
   - `bookings`

### 5. Test the Application! 🎉

That's it! Your database is ready. Now you can:

1. **Register as a Trainer**:
   - Click "Become a Trainer"
   - Choose a skill (Fitness, Coding, Yoga, Business)
   - Set experience and fee
   - Complete registration

2. **Register as a User**:
   - Open in another browser/incognito
   - Click "Find a Trainer"
   - Complete registration

3. **Create a Booking**:
   - As user: Search and book a session
   - As trainer: Accept/reject the booking

## 🔍 Verify Everything Works

### Check Tables Have Data
After registering users and trainers:

1. Go to **Table Editor**
2. Click on `trainers` table → Should see your trainer profile
3. Click on `users` table → Should see user accounts
4. Click on `bookings` table → Should see bookings after creating them

### Common Issues

**Error: "Failed to fetch trainers"**
- Make sure you've run the SQL setup
- Check RLS policies are created
- Verify you're logged in

**Error: "Unauthorized"**
- Re-login to refresh your session
- Check the browser console for details

**Trainers not showing up**
- Create at least one trainer account first
- Refresh the page

## 📊 Database Schema Overview

```
┌─────────────┐
│   auth.users│ (Supabase Auth)
└──────┬──────┘
       │
       ├─────────────┐
       │             │
┌──────▼──────┐ ┌───▼─────────┐
│    users    │ │   trainers  │
│             │ │   (profile) │
└──────┬──────┘ └───┬─────────┘
       │            │
       │            ├──────────────┐
       │            │              │
       │      ┌─────▼──────┐ ┌────▼────────┐
       │      │availability│ │   bookings  │
       │      └────────────┘ └─────┬───────┘
       │                           │
       └───────────────────────────┘
```

## 🎯 What's Working Now

✅ User registration and authentication  
✅ Trainer registration with profile  
✅ Trainer search and filtering  
✅ Booking creation  
✅ Booking acceptance/rejection  
✅ Availability management  
✅ Booking history  
✅ Real-time dashboard stats  

## 🚀 Next Steps

After setup, you can:
- Customize trainer categories
- Adjust booking time slots
- Modify the UI theme
- Add more features

## 💡 Pro Tips

1. **Use Chrome DevTools**: Open console (F12) to see API responses
2. **Test Both Roles**: Use different browsers for trainer/user accounts
3. **Check Network Tab**: See all API calls in real-time
4. **RLS Policies**: These ensure data security - trainers only see their bookings!

---

Need help? Check the error messages in browser console for debugging info.
