export interface User {
    id: number;
    name: string;
    age: number;
    course: string;
    email: string | null;
    role: string;
}

export interface UserInput {
    name: string;
    age: number;
    course: string;
}

export interface RegisterInput {
    name: string;
    age: number;
    course: string;
    email: string;
    password: string;
}