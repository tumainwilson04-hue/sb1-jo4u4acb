/*
  # TWE Transport Logistics - Initial Schema

  1. New Tables
    - `deliveries` - delivery tracking with status, driver, origin, destination, timestamps
    - `customers` - customer records with satisfaction scores
    - `employees` - staff records with roles, performance metrics
    - `performance_metrics` - daily KPI metrics for charts
    - `notifications` - employee notification system
    - `company_uploads` - document/file upload metadata

  2. Security
    - RLS enabled on all tables
    - Public read-only access for demo (anon key readable)
    - Authenticated users can insert/update
*/

-- DELIVERIES
CREATE TABLE IF NOT EXISTS deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_transit','delivered','delayed','cancelled')),
  customer_name text NOT NULL,
  customer_email text,
  origin text NOT NULL,
  destination text NOT NULL,
  driver_name text,
  vehicle_id text,
  weight_kg numeric(10,2),
  estimated_delivery timestamptz,
  actual_delivery timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Deliveries readable by all" ON deliveries FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated can insert deliveries" ON deliveries FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update deliveries" ON deliveries FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- CUSTOMERS
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  company text,
  total_deliveries integer DEFAULT 0,
  satisfaction_score numeric(3,1) DEFAULT 5.0 CHECK (satisfaction_score BETWEEN 1 AND 10),
  nps_score integer CHECK (nps_score BETWEEN 0 AND 10),
  last_delivery_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers readable by all" ON customers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated can insert customers" ON customers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update customers" ON customers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- EMPLOYEES
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL,
  department text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  avatar_url text,
  hire_date date,
  performance_score numeric(3,1) DEFAULT 8.0 CHECK (performance_score BETWEEN 0 AND 10),
  deliveries_completed integer DEFAULT 0,
  on_time_rate numeric(5,2) DEFAULT 95.0,
  status text DEFAULT 'active' CHECK (status IN ('active','on_leave','inactive')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employees readable by all" ON employees FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated can insert employees" ON employees FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update employees" ON employees FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- PERFORMANCE METRICS
CREATE TABLE IF NOT EXISTS performance_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_date date NOT NULL,
  total_deliveries integer DEFAULT 0,
  on_time_deliveries integer DEFAULT 0,
  delayed_deliveries integer DEFAULT 0,
  cancelled_deliveries integer DEFAULT 0,
  revenue numeric(12,2) DEFAULT 0,
  avg_satisfaction numeric(3,1) DEFAULT 0,
  fuel_efficiency numeric(5,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(metric_date)
);

ALTER TABLE performance_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Metrics readable by all" ON performance_metrics FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated can insert metrics" ON performance_metrics FOR INSERT TO authenticated WITH CHECK (true);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info' CHECK (type IN ('info','warning','success','urgent')),
  target_role text DEFAULT 'all',
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Notifications readable by all" ON notifications FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated can insert notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update notifications" ON notifications FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- COMPANY UPLOADS
CREATE TABLE IF NOT EXISTS company_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  file_type text NOT NULL,
  file_size_kb integer,
  category text DEFAULT 'general' CHECK (category IN ('general','contracts','manifests','reports','compliance','media')),
  uploaded_by text,
  description text,
  url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE company_uploads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Uploads readable by all" ON company_uploads FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated can insert uploads" ON company_uploads FOR INSERT TO authenticated WITH CHECK (true);

-- Seed Performance Metrics (last 30 days)
INSERT INTO performance_metrics (metric_date, total_deliveries, on_time_deliveries, delayed_deliveries, cancelled_deliveries, revenue, avg_satisfaction, fuel_efficiency)
VALUES
  (CURRENT_DATE - 29, 142, 130, 9, 3, 58400, 8.2, 7.8),
  (CURRENT_DATE - 28, 155, 143, 8, 4, 63200, 8.4, 7.9),
  (CURRENT_DATE - 27, 138, 127, 7, 4, 56800, 8.1, 7.7),
  (CURRENT_DATE - 26, 162, 150, 9, 3, 66500, 8.5, 8.0),
  (CURRENT_DATE - 25, 170, 160, 7, 3, 69800, 8.7, 8.1),
  (CURRENT_DATE - 24, 158, 147, 8, 3, 64900, 8.3, 7.9),
  (CURRENT_DATE - 23, 145, 135, 7, 3, 59600, 8.2, 7.8),
  (CURRENT_DATE - 22, 163, 152, 8, 3, 66900, 8.6, 8.0),
  (CURRENT_DATE - 21, 148, 137, 8, 3, 60800, 8.3, 7.9),
  (CURRENT_DATE - 20, 175, 165, 7, 3, 71800, 8.8, 8.2),
  (CURRENT_DATE - 19, 167, 156, 8, 3, 68600, 8.5, 8.0),
  (CURRENT_DATE - 18, 159, 148, 8, 3, 65300, 8.4, 7.9),
  (CURRENT_DATE - 17, 172, 162, 7, 3, 70600, 8.7, 8.1),
  (CURRENT_DATE - 16, 153, 142, 8, 3, 62800, 8.3, 7.9),
  (CURRENT_DATE - 15, 168, 158, 7, 3, 69000, 8.6, 8.0),
  (CURRENT_DATE - 14, 161, 150, 8, 3, 66100, 8.4, 8.0),
  (CURRENT_DATE - 13, 177, 167, 7, 3, 72700, 8.8, 8.2),
  (CURRENT_DATE - 12, 155, 144, 8, 3, 63600, 8.3, 7.9),
  (CURRENT_DATE - 11, 170, 160, 7, 3, 69800, 8.7, 8.1),
  (CURRENT_DATE - 10, 165, 154, 8, 3, 67700, 8.5, 8.0),
  (CURRENT_DATE - 9, 180, 170, 7, 3, 73900, 8.9, 8.3),
  (CURRENT_DATE - 8, 158, 147, 8, 3, 64900, 8.4, 7.9),
  (CURRENT_DATE - 7, 173, 163, 7, 3, 71000, 8.7, 8.1),
  (CURRENT_DATE - 6, 166, 156, 7, 3, 68100, 8.6, 8.0),
  (CURRENT_DATE - 5, 182, 172, 7, 3, 74700, 8.9, 8.3),
  (CURRENT_DATE - 4, 160, 149, 8, 3, 65700, 8.4, 8.0),
  (CURRENT_DATE - 3, 175, 165, 7, 3, 71800, 8.7, 8.1),
  (CURRENT_DATE - 2, 169, 159, 7, 3, 69400, 8.6, 8.1),
  (CURRENT_DATE - 1, 188, 178, 7, 3, 77100, 9.0, 8.4),
  (CURRENT_DATE, 142, 134, 5, 3, 58300, 8.8, 8.2)
ON CONFLICT (metric_date) DO NOTHING;

-- Seed Employees
INSERT INTO employees (name, role, department, email, phone, hire_date, performance_score, deliveries_completed, on_time_rate, status)
VALUES
  ('Marcus Reynolds','Senior Driver','Delivery','m.reynolds@twe.com','+1-555-0101','2019-03-15',9.2,2840,97.3,'active'),
  ('Lena Hartmann','Logistics Officer','Operations','l.hartmann@twe.com','+1-555-0102','2020-06-01',8.8,0,0,'active'),
  ('Theo Jackson','Driver','Delivery','t.jackson@twe.com','+1-555-0103','2021-01-10',8.5,1620,95.1,'active'),
  ('Priya Mehta','Fleet Manager','Operations','p.mehta@twe.com','+1-555-0104','2018-09-20',9.4,0,0,'active'),
  ('Carlos Vega','Driver','Delivery','c.vega@twe.com','+1-555-0105','2022-04-05',8.1,980,93.7,'active'),
  ('Sofia Andersen','Customer Relations','Support','s.andersen@twe.com','+1-555-0106','2020-11-15',9.0,0,0,'active'),
  ('Darnell Brooks','Warehouse Lead','Warehouse','d.brooks@twe.com','+1-555-0107','2017-07-22',9.1,0,0,'active'),
  ('Yuki Tanaka','IT Systems','Technology','y.tanaka@twe.com','+1-555-0108','2021-08-30',8.9,0,0,'active'),
  ('Elena Petrova','Driver','Delivery','e.petrova@twe.com','+1-555-0109','2022-09-12',8.3,870,94.2,'active'),
  ('Omar Hassan','Dispatch Coordinator','Operations','o.hassan@twe.com','+1-555-0110','2019-12-01',8.7,0,0,'active')
ON CONFLICT (email) DO NOTHING;

-- Seed Customers
INSERT INTO customers (name, email, phone, company, total_deliveries, satisfaction_score, nps_score, last_delivery_at)
VALUES
  ('Apex Retail Group','contact@apexretail.com','+1-555-1001','Apex Retail',234,8.9,9,NOW() - INTERVAL '2 days'),
  ('BlueStar Manufacturing','ops@bluestar.com','+1-555-1002','BlueStar',187,9.2,10,NOW() - INTERVAL '1 day'),
  ('Coastal Exports LLC','info@coastalexports.com','+1-555-1003','Coastal Exports',142,7.8,7,NOW() - INTERVAL '5 days'),
  ('DeltaMed Supplies','orders@deltamed.com','+1-555-1004','DeltaMed',98,9.5,10,NOW() - INTERVAL '3 days'),
  ('EverFresh Foods','logistics@everfresh.com','+1-555-1005','EverFresh Foods',312,8.4,8,NOW() - INTERVAL '1 day'),
  ('GreenPath Logistics','gpl@greenpath.com','+1-555-1006','GreenPath',56,6.9,6,NOW() - INTERVAL '10 days'),
  ('Horizon Tech','ht@horizontech.com','+1-555-1007','Horizon Tech',210,9.1,9,NOW() - INTERVAL '2 days'),
  ('IronClad Construction','icc@ironclad.com','+1-555-1008','IronClad',167,8.6,8,NOW() - INTERVAL '4 days')
ON CONFLICT (email) DO NOTHING;

-- Seed Deliveries
INSERT INTO deliveries (tracking_number, status, customer_name, customer_email, origin, destination, driver_name, vehicle_id, weight_kg, estimated_delivery, actual_delivery)
VALUES
  ('TWE-2024-00891','delivered','Apex Retail Group','contact@apexretail.com','Chicago, IL','Detroit, MI','Marcus Reynolds','TRK-041',1240.0,NOW() - INTERVAL '2 days',NOW() - INTERVAL '2 days' + INTERVAL '2 hours'),
  ('TWE-2024-00892','in_transit','BlueStar Manufacturing','ops@bluestar.com','Houston, TX','Dallas, TX','Theo Jackson','TRK-017',680.5,NOW() + INTERVAL '4 hours',NULL),
  ('TWE-2024-00893','delivered','DeltaMed Supplies','orders@deltamed.com','New York, NY','Boston, MA','Elena Petrova','TRK-023',320.0,NOW() - INTERVAL '1 day',NOW() - INTERVAL '1 day' + INTERVAL '1 hour'),
  ('TWE-2024-00894','delayed','Coastal Exports LLC','info@coastalexports.com','Los Angeles, CA','San Francisco, CA','Carlos Vega','TRK-009',2100.0,NOW() - INTERVAL '3 hours',NULL),
  ('TWE-2024-00895','in_transit','EverFresh Foods','logistics@everfresh.com','Miami, FL','Tampa, FL','Marcus Reynolds','TRK-041',540.0,NOW() + INTERVAL '6 hours',NULL),
  ('TWE-2024-00896','pending','Horizon Tech','ht@horizontech.com','Seattle, WA','Portland, OR',NULL,NULL,890.0,NOW() + INTERVAL '1 day',NULL),
  ('TWE-2024-00897','delivered','IronClad Construction','icc@ironclad.com','Phoenix, AZ','Las Vegas, NV','Theo Jackson','TRK-017',3400.0,NOW() - INTERVAL '3 days',NOW() - INTERVAL '3 days' + INTERVAL '3 hours'),
  ('TWE-2024-00898','in_transit','GreenPath Logistics','gpl@greenpath.com','Denver, CO','Salt Lake City, UT','Carlos Vega','TRK-009',760.0,NOW() + INTERVAL '8 hours',NULL),
  ('TWE-2024-00899','cancelled','Apex Retail Group','contact@apexretail.com','Atlanta, GA','Charlotte, NC',NULL,NULL,0.0,NOW() - INTERVAL '1 day',NULL),
  ('TWE-2024-00900','delivered','BlueStar Manufacturing','ops@bluestar.com','Nashville, TN','Memphis, TN','Elena Petrova','TRK-023',1560.0,NOW() - INTERVAL '12 hours',NOW() - INTERVAL '12 hours' + INTERVAL '30 minutes')
ON CONFLICT (tracking_number) DO NOTHING;

-- Seed Notifications
INSERT INTO notifications (title, message, type, target_role, is_read)
VALUES
  ('New Fleet Safety Protocol','Updated safety guidelines effective immediately. Review and acknowledge in the portal.','urgent','all',false),
  ('Route Optimization Update','AI route planner v2.4 deployed - expect 8% fuel savings this quarter.','info','Driver',false),
  ('Q4 Performance Bonuses','Performance bonuses for Q4 2024 have been approved. Check your pay portal.','success','all',true),
  ('Maintenance Window Tonight','System maintenance 02:00–04:00 AM. Dispatch console may be unavailable.','warning','Operations',false),
  ('Vehicle TRK-009 Service Due','Scheduled maintenance due in 2 days. Book service slot now.','warning','Driver',false),
  ('Customer Satisfaction Record','EverFresh Foods rated us 10/10 — best score this quarter!','success','all',true),
  ('Weather Alert: Southern Routes','Severe weather expected along I-10 corridor. Rerouting advised.','urgent','Driver',false),
  ('Compliance Training Deadline','Annual compliance training deadline is May 15. Complete before then.','warning','all',false)
ON CONFLICT DO NOTHING;

-- Seed Company Uploads
INSERT INTO company_uploads (file_name, file_type, file_size_kb, category, uploaded_by, description)
VALUES
  ('Q4-2024-Annual-Report.pdf','PDF',2840,'reports','Lena Hartmann','Annual performance and financial report'),
  ('Fleet-Maintenance-Schedule-2025.xlsx','Excel',156,'compliance','Priya Mehta','Vehicle maintenance calendar'),
  ('Contract-ApexRetail-2025.pdf','PDF',890,'contracts','Sofia Andersen','Renewed service contract'),
  ('Route-Manifest-May-2025.pdf','PDF',1240,'manifests','Omar Hassan','Monthly route assignments'),
  ('Safety-Policy-v3.pdf','PDF',440,'compliance','Lena Hartmann','Updated safety procedures'),
  ('Brand-Guidelines-TWE.pdf','PDF',3200,'media','Yuki Tanaka','Official TWE brand assets')
ON CONFLICT DO NOTHING;
