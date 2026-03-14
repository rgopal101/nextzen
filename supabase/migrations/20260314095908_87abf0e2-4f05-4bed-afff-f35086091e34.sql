
-- Add slug column to menus table
ALTER TABLE public.menus ADD COLUMN IF NOT EXISTS slug text UNIQUE;

-- Update existing menus with slugs based on name
UPDATE public.menus SET slug = lower(regexp_replace(regexp_replace(name, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g')) WHERE slug IS NULL;

-- Make slug NOT NULL after populating
ALTER TABLE public.menus ALTER COLUMN slug SET NOT NULL;

-- Create menu_items table
CREATE TABLE public.menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id uuid REFERENCES public.menus(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  type text NOT NULL DEFAULT 'custom',
  source_id uuid,
  url text NOT NULL DEFAULT '#',
  parent_id uuid REFERENCES public.menu_items(id) ON DELETE CASCADE,
  target text NOT NULL DEFAULT '_self',
  order_no integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

-- Admin can manage menu items
CREATE POLICY "Admins can manage menu items" ON public.menu_items
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Public can read active menu items
CREATE POLICY "Public can read active menu items" ON public.menu_items
  FOR SELECT TO public
  USING (status = 'active');
