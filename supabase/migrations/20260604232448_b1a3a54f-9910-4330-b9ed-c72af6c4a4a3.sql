
DROP POLICY IF EXISTS "Anyone can place an order" ON public.orders;

DROP POLICY IF EXISTS "Anyone can send a message" ON public.contact_messages;
CREATE POLICY "Anyone can send a message"
ON public.contact_messages
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(trim(name)) BETWEEN 1 AND 200
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(email) <= 320
  AND length(trim(message)) BETWEEN 1 AND 5000
  AND (phone IS NULL OR length(phone) <= 40)
  AND (topic IS NULL OR length(topic) <= 200)
);
