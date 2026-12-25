-- previous_job_id: the earlier job the same day whose crew comes straight to this one. Instead of a time at the truck,
--   the crew message says when to leave that job's drop-off to be at this pickup 15 minutes before it starts.
-- truck: which truck the crew takes.

ALTER TABLE calendar_jobs
  ADD COLUMN IF NOT EXISTS previous_job_id UUID REFERENCES calendar_jobs(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS truck TEXT CHECK (truck IS NULL OR truck IN ('16 ft', '26 ft'));

ALTER TABLE calendar_jobs DROP CONSTRAINT IF EXISTS calendar_jobs_previous_not_self;
ALTER TABLE calendar_jobs ADD CONSTRAINT calendar_jobs_previous_not_self CHECK (previous_job_id IS NULL OR previous_job_id <> id);
