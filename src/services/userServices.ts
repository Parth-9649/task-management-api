import { User, UserInput } from "../types/userTypes";
import prisma from "../config/prisma";

const safeUserSelect = {
    id: true,
    name: true,
    age: true,
    course: true,
    email: true,
    role: true
};

export async function fetchAllUsers(): Promise<User[]> {
    return prisma.user.findMany({
        select: safeUserSelect,
        orderBy: {
            id: "asc"
        }
    });
}

export async function fetchUserById(id: number): Promise<User | null> {
    return prisma.user.findUnique({
        where: { id },
        select: safeUserSelect
    });
}

export async function createUser(user: UserInput): Promise<User> {
    const { name, age, course } = user;

    return prisma.user.create({
        data: {
            name,
            age,
            course
        },
        select: safeUserSelect
    });
}

export async function updateUser(
    id: number,
    user: UserInput
): Promise<User | null> {
    const { name, age, course } = user;

    const existingUser = await prisma.user.findUnique({
        where: { id },
        select: { id: true }
    });

    if (!existingUser) {
        return null;
    }

    return prisma.user.update({
        where: { id },
        data: {
            name,
            age,
            course
        },
        select: safeUserSelect
    });
}

export async function deleteUser(id: number): Promise<boolean> {
    const result = await prisma.user.deleteMany({
        where: { id }
    });

    return result.count > 0;
}