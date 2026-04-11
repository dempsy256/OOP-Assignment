
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  service TEXT NOT NULL,
  date TEXT NOT NULL,
  details TEXT DEFAULT '',
  lat DOUBLE PRECISION NOT NULL DEFAULT 0.3476,
  lng DOUBLE PRECISION NOT NULL DEFAULT 32.5825,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Public can insert orders (booking form is public)
CREATE POLICY "Anyone can create orders"
ON public.orders
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Only authenticated users (admin) can view orders
CREATE POLICY "Authenticated users can view orders"
ON public.orders
FOR SELECT
TO authenticated
USING (true);

-- Only authenticated users (admin) can update orders
CREATE POLICY "Authenticated users can update orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Seed the mock orders
INSERT INTO public.orders (name, phone, email, service, date, details, lat, lng, status, created_at) VALUES
('Grace Namugga', '+256 774 123 456', 'grace@example.com', 'solar', '2026-04-02', 'Need a 3kW solar system for my home in Ntinda.', 0.3540, 32.6125, 'Pending', '2026-03-27T08:30:00Z'),
('Samuel Ochen', '+256 701 987 654', 'samuel@example.com', 'commercial', '2026-04-01', 'Full office wiring for a new 4-floor building in Kololo.', 0.3290, 32.5900, 'Scheduled', '2026-03-26T14:15:00Z'),
('Fatima Nakato', '+256 780 555 321', '', 'home-appliance', '2026-03-30', 'Install air conditioner and rewire kitchen in Bukoto.', 0.3450, 32.5950, 'Completed', '2026-03-24T10:00:00Z'),
('Peter Ssempala', '+256 703 222 111', 'peter.s@example.com', 'emergency', '2026-03-28', 'Power outage affecting ground floor. Urgent fix needed.', 0.3130, 32.5810, 'Pending', '2026-03-28T06:45:00Z'),
('Aisha Babirye', '+256 772 888 999', 'aisha@example.com', 'solar', '2026-04-05', 'Solar system + battery backup for a poultry farm in Mukono.', 0.3530, 32.7550, 'Scheduled', '2026-03-25T16:00:00Z');
