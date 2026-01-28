-- Add count column to speakers table if it doesn't exist
ALTER TABLE speakers ADD COLUMN IF NOT EXISTS count INTEGER DEFAULT 0;

-- Make sure created_at exists
ALTER TABLE speakers ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
