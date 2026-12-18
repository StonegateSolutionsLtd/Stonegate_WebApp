-- details_changed_at: when the admin last changed something the customer's confirmation email shows
-- (name, email, date, time, move type or size, addresses). When it is later than confirmation_sent_at,
-- the customer has old details and the admin is offered "Resend confirmation", which sends the updated details.

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS details_changed_at TIMESTAMPTZ;
