import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://yaoyxrphdddnddmmfkqj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlhb3l4cnBoZGRkbmRkbW1ma3FqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1ODI5MTYsImV4cCI6MjA3NjE1ODkxNn0.Bp7dqLcsJOUASBCHKR0VyuxGds--P2gIdQMe4h6ml7U';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});