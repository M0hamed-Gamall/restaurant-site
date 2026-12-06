-- The kitchen confirming an order is what starts the delivery promise, so the moment
-- is recorded once and the countdown on the customer's order page runs from it.
ALTER TABLE orders ADD COLUMN confirmed_at TIMESTAMPTZ;
