-- Follow-ups and automatic emails for moving orders.
--
-- follow_up_date: set when the admin marks a lead for follow-up (NULL = not marked). From that day,
--   orders@ gets a reminder every second day while the order is still pending; confirming,
--   completing or cancelling it stops them.
-- follow_up_last_sent_at: when the last follow-up reminder went out; reset when the date changes.
-- post_move_follow_up_sent_at: the one-time "follow up with the client" reminder sent the day after a completed move.
-- confirmation_sent_at: when the customer was emailed that their move is confirmed (sent once).
-- move_reminder_sent_at: when the customer got the reminder at 9 AM the day before the move (sent once).
--
-- The emails are sent by /api/cron/reminders, which Supabase pg_cron calls each morning at 9 AM Vancouver time
-- (see the setup snippet in README.md, "Reminder emails").

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS follow_up_date DATE,
  ADD COLUMN IF NOT EXISTS follow_up_last_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS post_move_follow_up_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmation_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS move_reminder_sent_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS orders_follow_up_date_idx ON orders(follow_up_date) WHERE follow_up_date IS NOT NULL;
