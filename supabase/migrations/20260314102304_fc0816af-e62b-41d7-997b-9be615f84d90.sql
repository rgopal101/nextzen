-- Create storage bucket for service images
INSERT INTO storage.buckets (id, name, public) VALUES ('services', 'services', true);

-- Allow authenticated admins to upload
CREATE POLICY "Admins can upload service images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'services' AND (SELECT is_admin(auth.uid())));

-- Allow authenticated admins to update
CREATE POLICY "Admins can update service images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'services' AND (SELECT is_admin(auth.uid())));

-- Allow authenticated admins to delete
CREATE POLICY "Admins can delete service images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'services' AND (SELECT is_admin(auth.uid())));

-- Allow public to read service images
CREATE POLICY "Public can read service images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'services');
