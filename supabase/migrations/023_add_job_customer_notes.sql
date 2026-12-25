-- customer_notes: what the customer wrote when booking, as the crew message shows it. Copied from the order when the job
-- is added to the calendar, then edited on the job (cleared = left out of the message). Later edits to the order's notes
-- are not copied over, so the admin's edits are kept.

ALTER TABLE calendar_jobs
  ADD COLUMN IF NOT EXISTS customer_notes TEXT;

UPDATE calendar_jobs j SET customer_notes = o.special_notes
FROM orders o WHERE j.order_id = o.id AND j.customer_notes IS NULL AND NULLIF(TRIM(o.special_notes), '') IS NOT NULL;

UPDATE calendar_jobs j SET customer_notes = s.notes
FROM service_orders s WHERE j.service_order_id = s.id AND j.customer_notes IS NULL AND NULLIF(TRIM(s.notes), '') IS NOT NULL;
