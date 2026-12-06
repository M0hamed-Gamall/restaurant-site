-- The account shows its owner's name in the site nav, so a customer gives one when
-- signing up. Staff accounts keep their name out of this: they sign in with an email.
ALTER TABLE users ADD COLUMN name TEXT;
