
-- Create homepage_sliders table
CREATE TABLE public.homepage_sliders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  button_text TEXT DEFAULT 'Learn More',
  button_link TEXT DEFAULT '/services',
  secondary_button_text TEXT,
  secondary_button_link TEXT,
  background_image TEXT,
  order_no INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.homepage_sliders ENABLE ROW LEVEL SECURITY;

-- Public can read active sliders
CREATE POLICY "Public can read active sliders"
ON public.homepage_sliders
FOR SELECT
TO public
USING (status = 'active');

-- Admins can manage sliders
CREATE POLICY "Admins can manage sliders"
ON public.homepage_sliders
FOR ALL
TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Create storage bucket for slider images
INSERT INTO storage.buckets (id, name, public)
VALUES ('sliders', 'sliders', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for slider images
CREATE POLICY "Public can view slider images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'sliders');

CREATE POLICY "Admins can upload slider images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'sliders' AND (SELECT is_admin(auth.uid())));

CREATE POLICY "Admins can update slider images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'sliders' AND (SELECT is_admin(auth.uid())));

CREATE POLICY "Admins can delete slider images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'sliders' AND (SELECT is_admin(auth.uid())));
