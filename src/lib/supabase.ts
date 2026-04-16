import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Attendee = {
  id: string;
  name: string;
  email: string | null;
  course: string | null;
  is_present: boolean;
  created_at: string;
};
