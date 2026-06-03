-- Create packages table for Paul's Bouncy Castles CMS
CREATE TABLE IF NOT EXISTS packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price TEXT NOT NULL,
    highlight TEXT NOT NULL,
    includes TEXT NOT NULL, -- JSON array of included items
    active INTEGER NOT NULL DEFAULT 1, -- 1 for active, 0 for inactive
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default packages if table is empty
INSERT OR IGNORE INTO packages (name, description, price, highlight, includes, active) VALUES
('Party Starter Bundle', 'Perfect for back garden birthdays with everything you need to keep the kids smiling.', '£145', 'Most booked', '["12ft x 15ft Celebration Castle", "Giant Garden Games add-on", "Set up & pack down included"]', 1),
('Mega Celebration Combo', 'Slide, bounce, and play with a combo castle plus fun extras for all-day excitement.', '£195', 'Best value', '["Princess Slide Combo or Superhero Slide Combo", "Bubble machine hire", "Bluetooth party speaker"]', 1),
('Ultimate Garden Party', 'Transform your space into a mini-festival with extras for guests of every age.', '£285', 'All-in experience', '["Disco Dome or Luxury Hot Tub", "Adult Sumo Suits", "Evening collection upgrade"]', 1);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_packages_timestamp 
AFTER UPDATE ON packages
BEGIN
    UPDATE packages SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
