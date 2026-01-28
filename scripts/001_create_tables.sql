-- Create speakers table
CREATE TABLE IF NOT EXISTS public.speakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  current_count INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create count history table
CREATE TABLE IF NOT EXISTS public.count_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  speaker_id UUID NOT NULL REFERENCES public.speakers(id) ON DELETE CASCADE,
  count INT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.speakers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.count_history ENABLE ROW LEVEL SECURITY;

-- Create policies for speakers
CREATE POLICY "Allow public to read speakers" ON public.speakers FOR SELECT USING (true);
CREATE POLICY "Allow public to insert speakers" ON public.speakers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public to update speakers" ON public.speakers FOR UPDATE USING (true);
CREATE POLICY "Allow public to delete speakers" ON public.speakers FOR DELETE USING (true);

-- Create policies for count_history
CREATE POLICY "Allow public to read count_history" ON public.count_history FOR SELECT USING (true);
CREATE POLICY "Allow public to insert count_history" ON public.count_history FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public to delete count_history" ON public.count_history FOR DELETE USING (true);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_count_history_speaker_id ON public.count_history(speaker_id);
CREATE INDEX IF NOT EXISTS idx_count_history_timestamp ON public.count_history(timestamp);
