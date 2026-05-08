import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Delivery = {
  id: string;
  tracking_number: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'delayed' | 'cancelled';
  customer_name: string;
  customer_email: string | null;
  origin: string;
  destination: string;
  driver_name: string | null;
  vehicle_id: string | null;
  weight_kg: number | null;
  estimated_delivery: string | null;
  actual_delivery: string | null;
  created_at: string;
  updated_at: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  total_deliveries: number;
  satisfaction_score: number;
  nps_score: number | null;
  last_delivery_at: string | null;
  created_at: string;
};

export type Employee = {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  hire_date: string | null;
  performance_score: number;
  deliveries_completed: number;
  on_time_rate: number;
  status: 'active' | 'on_leave' | 'inactive';
  created_at: string;
};

export type PerformanceMetric = {
  id: string;
  metric_date: string;
  total_deliveries: number;
  on_time_deliveries: number;
  delayed_deliveries: number;
  cancelled_deliveries: number;
  revenue: number;
  avg_satisfaction: number;
  fuel_efficiency: number;
  created_at: string;
};

export type Notification = {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'urgent';
  target_role: string;
  is_read: boolean;
  created_at: string;
};

export type CompanyUpload = {
  id: string;
  file_name: string;
  file_type: string;
  file_size_kb: number | null;
  category: string;
  uploaded_by: string | null;
  description: string | null;
  url: string | null;
  created_at: string;
};
