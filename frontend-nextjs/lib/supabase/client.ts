import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Browser client with session persistence
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Type-safe database client
export type Database = {
  public: {
    Tables: {
      pantry_items: {
        Row: {
          id: string;
          household_id: string;
          ingredient_id: string | null;
          custom_name: string | null;
          quantity: number;
          unit: string;
          location: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
          expiry_date: string | null;
          barcode: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          ingredient_id?: string | null;
          custom_name?: string | null;
          quantity: number;
          unit: string;
          location?: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
          expiry_date?: string | null;
          barcode?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          household_id?: string;
          ingredient_id?: string | null;
          custom_name?: string | null;
          quantity?: number;
          unit?: string;
          location?: 'FRIDGE' | 'FREEZER' | 'PANTRY' | 'COUNTER';
          expiry_date?: string | null;
          barcode?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      households: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          created_at: string;
          updated_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
        };
      };
      shopping_lists: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          household_id?: string;
          name?: string;
          status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
          created_at?: string;
          updated_at?: string;
        };
      };
      shopping_list_items: {
        Row: {
          id: string;
          list_id: string;
          ingredient_id: string | null;
          free_text: string | null;
          required_quantity: number;
          unit: string;
          is_purchased: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          list_id: string;
          ingredient_id?: string | null;
          free_text?: string | null;
          required_quantity: number;
          unit: string;
          is_purchased?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          list_id?: string;
          ingredient_id?: string | null;
          free_text?: string | null;
          required_quantity?: number;
          unit?: string;
          is_purchased?: boolean;
          created_at?: string;
        };
      };
      waitlist_signups: {
        Row: {
          id: string;
          email: string;
          created_at: string;
          source: string | null;
          metadata: any | null;
        };
        Insert: {
          id?: string;
          email: string;
          created_at?: string;
          source?: string | null;
          metadata?: any | null;
        };
        Update: {
          id?: string;
          email?: string;
          created_at?: string;
          source?: string | null;
          metadata?: any | null;
        };
      };
    };
  };
};

