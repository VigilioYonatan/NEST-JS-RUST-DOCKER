import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import {
    extensions,
    removeFile,
    uploadFiles,
    type UploadEntities,
    type UploadProperties,
} from "../consts/server/uploads.libs";
import type { File } from "formidable";
import { User } from "@/user/entities/user.entity";
import type { RequestVigilio } from "~/config/server/const";
import { Request } from "express";
import { USER_REPOSITORY } from "@/user/providers/user.provider";
import { FILE_REPOSITORY } from "@/empresa/providers/file.provider";
import { FileEntity } from "@/empresa/entities/file.entity";
import { validateUpload, ValidationProps } from "@vigilio/express-core/helpers";
import { Cache, CACHE_MANAGER } from "@nestjs/cache-manager";

@Injectable()
export class UploadService {
    constructor(
        @Inject(USER_REPOSITORY)
        private readonly userRepository: typeof User,
        @Inject(FILE_REPOSITORY)
        private readonly fileRepository: typeof FileEntity,
        @Inject(CACHE_MANAGER) private readonly cacheManager: Cache
    ) {}
    async store(props: {
        req: Request;
        entity: UploadEntities;
        property: UploadProperties;
    }) {
        const { entity, property } = props;
        const { files, filesName } = props.req as Request & {
            files: File[];
            filesName: string;
            // user: UserAuth;
        };
        let qualities = {} as { qualities: number[] | null; directory: string };
        const name = filesName;

        switch (entity) {
            case "user": {
                if (property === "photo") {
                    qualities = await this.customUpload(
                        files,
                        { maxFiles: 1, required: true },
                        [100, 500]
                    );
                }
                break;
            }
            case "file": {
                if (property === "file") {
                    qualities = await this.customUpload(
                        files,
                        {
                            maxFiles: 1,
                            required: true,
                            typeFile: {
                                value: Object.values(extensions).flat(),
                            },
                        },
                        null
                    );
                }
                break;
            }

            default: {
                throw new BadRequestException(
                    "Error server, comunicarse con desarrollador"
                );
            }
        }

        const responseFile = await uploadFiles({
            files,
            entity: entity as UploadEntities,
            name,
            ...qualities,
        });

        return {
            success: true,
            files: responseFile,
        };
    }
    async update(props: {
        req: Request;
        id: string;
        entity: UploadEntities;
        property: UploadProperties;
    }) {
        const { entity, property, id } = props;
        const { files, user } = props.req as RequestVigilio & {
            files: File[];
            filesName: string;
            // user: UserAuth;
        };
        let entidad: null | unknown = null;
        switch (entity) {
            case "user": {
                const usuario = await this.userRepository.findByPk(id, {
                    raw: true,
                    attributes: ["id", "photo"],
                });
                if (!usuario) {
                    throw new BadRequestException("User no encontrado");
                }
                if (
                    user.id !== usuario.id &&
                    !["super-admin", "academico"].includes(user.role)
                ) {
                    throw new BadRequestException(
                        "No tienes permisos para actualizar la foto de perfil"
                    );
                }
                entidad = User;
                if (property === "photo" && user.photo) {
                    await removeFile(user.photo);
                }
                this.cacheManager.del(`user:${user.id}`);
                break;
            }

            case "file": {
                const file = await this.fileRepository.findByPk(id, {
                    raw: true,
                    attributes: ["id", "file", "history"],
                });
                if (!file) {
                    throw new BadRequestException("Archivo no encontrado");
                }
                await fileHistory(file);
                entidad = FileEntity;
                break;
            }

            default: {
                throw new BadRequestException(
                    "Error server, comunicarse con desarrollador"
                );
            }
        }
        let filesFoto: unknown | null = null;

        if (files) {
            const { files: responseFile } = await this.store({
                req: props.req,
                entity,
                property,
            });
            filesFoto = responseFile;
        }

        /*
        type here is so difficult but  i know that you understand me
        */
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
        await (entidad as any).update(
            {
                [property]: filesFoto,
            },
            { where: { id } }
        );

        return {
            success: true,
            files: filesFoto,
        };
    }
    async customUpload(
        files: File[],
        validation: ValidationProps,
        qualities: number[] | null,
        directory = "/files"
    ) {
        try {
            await validateUpload(files, validation);
            return { qualities, directory };
        } catch (error) {
            throw new BadRequestException(error as string);
        }
    }
}
