
import { body, validationResult } from 'express-validator';

// Import the projects model functions
import {
    getAllProjects,
    getProjectDetails,
    createProject,
    updateProject,
    addVolunteer,
    removeVolunteer,
    getVolunteeredProjects
} from '../models/projects.js';

// Import the categories model function
import { getCategoriesByProjectId } from '../models/categories.js';

// Import the organizations model function
import { getAllOrganizations } from '../models/organization-model.js';

// Project validation rules
const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .bail()
        .isLength({ min: 3, max: 200 })
        .withMessage('Title must be between 3 and 200 characters'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required')
        .bail()
        .isLength({ max: 999 })
        .withMessage('Description must be less than 1000 characters'),

    body('location')
        .trim()
        .notEmpty()
        .withMessage('Location is required')
        .bail()
        .isLength({ max: 199 })
        .withMessage('Location must be less than 200 characters'),

    body('date')
        .trim()
        .notEmpty()
        .withMessage('Date is required')
        .bail()
        .isISO8601()
        .withMessage('Date must be a valid date format'),

    body('organizationId')
        .trim()
        .notEmpty()
        .withMessage('Organization is required')
        .bail()
        .isInt()
        .withMessage('Organization must be a valid integer')

];

// Display all service projects
const showProjectsPage = async (req, res) => {
    const projects = await getAllProjects();
    const title = 'Service Projects';

    res.render('projects', { title, projects });
};


const showProjectDetailsPage = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        const projectDetails = await getProjectDetails(projectId);

        if (!projectDetails) {
            const error = new Error('Service project not found');
            error.status = 404;
            return next(error);
        }

        const categories = await getCategoriesByProjectId(projectId);

        let isVolunteer = false;

        // Check whether the logged-in user has volunteered
        if (req.session.user) {
            const userId = req.session.user.user_id;

            const volunteeredProjects =
                await getVolunteeredProjects(userId);

            isVolunteer = volunteeredProjects.some(
                project => project.project_id === Number(projectId)
            );
        }

        const title = 'Service Project Details';

        res.render('project', {
            title,
            projectDetails,
            categories,
            isVolunteer
        });
    } catch (error) {
        next(error);
    }
};

// Display the new service project form
const showNewProjectForm = async (req, res, next) => {
    try {
        const organizations = await getAllOrganizations();

        const title = 'Add New Service Project';

        res.render('new-project', {
            title,
            organizations
        });
    } catch (error) {
        next(error);
    }
};


 // Display the edit service project form
const showEditProjectForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        const projectDetails = await getProjectDetails(projectId);

        if (!projectDetails) {
            const error = new Error('Service project not found');
            error.status = 404;
            return next(error);
        }

        const organizations = await getAllOrganizations();

        const title = 'Edit Service Project';

        res.render('edit-project', {
            title,
            projectDetails,
            organizations
        });
    } catch (error) {
        next(error);
    }
};


 // Process the edit service project form
const processEditProjectForm = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect(`/edit-project/${req.params.id}`);
    }

    const projectId = req.params.id;

    const {
        title,
        description,
        location,
        date,
        organizationId
    } = req.body;

    try {
        const updatedRows = await updateProject(
            projectId,
            title,
            description,
            location,
            date,
            organizationId
        );

        if (updatedRows === 0) {
            const error = new Error('Service project not found');
            error.status = 404;
            return next(error);
        }

        req.flash(
            'success',
            'Service project updated successfully!'
        );

        res.redirect(`/project/${projectId}`);

    } catch (error) {
        console.error('Error updating service project:', error);
        next(error);
    }
};


// Process the new service project form
const processNewProjectForm = async (req, res) => {

    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    const {
        title,
        description,
        location,
        date,
        organizationId
    } = req.body;

    try {
        await createProject(
            title,
            description,
            location,
            date,
            organizationId
        );

        req.flash(
            'success',
            'New service project created successfully!'
        );

        res.redirect('/projects');

    } catch (error) {
        console.error('Error creating new project:', error);

        req.flash(
            'error',
            'There was an error creating the service project.'
        );

        res.redirect('/new-project');
    }
};


// =========================================
// W06: VOLUNTEER CONTROLLER FUNCTIONS
// =========================================

// Add the logged-in user as a project volunteer
const processAddVolunteer = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        await addVolunteer(userId, projectId);

        req.flash('success', 'You are now volunteering for this project!');

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error adding volunteer:', error);
        next(error);
    }
};

// Remove the logged-in user as a project volunteer
const processRemoveVolunteer = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        await removeVolunteer(userId, projectId);

        req.flash('success', 'You have removed yourself from this project.');

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error removing volunteer:', error);
        next(error);
    }
};



// Remove a volunteer from a project from the dashboard
const processRemoveVolunteerFromDashboard = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        await removeVolunteer(userId, projectId);

        req.flash('success', 'You have removed yourself from this project.');

        res.redirect('/dashboard');
    } catch (error) {
        console.error('Error removing volunteer from dashboard:', error);
        next(error);
    }
};

// Export controller functions
export {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    processAddVolunteer,
    processRemoveVolunteer,
    processRemoveVolunteerFromDashboard,
    projectValidation
};
