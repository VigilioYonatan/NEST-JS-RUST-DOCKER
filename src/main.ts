// import { NestExpressApplication } from "@nestjs/platform-express";
// import { NestFactory } from "@nestjs/core";
// import { Logger } from "nestjs-pino";
// import { AppModule } from "./services/app.module";
// import { client } from "@vigilio/express-core/client";
// import enviroments, {
//     validateEnvironments,
// } from "./config/server/environments.config";

// async function bootstrap() {
//     const app = await NestFactory.create<NestExpressApplication>(AppModule, {
//         bufferLogs: true,
//     });
//     app.use(client({ file: "pages/main.tsx" }));

//     // app.setGlobalPrefix("api");
//     app.useLogger(app.get(Logger));
//     await app.listen(enviroments().PORT);
//     console.log(`Corriendo en puerto ${enviroments().PORT}`);
// }
// validateEnvironments();
// bootstrap();

import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
} from "@aws-sdk/client-s3";

export const s3 = new S3Client({
    region: "us-east-1",
    endpoint: "http://212.47.64.14:9000", // Si tu app está en el mismo network
    forcePathStyle: true, // Necesario para MinIO
    credentials: {
        accessKeyId: "admin",
        secretAccessKey: "admin123",
    },
});

// Subir archivo
export async function uploadFile() {
    const command = new PutObjectCommand({
        Bucket: "dokploy-bucket",
        Key: "test.txt",
        Body: "Hola desde Node + MinIO 🚀",
    });

    await s3.send(command);
    console.log("✅ Archivo subido con éxito");
}

// Leer archivo
export async function getFile() {
    const command = new GetObjectCommand({
        Bucket: "dokploy-bucket",
        Key: "test.txt",
    });

    const data = await s3.send(command);
    console.log("📦 Contenido recibido:", data);
}
console.log("hola mundo");

uploadFile();
