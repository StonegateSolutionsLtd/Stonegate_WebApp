-- Crew dispatch: the message the admin copies into WhatsApp, and the emails movers get about their jobs.
--
-- movers.email: where a mover's job emails go (NULL = this mover gets no emails).
-- mover_assignments.is_lead: the job's team lead. Only the lead's message and email show the customer's contact.
-- mover_assignments.assigned_email_sent_at: when the mover was emailed that they are on the job. Cleared when a mover
--   becomes the lead, so they get the lead version with the customer's contact.
-- mover_assignments.reminder_email_sent_at: when the mover got the 9 AM reminder the day before the job.
-- calendar_jobs.dropoff_address, customer_phone: for the crew message. Jobs added from an order are filled from it.
-- calendar_jobs.truck_time: when the crew must be at the truck, set by hand. NULL = worked out from the drive time.
-- calendar_jobs.dispatch_reminder_sent_at: when orders@ was reminded at 9 AM the day before to send the crew message.
--
-- Moving a job to another day clears both reminders, so they go out again before the new day.

ALTER TABLE movers
  ADD COLUMN IF NOT EXISTS email TEXT;

ALTER TABLE mover_assignments
  ADD COLUMN IF NOT EXISTS is_lead BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS assigned_email_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reminder_email_sent_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS mover_assignments_one_lead_idx
  ON mover_assignments(calendar_job_id) WHERE is_lead;

ALTER TABLE calendar_jobs
  ADD COLUMN IF NOT EXISTS dropoff_address TEXT,
  ADD COLUMN IF NOT EXISTS customer_phone TEXT,
  ADD COLUMN IF NOT EXISTS truck_time TIME,
  ADD COLUMN IF NOT EXISTS dispatch_reminder_sent_at TIMESTAMPTZ;

-- Fill the new job columns from the orders the jobs were added from
UPDATE calendar_jobs j SET
  dropoff_address = COALESCE(j.dropoff_address, o.dropoff_address),
  customer_phone  = COALESCE(j.customer_phone, o.phone)
FROM orders o WHERE j.order_id = o.id;

UPDATE calendar_jobs j SET
  customer_phone = COALESCE(j.customer_phone, s.phone)
FROM service_orders s WHERE j.service_order_id = s.id;

-- Jobs that already happened must not look like they still need reminders
UPDATE calendar_jobs SET dispatch_reminder_sent_at = NOW()
  WHERE event_date <= CURRENT_DATE AND dispatch_reminder_sent_at IS NULL;
UPDATE mover_assignments a SET
  assigned_email_sent_at = COALESCE(a.assigned_email_sent_at, NOW()),
  reminder_email_sent_at = COALESCE(a.reminder_email_sent_at, NOW())
FROM calendar_jobs j WHERE a.calendar_job_id = j.id AND j.event_date <= CURRENT_DATE;

CREATE OR REPLACE FUNCTION reset_dispatch_reminders() RETURNS trigger AS $$
BEGIN
  IF NEW.event_date IS DISTINCT FROM OLD.event_date THEN
    NEW.dispatch_reminder_sent_at := NULL;
    UPDATE mover_assignments SET reminder_email_sent_at = NULL WHERE calendar_job_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS calendar_jobs_reset_dispatch_reminders ON calendar_jobs;
CREATE TRIGGER calendar_jobs_reset_dispatch_reminders
  BEFORE UPDATE OF event_date ON calendar_jobs
  FOR EACH ROW EXECUTE FUNCTION reset_dispatch_reminders();
