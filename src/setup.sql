
-- ========================================
-- Organization Table
-- ========================================

CREATE TABLE organization (
    organization_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    logo_filename VARCHAR(255) NOT NULL
);


-- ========================================
-- Insert Sample Data: Organizations
-- ========================================

INSERT INTO organization
(name, description, contact_email, logo_filename)
VALUES
(
    'BrightFuture Builders',
    'A nonprofit focused on improving community infrastructure through sustainable construction projects.',
    'info@brightfuturebuilders.org',
    'brightfuture-logo.png'
),
(
    'GreenHarvest Growers',
    'An urban farming collective promoting food sustainability and education in local neighborhoods.',
    'contact@greenharvest.org',
    'greenharvest-logo.png'
),
(
    'UnityServe Volunteers',
    'A volunteer coordination group supporting local charities and service initiatives.',
    'hello@unityserve.org',
    'unityserve-logo.png'
);

-- ========================================
-- Service Projects Table
-- ========================================

CREATE TABLE service_project (
    project_id SERIAL PRIMARY KEY,
    organization_id INTEGER NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    project_date DATE NOT NULL,

    CONSTRAINT fk_service_project_organization
        FOREIGN KEY (organization_id)
        REFERENCES organization(organization_id)
        ON DELETE CASCADE
);


-- ========================================
-- Insert Sample Data: Service Projects
-- ========================================

INSERT INTO service_project
(organization_id, title, description, location, project_date)
VALUES

-- BrightFuture Builders
(1, 'Community School Renovation',
 'Renovate classrooms and improve learning facilities for local students.',
 'Ikeja, Lagos', '2026-11-15'),

(1, 'Community Road Improvement',
 'Repair damaged community roads to improve accessibility.',
 'Agege, Lagos', '2026-11-20'),

(1, 'Public Library Construction',
 'Support the construction of a community library for residents.',
 'Surulere, Lagos', '2026-11-25'),

(1, 'Safe Water Project',
 'Improve access to clean drinking water through community water facilities.',
 'Ikorodu, Lagos', '2026-12-02'),

(1, 'Community Housing Support',
 'Assist with improving housing conditions for vulnerable families.',
 'Mushin, Lagos', '2026-12-08'),

-- GreenHarvest Growers
(2, 'Community Garden Development',
 'Create a community garden where residents can grow fresh vegetables.',
 'Yaba, Lagos', '2026-11-16'),

(2, 'Urban Farming Workshop',
 'Teach residents practical urban farming and sustainable agriculture.',
 'Lekki, Lagos', '2026-11-22'),

(2, 'Tree Planting Initiative',
 'Plant trees to improve the environment and promote greener neighborhoods.',
 'Victoria Island, Lagos', '2026-11-28'),

(2, 'Food Sustainability Campaign',
 'Educate households about reducing food waste and sustainable food choices.',
 'Ajah, Lagos', '2026-12-04'),

(2, 'School Vegetable Garden',
 'Establish vegetable gardens in schools to encourage healthy eating.',
 'Badagry, Lagos', '2026-12-10'),

-- UnityServe Volunteers
(3, 'Community Park Cleanup',
 'Organize volunteers to remove waste and improve public recreational spaces.',
 'Maryland, Lagos', '2026-11-18'),

(3, 'Food Donation Drive',
 'Collect and distribute food supplies to families in need.',
 'Oshodi, Lagos', '2026-11-24'),

(3, 'Student Mentoring Program',
 'Connect volunteers with students for academic guidance and mentoring.',
 'Festac, Lagos', '2026-11-30'),

(3, 'Elderly Care Outreach',
 'Provide companionship and practical assistance to elderly residents.',
 'Apapa, Lagos', '2026-12-06'),

(3, 'Community Health Awareness',
 'Promote healthy living through community health education and awareness.',
 'Alimosho, Lagos', '2026-12-12');

-- ========================================
-- Categories Table
-- ========================================

CREATE TABLE category (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- ========================================
-- Project Category Junction Table
-- ========================================

CREATE TABLE project_category (
    project_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,

    PRIMARY KEY (project_id, category_id),

    CONSTRAINT fk_project_category_project
        FOREIGN KEY (project_id)
        REFERENCES service_project(project_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_project_category_category
        FOREIGN KEY (category_id)
        REFERENCES category(category_id)
        ON DELETE CASCADE
);

-- ========================================
-- Insert Sample Data: Categories
-- ========================================

INSERT INTO category (name)
VALUES
    ('Environmental'),
    ('Educational'),
    ('Community Development'),
    ('Community Support'),
    ('Health & Wellness')
ON CONFLICT (name) DO NOTHING;

-- ========================================
-- Associate Projects with Categories
-- ========================================

INSERT INTO project_category (project_id, category_id)
SELECT
    sp.project_id,
    c.category_id
FROM (
    VALUES
        ('Community School Renovation', 'Educational'),
        ('Community Road Improvement', 'Community Development'),
        ('Public Library Construction', 'Educational'),
        ('Safe Water Project', 'Environmental'),
        ('Community Housing Support', 'Community Development'),
        ('Community Garden Development', 'Environmental'),
        ('Urban Farming Workshop', 'Environmental'),
        ('Tree Planting Initiative', 'Environmental'),
        ('Food Sustainability Campaign', 'Environmental'),
        ('School Vegetable Garden', 'Educational'),
        ('Community Park Cleanup', 'Environmental'),
        ('Food Donation Drive', 'Community Support'),
        ('Student Mentoring Program', 'Educational'),
        ('Elderly Care Outreach', 'Community Support'),
        ('Community Health Awareness', 'Health & Wellness')
) AS project_data(project_title, category_name)
JOIN service_project sp
    ON sp.title = project_data.project_title
JOIN category c
    ON c.name = project_data.category_name
ON CONFLICT (project_id, category_id) DO NOTHING;

-- =========================================
-- W05: CREATE ROLES TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    role_description TEXT
);

-- =========================================
-- INSERT INITIAL ROLES
-- =========================================

INSERT INTO roles (role_name, role_description)
VALUES
    ('user', 'Standard user with basic access'),
    ('admin', 'Administrator with full system access')
ON CONFLICT (role_name) DO NOTHING;

-- =========================================
-- W05: CREATE USERS TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER REFERENCES roles(role_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- W05: ROLES TABLE
CREATE TABLE IF NOT EXISTS roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    role_description TEXT
);

-- INSERT INITIAL ROLES
INSERT INTO roles (role_name, role_description)
VALUES
    ('user', 'Standard user with basic access'),
    ('admin', 'Administrator with full system access')
ON CONFLICT (role_name) DO NOTHING;

-- W05: USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER REFERENCES roles(role_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);