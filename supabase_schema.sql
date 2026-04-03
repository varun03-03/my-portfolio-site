-- Projects Table
CREATE TABLE projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    github_url TEXT,
    live_url TEXT,
    image_url TEXT,
    technologies TEXT[],
    "order" INTEGER DEFAULT 0,
    is_visible BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profile Assets Table
CREATE TABLE profile_assets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    asset_type TEXT NOT NULL, -- e.g., 'resume', 'avatar'
    url TEXT NOT NULL,
    name TEXT,
    file_type TEXT,
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Function and Trigger for 'Single Active Asset' per asset_type
CREATE OR REPLACE FUNCTION set_single_active_asset()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_active = true THEN
        UPDATE profile_assets
        SET is_active = false
        WHERE asset_type = NEW.asset_type AND id != NEW.id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER single_active_asset_trigger
BEFORE INSERT OR UPDATE ON profile_assets
FOR EACH ROW
EXECUTE FUNCTION set_single_active_asset();

-- Leads Table
CREATE TABLE leads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Site Stats Table
CREATE TABLE site_stats (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    page_views INTEGER DEFAULT 0,
    unique_visitors INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profile Settings Table (Phase 2)
CREATE TABLE profile_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    full_name TEXT,
    job_title TEXT,
    bio TEXT,
    custom_fields JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert a default row for singleton usage
INSERT INTO profile_settings (full_name, job_title) VALUES ('', '');
