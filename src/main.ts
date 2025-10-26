import { NestExpressApplication } from "@nestjs/platform-express";
import { NestFactory } from "@nestjs/core";
import { Logger } from "nestjs-pino";
import { AppModule } from "./services/app.module";
import { client } from "@vigilio/express-core/client";
import enviroments, {
    validateEnvironments,
} from "./config/server/environments.config";

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule, {
        bufferLogs: true,
    });
    app.use(client({ file: "pages/main.tsx" }));

    // app.setGlobalPrefix("api");
    app.useLogger(app.get(Logger));
    await app.listen(enviroments().PORT);
    console.log(`Corriendo en puerto ${enviroments().PORT}`);
}
validateEnvironments();
bootstrap();
