import pool from "../config/db";
import { User, UserInput } from "../types/userTypes";

export async function fetchAllUsers(): Promise<User[]> {
    const result = await pool.query<User>(
        "SELECT * FROM users ORDER BY id"
    );

    return result.rows;
}

export async function fetchUserById(id: number): Promise<User | null> {
    const result = await pool.query<User>(
        "SELECT * FROM users WHERE id = $1",
        [id]
    );

    return result.rows[0] ?? null;
}

export async function createUser(user: UserInput): Promise<User> {
    const { name, age, course } = user;

    const result = await pool.query<User>(
        `INSERT INTO users (name, age, course)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name, age, course]
    );

    return result.rows[0];
}

export async function updateUser(
    id: number,
    user: UserInput
): Promise<User | null> {
    const { name, age, course } = user;

    const result = await pool.query<User>(
        `UPDATE users
         SET name = $1, age = $2, course = $3
         WHERE id = $4
         RETURNING *`,
        [name, age, course, id]
    );

    return result.rows[0] ?? null;
}

export async function deleteUser(id: number): Promise<boolean> {
    const result = await pool.query(
        "DELETE FROM users WHERE id = $1",
        [id]
    );

    return (result.rowCount ?? 0) > 0;
}