import app from "./app";
import prisma from "./config/prisma";

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

let isShuttingDown = false;

async function gracefulShutdown(signal: string) {
    if (isShuttingDown) return;

    isShuttingDown = true;
    console.log(`${signal} received. Shutting down server...`);

    server.close(async (error) => {
        if (error) {
            console.error("Error closing HTTP server:", error);
        }

        try {
            await prisma.$disconnect();
            console.log("Database connection closed.");
        } catch (disconnectError) {
            console.error("Error disconnecting Prisma:", disconnectError);
            process.exitCode = 1;
        }

        if (error) {
            process.exitCode = 1;
        }
    });
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));