
UPDATE public.invoice_items ii
SET line_total = ROUND(
  GREATEST(0, (ii.quantity * ii.unit_price) * (1 - COALESCE(ii.discount_percent,0)/100) - COALESCE(ii.discount_amount,0))
  * (1 + COALESCE(ii.vat_rate,0)/100)
, 2)
FROM public.invoices i
WHERE ii.invoice_id = i.id
  AND i.invoice_number = 'EW-2026-0006';

UPDATE public.invoices i
SET
  subtotal = sub.subtotal,
  vat_total = sub.vat_total,
  total = ROUND(sub.subtotal + sub.vat_total, 2),
  updated_at = now()
FROM (
  SELECT
    ii.invoice_id,
    ROUND(SUM(GREATEST(0, (ii.quantity * ii.unit_price) * (1 - COALESCE(ii.discount_percent,0)/100) - COALESCE(ii.discount_amount,0))), 2) AS subtotal,
    ROUND(SUM(GREATEST(0, (ii.quantity * ii.unit_price) * (1 - COALESCE(ii.discount_percent,0)/100) - COALESCE(ii.discount_amount,0)) * COALESCE(ii.vat_rate,0)/100), 2) AS vat_total
  FROM public.invoice_items ii
  GROUP BY ii.invoice_id
) sub
WHERE i.id = sub.invoice_id
  AND i.invoice_number = 'EW-2026-0006';
