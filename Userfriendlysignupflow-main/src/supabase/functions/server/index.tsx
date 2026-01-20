import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// ============================================
// AUTHENTICATION ROUTES
// ============================================

// Register User
app.post('/make-server-17981793/auth/register', async (c) => {
  try {
    const { email, password, name, role, skill, experience, fee, location, bio } = await c.req.json();

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role }
    });

    if (authError) {
      console.log('Auth registration error:', authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store additional user data
    if (role === 'trainer') {
      const { error: trainerError } = await supabase
        .from('trainers')
        .insert({
          user_id: authData.user.id,
          name,
          email,
          skill: skill || '',
          experience: parseInt(experience) || 0,
          fee: parseFloat(fee) || 0,
          location: location || '',
          bio: bio || '',
          rating: 0,
          reviews: 0
        });

      if (trainerError) {
        console.log('Trainer profile creation error:', trainerError);
        return c.json({ error: trainerError.message }, 400);
      }
    } else {
      const { error: userError } = await supabase
        .from('users')
        .insert({
          user_id: authData.user.id,
          name,
          email
        });

      if (userError) {
        console.log('User profile creation error:', userError);
        return c.json({ error: userError.message }, 400);
      }
    }

    return c.json({ 
      success: true,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        name,
        role
      }
    });
  } catch (error) {
    console.log('Registration error:', error);
    return c.json({ error: 'Registration failed: ' + error.message }, 500);
  }
});

// Login User
app.post('/make-server-17981793/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json();

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.log('Login error:', error);
      return c.json({ error: error.message }, 401);
    }

    const role = data.user.user_metadata?.role || 'user';

    return c.json({
      success: true,
      access_token: data.session.access_token,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name,
        role
      }
    });
  } catch (error) {
    console.log('Login error:', error);
    return c.json({ error: 'Login failed: ' + error.message }, 500);
  }
});

// ============================================
// TRAINER ROUTES
// ============================================

