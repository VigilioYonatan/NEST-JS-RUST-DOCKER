import { Module } from "@nestjs/common";
import { WebModule } from "./web/modules/web.module";
import { LoggerModule } from "nestjs-pino";
import enviroments from "~/config/server/environments.config";
import { AppConfigModule } from "./infrastructure/modules/config.module";
import { DatabaseModule } from "./infrastructure/modules/database.module";

@Module({
    imports: [
        AppConfigModule,
        LoggerModule.forRoot({
            pinoHttp: {
                transport:
                    enviroments().NODE_ENV === "development"
                        ? {
                              target: "pino-pretty",
                              options: {
                                  colorize: true,
                                  translateTime: "HH:MM:ss Z",
                                  singleLine: true,
                                  ignore: "pid,hostname",
                                  messageFormat: "[{context}] {msg}",
                              },
                          }
                        : undefined,
            },
        }),
        DatabaseModule,
        WebModule,
    ],
})
export class AppModule {}
