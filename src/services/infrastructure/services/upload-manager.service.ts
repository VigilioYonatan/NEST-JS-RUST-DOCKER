import { Injectable } from "@nestjs/common";
import { type File as FileFormidable } from "formidable";
import { FilesSchema } from "../schemas/upload.schema";
import fs from "node:fs";
import { slugify } from "~/libs";
import sharp from "sharp";
import path from "node:path";
import type { UploadEntities } from "../consts/server/uploads.libs";

interface uploadFilesProps {
    files: FileFormidable[];
    name?: string;
    entity: UploadEntities;
    qualities: number[] | null;
    directory?: string;
}
@Injectable()
export class UploadManagerService {
    async uploadFiles({
        files,
        entity,
        name,
        qualities,
        directory = "/files",
    }: uploadFilesProps) {
        let filesNames: FilesSchema[] = [];
        // const dirEmpresa = pathUpload();
        const dir = `${dirEmpresa}/${directory}`;
        const dirEntity = `${dir}/${entity}`;
        const dirEmpresaExists = await this.fileExists(dirEmpresa);
        const dirExists = await this.fileExists(dir);
        const dirEntityExists = await this.fileExists(dirEntity);
        if (!dirEmpresaExists) {
            await fs.promises.mkdir(dirEmpresa);
            // biome-ignore lint/suspicious/noConsoleLog: <explanation>
            console.log("Creado directorio correctamente");
        }
        if (!dirExists) {
            await fs.promises.mkdir(dir);
            // biome-ignore lint/suspicious/noConsoleLog: <explanation>
            console.log("Creado directorio correctamente");
        }
        if (!dirEntityExists) {
            await fs.promises.mkdir(dirEntity);
            // biome-ignore lint/suspicious/noConsoleLog: <explanation>
            console.log("Creado directorio correctamente");
        }
        const fileArray = Array.isArray(files) ? files : [files]; // Ensure it's an array of files

        for await (const file of fileArray) {
            if (qualities && file.mimetype?.startsWith("image")) {
                for await (const quality of qualities) {
                    const fileName = `${
                        name ? slugify(name) : crypto.randomUUID()
                    }x${quality}.${Date.now().toString(32).substring(4)}.webp`;
                    filesNames = [
                        ...filesNames,
                        {
                            file: `${directory.slice(1)}/${entity}/${fileName}`,
                            dimension: quality,
                            name:
                                file.originalFilename ||
                                `unknown.${file.originalFilename
                                    ?.split(".")
                                    .at(-1)}`,
                            size: file.size,
                        },
                    ];
                    await sharp(file.filepath)
                        .resize(quality)
                        .webp({ quality: 80 })
                        .toFile(path.resolve(dirEntity, fileName));
                }
            } else {
                const ext = file.originalFilename?.split(".").at(-1);
                const fileName = `${
                    name ? slugify(name) : crypto.randomUUID()
                }.${Date.now().toString(32).substring(4)}.${ext}`;

                await fs.promises.chmod(dirEntity, 0o755);
                const fileexist = path.resolve(dirEntity, fileName);

                await this.optimizedMove(file.filepath, fileexist);

                filesNames = [
                    ...filesNames,
                    {
                        file: `${directory.slice(1)}/${entity}/${fileName}`,
                        name:
                            file.originalFilename ||
                            `unknown.${file.originalFilename?.split(".").at(-1)}`,
                        size: file.size,
                    },
                ];
            }
        }

        return filesNames;
    }

    async fileExists(path: string) {
        try {
            await fs.promises.access(path);
            return true;
        } catch {
            return false;
        }
    }
    async removeFile(files: FilesSchema[]) {
        try {
            for (const file of files) {
                const image = `${pathUpload()}/${file.file}`;
                if (await this.fileExists(image)) {
                    await fs.promises.unlink(image);
                }
            }
        } catch (error) {
            // logger.error((error as Error).message);
        }
    }

    async optimizedMove(oldPath: string, newPath: string) {
        try {
            // Try the efficient rename first
            await fs.promises.rename(oldPath, newPath);
        } catch (error) {
            if ((error as { code: string }).code === "EXDEV") {
                // Fall back to copy+delete if cross-device
                await fs.promises.copyFile(oldPath, newPath);
                await fs.promises.unlink(oldPath);
            } else {
                throw error;
            }
        }
    }
}
