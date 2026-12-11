-- Add the initial account role to existing owner accounts.
-- Existing rows and future accounts default to owner.
ALTER TABLE shop_owners
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'owner';

-- Restrict allowed role values to roles currently implemented by the app.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'shop_owners_role_check'
      AND conrelid = 'shop_owners'::regclass
  ) THEN
    ALTER TABLE shop_owners
      ADD CONSTRAINT shop_owners_role_check CHECK (role IN ('owner'));
  END IF;
END $$;

