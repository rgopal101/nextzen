ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS slug text;

-- Generate slugs for existing posts from title
UPDATE public.posts SET slug = lower(regexp_replace(regexp_replace(title, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g')) WHERE slug IS NULL;

-- Make slug unique and not null
ALTER TABLE public.posts ALTER COLUMN slug SET NOT NULL;
ALTER TABLE public.posts ADD CONSTRAINT posts_slug_unique UNIQUE (slug);