// Get all trainers
app.get('/make-server-17981793/trainers', async (c) => {
  try {
    const skill = c.req.query('skill');
    const search = c.req.query('search');

    let query = supabase.from('trainers').select('*');

    if (skill && skill !== 'all') {
      query = query.ilike('skill', skill);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,skill.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) {
      console.log('Error fetching trainers:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ trainers: data });
  } catch (error) {
    console.log('Error fetching trainers:', error);
    return c.json({ error: 'Failed to fetch trainers: ' + error.message }, 500);
  }
});

// Get trainer by ID
app.get('/make-server-17981793/trainers/:id', async (c) => {
  try {
    const trainerId = c.req.param('id');

    const { data, error } = await supabase
      .from('trainers')
      .select('*')
      .eq('id', trainerId)
      .single();

    if (error) {
      console.log('Error fetching trainer:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ trainer: data });
  } catch (error) {
    console.log('Error fetching trainer:', error);
    return c.json({ error: 'Failed to fetch trainer: ' + error.message }, 500);
  }
});

// Update trainer profile
app.put('/make-server-17981793/trainers/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const trainerId = c.req.param('id');
    const updates = await c.req.json();

    const { data, error } = await supabase
      .from('trainers')
      .update(updates)
      .eq('id', trainerId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      console.log('Error updating trainer:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ trainer: data });
  } catch (error) {
    console.log('Error updating trainer:', error);
    return c.json({ error: 'Failed to update trainer: ' + error.message }, 500);
  }
});

// ============================================
// AVAILABILITY ROUTES
// ============================================

// Add availability
app.post('/make-server-17981793/availability', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { trainer_id, date, start_time, end_time } = await c.req.json();

    const { data, error } = await supabase
      .from('availability')
      .insert({
        trainer_id,
        date,
        start_time,
        end_time,
        is_booked: false
      })
      .select()
      .single();

    if (error) {
      console.log('Error adding availability:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ availability: data });
  } catch (error) {
    console.log('Error adding availability:', error);
    return c.json({ error: 'Failed to add availability: ' + error.message }, 500);
  }
});

// Get availability for trainer
app.get('/make-server-17981793/availability/:trainerId', async (c) => {
  try {
    const trainerId = c.req.param('trainerId');

    const { data, error } = await supabase
      .from('availability')
      .select('*')
      .eq('trainer_id', trainerId)
      .order('date', { ascending: true });

    if (error) {
      console.log('Error fetching availability:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ availability: data });
  } catch (error) {
    console.log('Error fetching availability:', error);
    return c.json({ error: 'Failed to fetch availability: ' + error.message }, 500);
  }
});

// Delete availability
app.delete('/make-server-17981793/availability/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const availabilityId = c.req.param('id');

    const { error } = await supabase
      .from('availability')
      .delete()
      .eq('id', availabilityId);

    if (error) {
      console.log('Error deleting availability:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true });
  } catch (error) {
    console.log('Error deleting availability:', error);
    return c.json({ error: 'Failed to delete availability: ' + error.message }, 500);
  }
});

// ============================================
// BOOKING ROUTES
// ============================================

// Create booking
app.post('/make-server-17981793/bookings', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { trainer_id, date, time, skill } = await c.req.json();

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        user_id: user.id,
        trainer_id,
        date,
        time,
        skill,
        status: 'pending'
      })
      .select()
      .single();

    if (error) {
      console.log('Error creating booking:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ booking: data });
  } catch (error) {
    console.log('Error creating booking:', error);
    return c.json({ error: 'Failed to create booking: ' + error.message }, 500);
  }
});

// Get bookings for user
app.get('/make-server-17981793/bookings/user', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data, error } = await supabase
      .from('bookings')
      .select('*, trainers(*)')
      .eq('user_id', user.id)
      .order('date', { ascending: false });

    if (error) {
      console.log('Error fetching user bookings:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ bookings: data });
  } catch (error) {
    console.log('Error fetching user bookings:', error);
    return c.json({ error: 'Failed to fetch bookings: ' + error.message }, 500);
  }
});

// Get bookings for trainer
app.get('/make-server-17981793/bookings/trainer/:trainerId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const trainerId = c.req.param('trainerId');

    const { data, error } = await supabase
      .from('bookings')
      .select('*, users(*)')
      .eq('trainer_id', trainerId)
      .order('date', { ascending: true });

    if (error) {
      console.log('Error fetching trainer bookings:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ bookings: data });
  } catch (error) {
    console.log('Error fetching trainer bookings:', error);
    return c.json({ error: 'Failed to fetch bookings: ' + error.message }, 500);
  }
});

// Update booking status (accept/reject)
app.put('/make-server-17981793/bookings/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const bookingId = c.req.param('id');
    const { status } = await c.req.json();

    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', bookingId)
      .select()
      .single();

    if (error) {
      console.log('Error updating booking:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ booking: data });
  } catch (error) {
    console.log('Error updating booking:', error);
    return c.json({ error: 'Failed to update booking: ' + error.message }, 500);
  }
});

// Cancel booking
app.delete('/make-server-17981793/bookings/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const bookingId = c.req.param('id');

    const { data, error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', bookingId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      console.log('Error cancelling booking:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ booking: data });
  } catch (error) {
    console.log('Error cancelling booking:', error);
    return c.json({ error: 'Failed to cancel booking: ' + error.message }, 500);
  }
});

// ============================================
// STATS ROUTES
// ============================================

// Get trainer stats
app.get('/make-server-17981793/stats/trainer/:trainerId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const trainerId = c.req.param('trainerId');

    // Get booking counts
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('status')
      .eq('trainer_id', trainerId);

    if (bookingsError) {
      console.log('Error fetching booking stats:', bookingsError);
      return c.json({ error: bookingsError.message }, 400);
    }

    const pending = bookings.filter(b => b.status === 'pending').length;
    const accepted = bookings.filter(b => b.status === 'accepted').length;
    const completed = bookings.filter(b => b.status === 'completed').length;

    // Get trainer info for rating
    const { data: trainer, error: trainerError } = await supabase
      .from('trainers')
      .select('rating, fee')
      .eq('id', trainerId)
      .single();

    if (trainerError) {
      console.log('Error fetching trainer info:', trainerError);
      return c.json({ error: trainerError.message }, 400);
    }

    return c.json({
      stats: {
        pending,
        upcoming: accepted,
        completed,
        rating: trainer.rating || 4.8,
        totalEarnings: completed * (trainer.fee || 0)
      }
    });
  } catch (error) {
    console.log('Error fetching trainer stats:', error);
    return c.json({ error: 'Failed to fetch stats: ' + error.message }, 500);
  }
});

console.log('Server starting...');

Deno.serve(app.fetch);
