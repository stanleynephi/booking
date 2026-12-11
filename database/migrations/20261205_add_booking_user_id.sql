-- Link each booking to the authenticated account that created it.
-- Existing bookings remain valid with a null user_id until they can be mapped.
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS user_id uuid
  REFERENCES shop_owners(id)
  ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS bookings_user_id_idx
  ON bookings(user_id);
