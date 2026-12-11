-- Development sample shops and schedules. Run only in a development database.
-- Safe to re-run: rows are keyed by fixed IDs/slugs and updates only their seed data.
INSERT INTO shop_owners (id, email, name, role)
VALUES (
  'd0000000-0000-4000-8000-000000000001',
  'dev-shop-owner@example.test',
  'Development Shop Owner',
  'owner'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO shops (
  id, owner_id, slug, name, category, description, location, phone,
  opening_time, closing_time, working_days
)
VALUES
  (
    'd0000000-0000-4000-8000-000000000011',
    'd0000000-0000-4000-8000-000000000001',
    'dev-accra-grooming-studio',
    'Accra Grooming Studio',
    'Beauty',
    'Development sample barbershop and grooming studio.',
    'Osu, Accra',
    '+233200000011',
    '09:00', '18:00', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  ),
  (
    'd0000000-0000-4000-8000-000000000012',
    'd0000000-0000-4000-8000-000000000001',
    'dev-accra-wellness-hub',
    'Accra Wellness Hub',
    'Wellness',
    'Development sample wellness and massage studio.',
    'East Legon, Accra',
    '+233200000012',
    '08:00', '20:00', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  ),
  (
    'd0000000-0000-4000-8000-000000000013',
    'd0000000-0000-4000-8000-000000000001',
    'dev-accra-nail-lounge',
    'Accra Nail Lounge',
    'Beauty',
    'Development sample nail salon with weekday and Saturday hours.',
    'Labone, Accra',
    '+233200000013',
    '10:00', '19:00', ARRAY['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  )
ON CONFLICT (id) DO UPDATE SET
  opening_time = EXCLUDED.opening_time,
  closing_time = EXCLUDED.closing_time,
  working_days = EXCLUDED.working_days;
