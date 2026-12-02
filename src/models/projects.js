
import { db } from './db.js';

// Get all service projects with their organization names
export const getAllProjects = async () => {
    try {
        const result = await db.query(
            `SELECT
                service_project.project_id,
                service_project.organization_id,
                service_project.title,
                service_project.description,
                service_project.location,
                service_project.project_date,
                organization.name AS organization_name
            FROM service_project
            JOIN organization
                ON service_project.organization_id = organization.organization_id
            ORDER BY service_project.project_date`
        );

        return result.rows;
    } catch (error) {
        console.error('Error retrieving service projects:', error);
        throw error;
    }
};

// Get all projects belonging to a specific organization
export const getProjectsByOrganizationId = async (organizationId) => {
    try {
        const query = `
            SELECT
                project_id,
                organization_id,
                title,
                description,
                location,
                project_date
            FROM service_project
            WHERE organization_id = $1
            ORDER BY project_date;
        `;

        const queryParams = [organizationId];
        const result = await db.query(query, queryParams);

        return result.rows;
    } catch (error) {
        console.error('Error retrieving projects by organization:', error);
        throw error;
    }
};

// Get details of one service project
export const getProjectDetails = async (projectId) => {
    try {
        const query = `
            SELECT
                service_project.project_id,
                service_project.organization_id,
                service_project.title,
                service_project.description,
                service_project.location,
                TO_CHAR(service_project.project_date, 'YYYY-MM-DD') AS project_date,
                organization.name AS organization_name
            FROM service_project
            JOIN organization
                ON service_project.organization_id = organization.organization_id
            WHERE service_project.project_id = $1;
        `;

        const queryParams = [projectId];
        const result = await db.query(query, queryParams);

        return result.rows[0];
    } catch (error) {
        console.error('Error retrieving project details:', error);
        throw error;
    }

};


// Create a new service project
export const createProject = async (
    title,
    description,
    location,
    date,
    organizationId
) => {

    
    const query = `
        INSERT INTO service_project
            (title, description, location, project_date, organization_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING project_id;
    `;

    

    const queryParams = [
        title,
        description,
        location,
        date,
        organizationId
    ];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log(
            'Created new project with ID:',
            result.rows[0].project_id
        );
    }

    

    return result.rows[0].project_id;

    
};


// Update an existing service project
export const updateProject = async (
    projectId,
    title,
    description,
    location,
    date,
    organizationId
) => {
    const query = `
        UPDATE service_project
        SET
            title = $1,
            description = $2,
            location = $3,
            project_date = $4,
            organization_id = $5
        WHERE project_id = $6;
    `;

    const queryParams = [
        title,
        description,
        location,
        date,
        organizationId,
        projectId
    ];

    const result = await db.query(query, queryParams);

    return result.rowCount;
};


// =========================================
// W06: VOLUNTEER MODEL FUNCTIONS
// =========================================

// Add a user as a volunteer for a project
export const addVolunteer = async (userId, projectId) => {
    try {
        const query = `
            INSERT INTO project_volunteers (user_id, project_id)
            VALUES ($1, $2)
            ON CONFLICT (user_id, project_id) DO NOTHING;
        `;

        const queryParams = [userId, projectId];
        const result = await db.query(query, queryParams);

        return result.rowCount;
    } catch (error) {
        console.error('Error adding volunteer:', error);
        throw error;
    }
};

// Remove a user as a volunteer from a project
export const removeVolunteer = async (userId, projectId) => {
    try {
        const query = `
            DELETE FROM project_volunteers
            WHERE user_id = $1 AND project_id = $2;
        `;

        const queryParams = [userId, projectId];
        const result = await db.query(query, queryParams);

        return result.rowCount;
    } catch (error) {
        console.error('Error removing volunteer:', error);
        throw error;
    }
};

// Get all projects a particular user has volunteered for
export const getVolunteeredProjects = async (userId) => {
    try {
        const query = `
            SELECT
                service_project.project_id,
                service_project.title,
                service_project.description,
                service_project.location,
                service_project.project_date,
                organization.name AS organization_name
            FROM project_volunteers
            JOIN service_project
                ON project_volunteers.project_id = service_project.project_id
            JOIN organization
                ON service_project.organization_id = organization.organization_id
            WHERE project_volunteers.user_id = $1
            ORDER BY service_project.project_date;
        `;

        const queryParams = [userId];
        const result = await db.query(query, queryParams);

        return result.rows;
    } catch (error) {
        console.error('Error retrieving volunteered projects:', error);
        throw error;
    }
};
