import { createClient } from '@supabase/supabase-js';

// NJIE & SISSOHO - Supabase - CEO in US + Employee in Gambia = SAME database
const supabaseUrl = 'https://ffhvrtleoynptdhgfjqg.supabase.co'; // <-- Paste full URL: https://ffhvrtle....supabase.co
const supabaseAnonKey = 'sb_publishable_jBhAUyg2XunRNZEBjNAAng_faaFENjh'; // ✅ Your key, already filled

export const supabase = createClient(supabaseUrl, supabaseAnonKey);