import {
    showRegisterForm,
    processRegisterForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsers
} from './controllers/users.js';

import express from 'express';

import { showHomePage } from './controllers/index.js';

import {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm,
    organizationValidation
} from './controllers/organizations.js';

import {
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
} from './controllers/projects.js';

import {
    showCategoriesPage,
    showCategoryDetailsPage,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    categoryValidation,
    assignmentValidation
} from './controllers/categories.js';

const router = express.Router();

router.get('/', showHomePage);

router.get('/organizations', showOrganizationsPage);
router.get('/organization/:id', showOrganizationDetailsPage);

// Edit organization routes
router.get('/edit-organization/:id', showEditOrganizationForm);

router.post(
    '/edit-organization/:id',
    organizationValidation,
    processEditOrganizationForm
);

// New organization routes
router.get('/new-organization', showNewOrganizationForm);

router.post(
    '/new-organization',
    organizationValidation,
    processNewOrganizationForm
);

// Service project routes
router.get('/projects', showProjectsPage);
router.get('/project/:id', showProjectDetailsPage);

// W06: Volunteer routes (logged-in users only)
router.post(
    '/project/:id/volunteer',
    requireLogin,
    processAddVolunteer
);

router.post(
    '/project/:id/remove-volunteer',
    requireLogin,
    processRemoveVolunteer
);

// Create category routes
router.get('/new-category', showNewCategoryForm);

router.post(
    '/new-category',
    categoryValidation,
    processNewCategoryForm
);

// Edit category routes
router.get('/edit-category/:id', showEditCategoryForm);

router.post(
    '/edit-category/:id',
    categoryValidation,
    processEditCategoryForm
);


// New service project routes
router.get('/new-project', showNewProjectForm);
router.post(
    '/new-project',
    projectValidation,
    processNewProjectForm
);

// Edit service project routes
router.get('/edit-project/:id', showEditProjectForm);

router.post(
    '/edit-project/:id',
    projectValidation,
    processEditProjectForm
);

// Category routes
router.get('/categories', showCategoriesPage);
router.get('/category/:id', showCategoryDetailsPage);

// Assign categories to a project
router.get(
    '/project/:projectId/assign-categories',
    showAssignCategoriesForm
);

router.post(
    '/project/:projectId/assign-categories',
    assignmentValidation,
    processAssignCategoriesForm
);

// User registration routes
router.get('/register', showRegisterForm);
router.post('/register', processRegisterForm);

// User login routes
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout);

// Protected dashboard route
router.get('/dashboard', requireLogin, showDashboard);

// Remove volunteered project from dashboard
router.post(
    '/dashboard/project/:id/remove-volunteer',
    requireLogin,
    processRemoveVolunteerFromDashboard
);

// Admin-only registered users route
router.get('/users', requireLogin, requireRole('admin'), showUsers);



export default router;
