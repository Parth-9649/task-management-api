export const swaggerDocument = {
    openapi: "3.0.0",

    info: {
        title: "Task Management API",
        version: "1.0.0",
        description:
            "RESTful Task Management API built with Express, TypeScript, PostgreSQL, and Prisma."
    },

    servers: [
        {
            url: "http://localhost:3000",
            description: "Local development server"
        }
    ],

    tags: [
        { name: "Health", description: "API health check" },
        { name: "Authentication", description: "User registration and login" },
        { name: "Users", description: "Admin-only user management" },
        { name: "Tasks", description: "Authenticated task management" }
    ],

    paths: {
        "/": {
            get: {
                tags: ["Health"],
                summary: "Check API health",
                responses: {
                    "200": {
                        description: "API is running"
                    }
                }
            }
        },

        "/api/auth/register": {
            post: {
                tags: ["Authentication"],
                summary: "Register a new user",

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/RegisterInput"
                            }
                        }
                    }
                },

                responses: {
                    "201": {
                        description: "User registered successfully"
                    },
                    "400": {
                        description: "Invalid input"
                    },
                    "409": {
                        description: "Email already registered"
                    }
                }
            }
        },

        "/api/auth/login": {
            post: {
                tags: ["Authentication"],
                summary: "Login and obtain JWT token",

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/LoginInput"
                            }
                        }
                    }
                },

                responses: {
                    "200": {
                        description: "Login successful"
                    },
                    "401": {
                        description: "Invalid email or password"
                    }
                }
            }
        },

        "/api/users": {
            get: {
                tags: ["Users"],
                summary: "Get all users",
                security: [{ bearerAuth: [] }],

                responses: {
                    "200": {
                        description: "Users retrieved successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        $ref: "#/components/schemas/User"
                                    }
                                }
                            }
                        }
                    },
                    "401": {
                        description: "Authentication required"
                    },
                    "403": {
                        description: "Admin access required"
                    }
                }
            },

            post: {
                tags: ["Users"],
                summary: "Create a user",
                security: [{ bearerAuth: [] }],

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/UserInput"
                            }
                        }
                    }
                },

                responses: {
                    "201": {
                        description: "User created successfully"
                    },
                    "400": {
                        description: "Invalid user data"
                    },
                    "401": {
                        description: "Authentication required"
                    },
                    "403": {
                        description: "Admin access required"
                    }
                }
            }
        },

        "/api/users/{id}": {
            get: {
                tags: ["Users"],
                summary: "Get user by ID",
                security: [{ bearerAuth: [] }],

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer", minimum: 1 }
                    }
                ],

                responses: {
                    "200": {
                        description: "User retrieved successfully"
                    },
                    "400": {
                        description: "Invalid user ID"
                    },
                    "401": {
                        description: "Authentication required"
                    },
                    "403": {
                        description: "Admin access required"
                    },
                    "404": {
                        description: "User not found"
                    }
                }
            },

            put: {
                tags: ["Users"],
                summary: "Update user by ID",
                security: [{ bearerAuth: [] }],

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer", minimum: 1 }
                    }
                ],

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/UserInput"
                            }
                        }
                    }
                },

                responses: {
                    "200": {
                        description: "User updated successfully"
                    },
                    "400": {
                        description: "Invalid user data or ID"
                    },
                    "401": {
                        description: "Authentication required"
                    },
                    "403": {
                        description: "Admin access required"
                    },
                    "404": {
                        description: "User not found"
                    }
                }
            },

            delete: {
                tags: ["Users"],
                summary: "Delete user by ID",
                security: [{ bearerAuth: [] }],

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer", minimum: 1 }
                    }
                ],

                responses: {
                    "200": {
                        description: "User deleted successfully"
                    },
                    "400": {
                        description: "Invalid user ID"
                    },
                    "401": {
                        description: "Authentication required"
                    },
                    "403": {
                        description: "Admin access required"
                    },
                    "404": {
                        description: "User not found"
                    }
                }
            }
        },

        "/api/tasks": {
            post: {
                tags: ["Tasks"],
                summary: "Create a task",
                security: [{ bearerAuth: [] }],

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/CreateTaskInput"
                            }
                        }
                    }
                },

                responses: {
                    "201": {
                        description: "Task created successfully"
                    },
                    "400": {
                        description: "Invalid task data"
                    },
                    "401": {
                        description: "Authentication required"
                    }
                }
            },

            get: {
                tags: ["Tasks"],
                summary: "Get authenticated user's tasks",
                security: [{ bearerAuth: [] }],

                responses: {
                    "200": {
                        description: "Tasks retrieved successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean" },
                                        data: {
                                            type: "array",
                                            items: {
                                                $ref: "#/components/schemas/Task"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    "401": {
                        description: "Authentication required"
                    }
                }
            }
        },

        "/api/tasks/{id}": {
            put: {
                tags: ["Tasks"],
                summary: "Update a task",
                security: [{ bearerAuth: [] }],

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer", minimum: 1 }
                    }
                ],

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/UpdateTaskInput"
                            }
                        }
                    }
                },

                responses: {
                    "200": {
                        description: "Task updated successfully"
                    },
                    "400": {
                        description: "Invalid task data or ID"
                    },
                    "401": {
                        description: "Authentication required"
                    },
                    "404": {
                        description: "Task not found"
                    }
                }
            },

            delete: {
                tags: ["Tasks"],
                summary: "Delete a task",
                security: [{ bearerAuth: [] }],

                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "integer", minimum: 1 }
                    }
                ],

                responses: {
                    "200": {
                        description: "Task deleted successfully"
                    },
                    "401": {
                        description: "Authentication required"
                    },
                    "404": {
                        description: "Task not found"
                    }
                }
            }
        }
    },

    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
                description: "Enter your JWT token"
            }
        },

        schemas: {
            RegisterInput: {
                type: "object",
                required: ["name", "age", "course", "email", "password"],
                properties: {
                    name: { type: "string", minLength: 2, maxLength: 100 },
                    age: { type: "integer", minimum: 16, maximum: 100 },
                    course: { type: "string", minLength: 2, maxLength: 100 },
                    email: { type: "string", format: "email" },
                    password: { type: "string", minLength: 8, maxLength: 100 }
                },
                additionalProperties: false
            },

            LoginInput: {
                type: "object",
                required: ["email", "password"],
                properties: {
                    email: { type: "string", format: "email" },
                    password: { type: "string", minLength: 1 }
                },
                additionalProperties: false
            },

            UserInput: {
                type: "object",
                required: ["name", "age", "course"],
                properties: {
                    name: { type: "string" },
                    age: { type: "integer" },
                    course: { type: "string" }
                }
            },

            User: {
                type: "object",
                properties: {
                    id: { type: "integer" },
                    name: { type: "string" },
                    age: { type: "integer" },
                    course: { type: "string" },
                    email: { type: "string", nullable: true },
                    role: { type: "string" }
                }
            },

            CreateTaskInput: {
                type: "object",
                required: ["title"],
                properties: {
                    title: { type: "string", minLength: 1, maxLength: 255 },
                    description: { type: "string", maxLength: 2000 }
                },
                additionalProperties: false
            },

            UpdateTaskInput: {
                type: "object",
                minProperties: 1,
                properties: {
                    title: { type: "string", minLength: 1, maxLength: 255 },
                    description: { type: "string", maxLength: 2000 },
                    completed: { type: "boolean" }
                },
                additionalProperties: false
            },

            Task: {
                type: "object",
                properties: {
                    id: { type: "integer" },
                    title: { type: "string" },
                    description: { type: "string", nullable: true },
                    completed: { type: "boolean" },
                    userId: { type: "integer" },
                    createdAt: { type: "string", format: "date-time" },
                    updatedAt: { type: "string", format: "date-time" }
                }
            }
        }
    }
};