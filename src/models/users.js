
import { db } from './db.js'
import bcrypt from 'bcrypt'

// Register a new user
const createUser = async (name, email, passwordHash) => {
    const query = `
        INSERT INTO users (name, email, password_hash, role_id)
        VALUES ($1, $2, $3,
            (SELECT role_id FROM roles WHERE role_name = 'user')
        )
        RETURNING user_id
    `

    const queryParams = [name, email, passwordHash]
    const result = await db.query(query, queryParams)

    return result.rows[0]
}

// Find a user by email
const findUserByEmail = async (email) => {
    const query = `
        SELECT user_id, name, email, password_hash, role_id
        FROM users
        WHERE email = $1
    `

    const queryParams = [email]
    const result = await db.query(query, queryParams)

    if (result.rows.length === 0) {
        return null
    }

    return result.rows[0]
}

// Verify password
const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash)
}

// Authenticate user
const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email)

    if (!user) {
        return null
    }

    const passwordMatch = await verifyPassword(
        password,
        user.password_hash
    )

    if (!passwordMatch) {
        return null
    }

    // Remove password hash before returning user
    const { password_hash, ...userWithoutPassword } = user

    return userWithoutPassword
}

// Display the user's dashboard
const showDashboard = (req, res) => {
    const user = req.session.user;

    res.render('dashboard', {
        title: 'Dashboard',
        name: user.name,
        email: user.email
    });
};

export {
    createUser,
    authenticateUser
}
