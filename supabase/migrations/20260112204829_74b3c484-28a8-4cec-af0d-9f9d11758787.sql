-- Create cover_tasks table to track music cover generation tasks
CREATE TABLE public.cover_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id TEXT NOT NULL UNIQUE,
  upload_url TEXT NOT NULL,
  prompt TEXT,
  custom_mode BOOLEAN DEFAULT false,
  instrumental BOOLEAN DEFAULT false,
  model TEXT NOT NULL DEFAULT 'V4',
  style TEXT,
  title TEXT,
  negative_tags TEXT,
  vocal_gender TEXT,
  style_weight NUMERIC,
  weirdness_constraint NUMERIC,
  audio_weight NUMERIC,
  status TEXT NOT NULL DEFAULT 'pending',
  message TEXT,
  callback_type TEXT,
  tracks JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cover_tasks ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (public app without auth)
CREATE POLICY "Anyone can insert tasks" 
ON public.cover_tasks 
FOR INSERT 
WITH CHECK (true);

-- Allow anyone to view tasks
CREATE POLICY "Anyone can view tasks" 
ON public.cover_tasks 
FOR SELECT 
USING (true);

-- Allow anyone to update tasks (for callback updates)
CREATE POLICY "Anyone can update tasks" 
ON public.cover_tasks 
FOR UPDATE 
USING (true);

-- Enable realtime for the table
ALTER PUBLICATION supabase_realtime ADD TABLE public.cover_tasks;

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_cover_tasks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_cover_tasks_updated_at
BEFORE UPDATE ON public.cover_tasks
FOR EACH ROW
EXECUTE FUNCTION public.update_cover_tasks_updated_at();