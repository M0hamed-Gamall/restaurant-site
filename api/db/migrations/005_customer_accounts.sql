-- Customers can now hold an account. Guests keep ordering exactly as they do today:
-- the account is additive, and an order points at one only when it was placed signed in.

-- Widen the role check. The in-memory Postgres the tests run on gives inline checks
-- its own name, so both names are dropped: whichever does not exist is a no-op.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_constraint_1;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'staff', 'customer'));

-- Customers sign in with a phone number, so email stops being required. The phone is
-- stored as digits only, the same normalisation the orders table uses.
ALTER TABLE users ADD COLUMN phone_digits TEXT;
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;

-- A unique constraint on email treats every NULL as a duplicate, so it becomes a
-- partial unique index: staff still cannot share an email, customers simply have none.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_email_key;
CREATE UNIQUE INDEX users_email_key ON users (email) WHERE email IS NOT NULL;
ALTER TABLE users ADD CONSTRAINT users_contact_check CHECK (email IS NOT NULL OR phone_digits IS NOT NULL);
CREATE UNIQUE INDEX users_phone_digits_key ON users (phone_digits) WHERE phone_digits IS NOT NULL;

-- Which account placed an order. NULL is a guest order, which stays the normal case.
-- Customer order history is read by this column and never by phone number: a phone
-- number alone proves nothing without OTP verification.
ALTER TABLE orders ADD COLUMN user_id INTEGER REFERENCES users (id) ON DELETE SET NULL;
CREATE INDEX orders_user_id_created_at_idx ON orders (user_id, created_at DESC);
