import { body, validationResult } from 'express-validator';

// Import the categories model functions
import {
    getAllCategories,
    getCategoryById,
    getProjectsByCategoryId,
    getCategoriesByProjectId,
    updateCategoryAssignments,
    createCategory,
    updateCategory
} from '../models/categories.js';

// Import project model function
import { getProjectDetails } from '../models/projects.js';

// Category validation rules
const categoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required')
        .bail()
        .isLength({ min: 3, max: 100 })
        .withMessage('Category name must be between 3 and 100 characters')
];


// Validate category assignment form
const assignmentValidation = [
    body('categoryIds')
        .optional()
        .customSanitizer(value =>
            Array.isArray(value) ? value : [value]
        )
        .custom(value =>
            value.every(id => /^\d+$/.test(id))
        )
        .withMessage('Invalid category selection')
];


// Display all categories
const showCategoriesPage = async (req, res) => {
    const categories = await getAllCategories();
    const title = 'Service Categories';

    res.render('categories', { title, categories });
};


// Display the new category form
const showNewCategoryForm = (req, res) => {
    const title = 'Add New Category';

    res.render('new-category', { title });
};


// Process the new category form
const processNewCategoryForm = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-category');
    }

    const { name } = req.body;

    try {
        await createCategory(name);

        req.flash('success', 'New category created successfully!');

        res.redirect('/categories');

    } catch (error) {
        console.error('Error creating category:', error);
        next(error);
    }
};


// Display the edit category form
const showEditCategoryForm = async (req, res, next) => {
    try {
        const categoryId = req.params.id;

        const categoryDetails = await getCategoryById(categoryId);

        if (!categoryDetails) {
            const error = new Error('Category not found');
            error.status = 404;
            return next(error);
        }

        const title = 'Edit Category';

        res.render('edit-category', {
            title,
            categoryDetails
        });

    } catch (error) {
        next(error);
    }
};


// Display details for one category
const showCategoryDetailsPage = async (req, res, next) => {
    try {
        const categoryId = req.params.id;

        // Retrieve the category details
        const categoryDetails = await getCategoryById(categoryId);

        // Handle a category that does not exist
        if (!categoryDetails) {
            const error = new Error('Category not found');
            error.status = 404;
            return next(error);
        }

        // Retrieve all projects belonging to this category
        const projects = await getProjectsByCategoryId(categoryId);

        const title = 'Category Details';

        res.render('category', {
            title,
            categoryDetails,
            projects
        });
    } catch (error) {
        next(error);
    }
};

// Display the form for assigning categories to a project
const showAssignCategoriesForm = async (req, res, next) => {
    try {
        const projectId = req.params.projectId;

        // Retrieve project details
        const projectDetails = await getProjectDetails(projectId);

        // Handle a project that does not exist
        if (!projectDetails) {
            const error = new Error('Service project not found');
            error.status = 404;
            return next(error);
        }

        // Retrieve all available categories
        const categories = await getAllCategories();

        // Retrieve categories already assigned to this project
        const assignedCategories = await getCategoriesByProjectId(projectId);

        const title = 'Assign Categories to Project';

        res.render('assign-categories', {
            title,
            projectId,
            projectDetails,
            categories,
            assignedCategories
        });
    } catch (error) {
        next(error);
    }
};


// Process the edit category form
const processEditCategoryForm = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect(`/edit-category/${req.params.id}`);
    }

    const categoryId = req.params.id;
    const { name } = req.body;

    try {
        const updatedRows = await updateCategory(categoryId, name);

        if (updatedRows === 0) {
            const error = new Error('Category not found');
            error.status = 404;
            return next(error);
        }

        req.flash('success', 'Category updated successfully!');

        res.redirect(`/category/${categoryId}`);

    } catch (error) {
        console.error('Error updating category:', error);
        next(error);
    }
};


// Process the category assignment form
const processAssignCategoriesForm = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect(
            `/project/${req.params.projectId}/assign-categories`
        );
    }

    try {
        const projectId = req.params.projectId;

// Get selected category IDs from the form
const selectedCategoryIds = req.body.categoryIds || [];

        // Ensure category IDs are always stored in an array
        const categoryIdsArray = Array.isArray(selectedCategoryIds)
            ? selectedCategoryIds
            : [selectedCategoryIds];

        // Update the project's category assignments
        await updateCategoryAssignments(projectId, categoryIdsArray);

        // Display a success message
        req.flash('success', 'Categories updated successfully.');

        // Return to the project details page
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

// Export all controller functions
export {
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
};