-- Migration: Add Google OAuth fields to users table
-- Run this script to add the necessary fields for Google OAuth integration

-- Add Google OAuth fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_email VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_name VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_picture TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_refresh_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS refresh_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
CREATE INDEX IF NOT EXISTS idx_users_refresh_token ON users(refresh_token);
CREATE INDEX IF NOT EXISTS idx_users_last_login ON users(last_login_at);

-- Add constraints
ALTER TABLE users ADD CONSTRAINT IF NOT EXISTS chk_google_email CHECK (google_email IS NULL OR google_email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Update existing users to have default values
UPDATE users SET 
  email_verified = COALESCE(email_verified, false),
  status = COALESCE(status, 'active'),
  role = COALESCE(role, 'user'),
  default_currency = COALESCE(default_currency, 'USD'),
  default_payment_terms = COALESCE(default_payment_terms, 30),
  timezone = COALESCE(timezone, 'UTC'),
  language = COALESCE(language, 'en')
WHERE email_verified IS NULL 
   OR status IS NULL 
   OR role IS NULL 
   OR default_currency IS NULL 
   OR default_payment_terms IS NULL 
   OR timezone IS NULL 
   OR language IS NULL;

-- Add NOT NULL constraints for required fields
ALTER TABLE users ALTER COLUMN email_verified SET NOT NULL;
ALTER TABLE users ALTER COLUMN status SET NOT NULL;
ALTER TABLE users ALTER COLUMN role SET NOT NULL;
ALTER TABLE users ALTER COLUMN default_currency SET NOT NULL;
ALTER TABLE users ALTER COLUMN default_payment_terms SET NOT NULL;
ALTER TABLE users ALTER COLUMN timezone SET NOT NULL;
ALTER TABLE users ALTER COLUMN language SET NOT NULL;

-- Add default values for new columns
ALTER TABLE users ALTER COLUMN email_verified SET DEFAULT false;
ALTER TABLE users ALTER COLUMN status SET DEFAULT 'active';
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'user';
ALTER TABLE users ALTER COLUMN default_currency SET DEFAULT 'USD';
ALTER TABLE users ALTER COLUMN default_payment_terms SET DEFAULT 30;
ALTER TABLE users ALTER COLUMN timezone SET DEFAULT 'UTC';
ALTER TABLE users ALTER COLUMN language SET DEFAULT 'en';

-- Create a function to automatically update last_login_at
CREATE OR REPLACE FUNCTION update_last_login()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_login_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update last_login_at on login
DROP TRIGGER IF EXISTS trigger_update_last_login ON users;
CREATE TRIGGER trigger_update_last_login
    BEFORE UPDATE OF google_id, refresh_token ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_last_login();

-- Add comments for documentation
COMMENT ON COLUMN users.google_id IS 'Google OAuth user ID';
COMMENT ON COLUMN users.google_email IS 'Email from Google OAuth profile';
COMMENT ON COLUMN users.google_name IS 'Display name from Google OAuth profile';
COMMENT ON COLUMN users.google_picture IS 'Profile picture URL from Google OAuth';
COMMENT ON COLUMN users.google_refresh_token IS 'Google OAuth refresh token';
COMMENT ON COLUMN users.refresh_token IS 'JWT refresh token for API access';
COMMENT ON COLUMN users.last_login_at IS 'Timestamp of last successful login';

-- Verify the migration
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'users' 
    AND column_name IN ('google_id', 'google_email', 'google_name', 'google_picture', 'google_refresh_token', 'refresh_token', 'last_login_at')
ORDER BY column_name;

-- Show indexes
SELECT 
    indexname, 
    indexdef 
FROM pg_indexes 
WHERE tablename = 'users' 
    AND indexname LIKE '%google%' 
    OR indexname LIKE '%refresh%'
    OR indexname LIKE '%login%';

PRINT '✅ Google OAuth migration completed successfully!';
PRINT '📋 Added fields: google_id, google_email, google_name, google_picture, google_refresh_token, refresh_token, last_login_at';
PRINT '🔍 Added indexes: idx_users_google_id, idx_users_refresh_token, idx_users_last_login';
PRINT '🛡️ Added constraints and triggers for data integrity';
PRINT '📚 Ready for Google OAuth integration!';
