import { File } from "formidable";
import type { Request } from "express";
import type {
    UploadEntities,
    UploadProperties,
} from "../consts/server/uploads.libs";
import { UploadService } from "../services/upload.service";
import { Controller, Param, Post, Req } from "@nestjs/common";

@Controller("/upload")
export class UploadController {
    constructor(private readonly uploadService: UploadService) {}

    // @JWTAuthUpload([])
    // @Upload()
    @Post("/:entity/:property")
    async store(
        @Param("entity")
        entity: UploadEntities,
        @Param("property") property: UploadProperties,
        @Req() req: Request & { files: File[]; filesName?: string }
    ) {
        const result = await this.uploadService.store({
            req,
            property,
            entity,
        });
        return result;
    }

    // @JWTAuth()
    // @Pipe(uploadUpdatePipe)
    // @Upload()
    @Post("/:entity/:property/:id")
    async update(
        @Param("entity") entity: UploadEntities,
        @Param("id") id: string,
        @Param("property") property: UploadProperties,
        @Req() req: Request & { files: File[]; filesName?: string }
    ) {
        const result = await this.uploadService.update({
            req,
            id,
            property,
            entity,
        });
        return result;
    }
}
