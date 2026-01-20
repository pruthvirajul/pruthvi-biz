import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  // eslint-disable-next-line no-console
  console.warn('Supabase URL or SERVICE_KEY not set in .env — proxy routes will return 500.');
}

const supabase = SUPABASE_URL && SUPABASE_SERVICE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
  : null;

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', now: new Date().toISOString() });
});

// Proxy: list trainers
app.get('/api/trainers', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured on server.' });

  try {
    const { data, error } = await supabase
      .from('trainers')
      .select('*');

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.json({ trainers: data });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || String(err) });
  }
});

// Proxy: register user (creates auth user + optional trainer row)
app.post('/api/auth/register', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured on server.' });

  const { email, password, name, role, skill, experience, fee, location, bio } = req.body;

  if (!email || !password) return res.status(400).json({ error: 'email and password required' });

  try {
    // Create auth user using Admin API
    const { data: userData, error: signUpError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name }
    });

    if (signUpError) return res.status(400).json({ error: signUpError.message });

    // If role is trainer, insert into trainers table
    if (role === 'trainer') {
      const { error: insertErr } = await supabase.from('trainers').insert([{ 
        user_id: userData.id,
        name,
        email,
        skill: skill || 'general',
        experience: Number(experience) || 0,
        fee: Number(fee) || 0,
        location: location || null,
        bio: bio || null
      }]);

      if (insertErr) return res.status(500).json({ error: insertErr.message });
    }

    return res.json({ user: userData });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || String(err) });
  }
});

// Proxy: get bookings for authenticated user (expects user_id query param for simplicity)
app.get('/api/bookings/user', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase not configured on server.' });
  const user_id = String(req.query.user_id || '');

  if (!user_id) return res.status(400).json({ error: 'user_id query parameter required' });

  try {
    const { data, error } = await supabase.from('bookings').select('*').eq('user_id', user_id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ bookings: data });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || String(err) });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend server listening on http://localhost:${PORT}`);
});
