import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

// Fallback to placeholder to prevent client crash if credentials are not loaded
const resolvedUrl = supabaseUrl && supabaseUrl.trim().length > 0
    ? supabaseUrl
    : 'https://placeholder.supabase.co';

const resolvedKey = supabasePublishableKey && supabasePublishableKey.trim().length > 0
    ? supabasePublishableKey
    : 'placeholder-key';

export const isSupabaseConfigured = Boolean(
    supabaseUrl &&
    supabasePublishableKey &&
    !supabaseUrl.includes('placeholder')
);

export const supabase = createClient(resolvedUrl, resolvedKey);
