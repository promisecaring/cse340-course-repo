
import { db } from './db.js';

// Get all categories
export const getAllCategories = async () => {
    try {
        const result = await db.query(
            `SELECT category_id, name
            FROM category
            ORDER BY name`
        );

        return result.rows;
    } catch (error) {
        console.error('Error retrieving categories:', error);
        throw error;
    }
};

// Get a single category by its ID
export const getCategoryById = async (categoryId) => {
    try {
        const query = `
            SELECT category_id, name
            FROM category
            WHERE category_id = $1;
        `;

        const queryParams = [categoryId];
        const result = await db.query(query, queryParams);

        return result.rows[0];
    } catch (error) {
        console.error('Error retrieving category by ID:', error);
        throw error;
    }
};

// Get all categories belonging to a specific project
export const getCategoriesByProjectId = async (projectId) => {
    try {
        const query = `
            SELECT
                category.category_id,
                category.name
            FROM category
            JOIN project_category
                ON category.category_id = project_category.category_id
            WHERE project_category.project_id = $1
            ORDER BY category.name;
        `;

        const queryParams = [projectId];
        const result = await db.query(query, queryParams);

        return result.rows;
    } catch (error) {
        console.error('Error retrieving categories by project:', error);
        throw error;
    }
};

// Get all projects belonging to a specific category
export const getProjectsByCategoryId = async (categoryId) => {
    try {
        const query = `
            SELECT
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
            JOIN project_category
                ON service_project.project_id = project_category.project_id
            WHERE project_category.category_id = $1
            ORDER BY service_project.project_date;
        `;

        const queryParams = [categoryId];
        const result = await db.query(query, queryParams);

        return result.rows;
    } catch (error) {
        console.error('Error retrieving projects by category:', error);
        throw error;
    }
};

// Assign one category to a project
const assignCategoryToProject = async (projectId, categoryId) => {
    try {
        const query = `
            INSERT INTO project_category (project_id, category_id)
            VALUES ($1, $2);
        `;

        await db.query(query, [projectId, categoryId]);
    } catch (error) {
        console.error('Error assigning category to project:', error);
        throw error;
    }
};

export const updateCategoryAssignments = async (projectId, categoryIds) => {
    const client = await db.connect();

    try {
        await client.query('BEGIN');

        // Remove existing category assignments
        await client.query(
            `DELETE FROM project_category
             WHERE project_id = $1`,
            [projectId]
        );

        // Add the newly selected categories
        for (const categoryId of categoryIds) {
            await client.query(
                `INSERT INTO project_category (project_id, category_id)
                 VALUES ($1, $2)`,
                [projectId, categoryId]
            );
        }

        await client.query('COMMIT');

        return true;
    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Error updating project category assignments:', error);
        throw error;
    } finally {
        client.release();
    }
};

// Create a new category
export const createCategory = async (name) => {
    try {
        const query = `
            INSERT INTO category (name)
            VALUES ($1)
            RETURNING category_id;
        `;

        const queryParams = [name];
        const result = await db.query(query, queryParams);

        if (result.rows.length === 0) {
            throw new Error('Failed to create category');
        }

        return result.rows[0].category_id;

    } catch (error) {
        console.error('Error creating category:', error);
        throw error;
    }
};


// Update an existing category
export const updateCategory = async (categoryId, name) => {
    try {
        const query = `
            UPDATE category
            SET name = $1
            WHERE category_id = $2;
        `;

        const queryParams = [name, categoryId];
        const result = await db.query(query, queryParams);

        return result.rowCount;

    } catch (error) {
        console.error('Error updating category:', error);
        throw error;
    }
};
