import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const isTestMode = import.meta.env.MODE === 'test';

export const supabase =
  !isTestMode && supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {
          flowType: 'pkce',
          detectSessionInUrl: true,
          persistSession: true,
        },
      })
    : null;

const stateLoads = new Map();

/** Sign-in reports the session twice in a row; both callers share one read. */
export function loadCloudUserState(userId) {
  if (!stateLoads.has(userId)) {
    stateLoads.set(userId, readCloudUserState(userId).finally(() => stateLoads.delete(userId)));
  }
  return stateLoads.get(userId);
}

async function readCloudUserState(userId) {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('castly_user_state')
      .select('state')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data?.state) return null;
    return data.state;
  } catch {
    return null;
  }
}

export async function saveCloudUserState(userId, state) {
  if (!supabase || !userId || !state) return false;
  try {
    const { error } = await supabase
      .from('castly_user_state')
      .upsert(
        {
          user_id: userId,
          state,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    return !error;
  } catch {
    return false;
  }
}
