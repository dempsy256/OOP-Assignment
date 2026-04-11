-- Create the orders table
CREATE TABLE public.orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    service TEXT NOT NULL,
    date DATE NOT NULL,
    details TEXT,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    status TEXT DEFAULT 'Pending' NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Turn on Row Level Security (RLS)
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Policy 1: Allow anonymous users to INSERT new orders (bookings)
CREATE POLICY "Enable insert for anon users" 
ON public.orders FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Policy 2: Allow authenticated users (Admins/Electricians) to READ orders
CREATE POLICY "Enable read access for authenticated users only" 
ON public.orders FOR SELECT 
TO authenticated 
USING (true);

-- Policy 3: Allow authenticated users to UPDATE orders (change status)
CREATE POLICY "Enable update access for authenticated users only" 
ON public.orders FOR UPDATE 
TO authenticated 
USING (true)
WITH CHECK (true);
