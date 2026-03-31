ALTER TABLE public.invoices 
  ADD COLUMN company_gst text DEFAULT null,
  ADD COLUMN client_gst text DEFAULT null,
  ADD COLUMN client_phone text DEFAULT null;