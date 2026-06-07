-- 1. Remove anonymous insert path on orders; orders now created by server function using service role.
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

-- 2. Drop redundant email column from profiles (already in auth.users) and update signup trigger.
ALTER TABLE public.profiles DROP COLUMN IF EXISTS email;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$function$;
