
import { db } from './db.js';
import bcrypt from 'bcrypt';

// Register a new user
const createUser = async (name, email, passwordHash) => {
    const query = `
        INSERT INTO users (name, email, password_hash, role_id)
        VALUES ($1, $2, $3,
            (SELECT role_id FROM roles WHERE role_name = 'user')
        )
        RETURNING user_id
    `;

    const queryParams = [name, email, passwordHash];
    const result = await db.query(query, queryParams);

    return result.rows[0];
};

// Find a user by email, including their role
const findUserByEmail = async (email) => {
    const query = `
        SELECT
            u.user_id,
            u.name,
            u.email,
            u.password_hash,
            u.role_id,
            r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        WHERE u.email = $1
    `;

    const result = await db.query(query, [email]);

    if (result.rows.length === 0) {
        return null;
    }

    return result.rows[0];
};

// Verify password
const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

// Authenticate user
const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);

    if (!user) {
        return null;
    }

    const passwordMatch = await verifyPassword(
        password,
        user.password_hash
    );

    if (!passwordMatch) {
        return null;
    }

    // Never expose the password hash
    const { password_hash, ...userWithoutPassword } = user;

    return userWithoutPassword;
};

// Get all registered users and their roles
const getAllUsers = async () => {
    const query = `
        SELECT
            u.user_id,
            u.name,
            u.email,
            r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        ORDER BY u.user_id ASC
    `;

    const result = await db.query(query);

    return result.rows;
};

export {
    createUser,
    authenticateUser,
    getAllUsers
};
