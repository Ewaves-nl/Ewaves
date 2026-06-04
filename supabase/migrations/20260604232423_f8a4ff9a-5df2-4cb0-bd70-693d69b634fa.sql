
-- Tighten orders INSERT policy with basic integrity checks
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

CREATE POLICY "Anyone can create orders"
ON public.orders
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(trim(customer_name)) BETWEEN 1 AND 200
  AND customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(customer_email) <= 320
  AND length(trim(customer_phone)) BETWEEN 3 AND 40
  AND length(trim(billing_address)) BETWEEN 1 AND 300
  AND length(trim(billing_postal_code)) BETWEEN 1 AND 20
  AND length(trim(billing_city)) BETWEEN 1 AND 100
  AND length(trim(billing_country)) BETWEEN 1 AND 100
  AND payment_method IN ('ideal','creditcard','banktransfer','paypal','klarna','bancontact')
  AND jsonb_typeof(items) = 'array'
  AND jsonb_array_length(items) BETWEEN 1 AND 100
  AND subtotal >= 0 AND subtotal <= 1000000
  AND total >= 0 AND total <= 1000000
  AND status = 'pending'
  AND (notes IS NULL OR length(notes) <= 2000)
  AND length(order_number) BETWEEN 1 AND 50
);

-- Lock down SECURITY DEFINER functions so they're not directly callable via the API.
-- They're still callable from RLS policies and triggers (which run as the table owner).
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
