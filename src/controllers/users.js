import { getVolunteeredProjects } from '../models/projects.js';

import bcrypt from 'bcrypt';
import {
    createUser,
    authenticateUser,
    getAllUsers
} from '../models/users.js';

// Display the registration form
const showRegisterForm = (req, res) => {
    res.render('register', {
        title: 'Register'
    });
};

// Process the registration form
const processRegisterForm = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        if (!name || !email || !password) {
            return res.status(400).render('register', {
                title: 'Register',
                error: 'Please complete all fields.'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await createUser(name, email, passwordHash);
        return res.redirect('/');
    } catch (error) {
        console.error('Error registering user:', error);

        if (error.code === '23505') {
            return res.status(409).render('register', {
                title: 'Register',
                error: 'This email address is already registered.'
            });
        }

        return res.status(500).render('register', {
            title: 'Register',
            error: 'An error occurred during registration. Please try again.'
        });
    }
};

// Display the login form
const showLoginForm = (req, res) => {
    res.render('login', {
        title: 'Login'
    });
};

// Process the login form
const processLoginForm = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await authenticateUser(email, password);

        if (user) {
            req.session.user = user;
            req.flash('success', 'Login successful!');

            if (res.locals.NODE_ENV === 'development') {
                console.log('User logged in:', user);
            }

            return res.redirect('/dashboard');
        }

        req.flash('error', 'Invalid email or password.');
        return res.redirect('/login');
    } catch (error) {
        console.error('Error during login:', error);
        req.flash('error', 'An error occurred during login. Please try again.');
        return res.redirect('/login');
    }
};

// Process logout
const processLogout = (req, res, next) => {
    if (!req.session) return res.redirect('/login');

    req.session.destroy((error) => {
        if (error) return next(error);
        return res.redirect('/login?logout=success');
    });
};

// Protect routes from users who are not logged in
const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'You must be logged in to access that page.');
        return res.redirect('/login');
    }

    next();
};

// Protect routes based on user role
const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            req.flash('error', 'You must be logged in to access that page.');
            return res.redirect('/login');
        }

        if (req.session.user.role_name !== role) {
            req.flash('error', 'You do not have permission to access that page.');
            return res.redirect('/dashboard');
        }

        next();
    };
};


// Display the user's dashboard
const showDashboard = async (req, res, next) => {
    try {
        const user = req.session.user;

        // Get all projects the user has volunteered for
        const volunteeredProjects =
            await getVolunteeredProjects(user.user_id);

        res.render('dashboard', {
            title: 'Dashboard',
            name: user.name,
            email: user.email,
            role: user.role_name,
            isAdmin: user.role_name === 'admin',
            volunteeredProjects
        });
    } catch (error) {
        console.error('Error loading dashboard:', error);
        next(error);
    }
};

// Display all registered users (admin only)
const showUsers = async (req, res, next) => {
    try {
        const users = await getAllUsers();

        res.render('users', {
            title: 'Registered Users',
            users
        });
    } catch (error) {
        console.error('Error retrieving users:', error);
        next(error);
    }
};

export {
    showRegisterForm,
    processRegisterForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsers
};
