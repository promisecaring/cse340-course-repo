
import { db } from './db.js';

// Get all organizations from the database
export const getAllOrganizations = async () => {
    try {
        const result = await db.query(
            'SELECT * FROM organization ORDER BY organization_id'
        );

        return result.rows;
    } catch (error) {
        console.error('Error retrieving organizations:', error);
        throw error;
    }
};

// Get one organization by its ID
export const getOrganizationDetails = async (organizationId) => {
    try {
        const query = `
            SELECT
                organization_id,
                name,
                description,
                contact_email,
                logo_filename
            FROM organization
            WHERE organization_id = $1;
        `;

        const queryParams = [organizationId];
        const result = await db.query(query, queryParams);

        return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
        console.error('Error retrieving organization details:', error);
        throw error;
    }
};

// Create a new organization
export const createOrganization = async (
    name,
    description,
    contactEmail,
    logoFilename
) => {
    const query = `
        INSERT INTO organization
            (name, description, contact_email, logo_filename)
        VALUES ($1, $2, $3, $4)
        RETURNING organization_id;
    `;

    const queryParams = [
        name,
        description,
        contactEmail,
        logoFilename
    ];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create organization');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log(
            'Created new organization with ID:',
            result.rows[0].organization_id
        );
    }

    return result.rows[0].organization_id;
};

// Update an existing organization
export const updateOrganization = async (
    organizationId,
    name,
    description,
    contactEmail,
    logoFilename
) => {
    const query = `
        UPDATE organization
        SET
            name = $1,
            description = $2,
            contact_email = $3,
            logo_filename = $4
        WHERE organization_id = $5
        RETURNING organization_id;
    `;

    const queryParams = [
        name,
        description,
        contactEmail,
        logoFilename,
        organizationId
    ];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Organization not found');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log(
            'Updated organization with ID:',
            organizationId
        );
    }

    return result.rows[0].organization_id;
};
