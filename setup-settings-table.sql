-- Create settings table for Paul's Bouncy Castles CMS
CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default settings if they don't exist
INSERT OR IGNORE INTO settings (key, value, description) VALUES
('photobooth_logo_url', 'https://static.wixstatic.com/media/3def6c_27ddc67113ab447c980210c8b736c831~mv2.png/v1/fill/w_320,h_180,al_c,q_90,enc_avif,quality_auto/partner-logo.png', 'Photo booth partner logo URL'),
('photobooth_partner_name', 'Lifetime Moments Photography', 'Photo booth partner name'),
('site_logo_url', '', 'Main site logo URL');

-- Create trigger to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_settings_timestamp 
AFTER UPDATE ON settings
BEGIN
    UPDATE settings SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
