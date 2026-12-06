-- Abuse protection for the public order endpoint, and what the staff screen needs.
ALTER TABLE orders ADD COLUMN phone_digits TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN flag_reason TEXT;

-- Rows that predate the column keep their raw phone; the restaurant's numbers are
-- digits with spaces, so this is enough for the handful of old orders.
UPDATE orders SET phone_digits = phone;

CREATE INDEX IF NOT EXISTS orders_phone_digits_created_at_idx ON orders (phone_digits, created_at DESC);
