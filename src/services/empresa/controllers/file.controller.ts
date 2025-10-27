import { FileService } from "../services/file.service";
import { object, string } from "@vigilio/valibot";
import { fileStoreDto, type FileStoreDto } from "../dtos/file.dto";
import type { FiltersPaginator } from "~/libs/server/helpers";
import { Pipe, Validator } from "~/libs/server/custom.decorator";
import { FileSchema } from "../schemas/file.schema";
import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query, Req } from "@nestjs/common";
import type { RequestVigilio } from "~/config/server/const";

@Controller("/file")
export class FileController {
    constructor(private readonly fileService: FileService) {}

    @Get("/")
    async index(@Query() filters: FiltersPaginator<FileSchema>) {
        const result = await this.fileService.index(filters);
        return result;
    }

    @Pipe(object({ id: string() }))
    @Get("/:id")
    async show(@Param("id") id: string) {
        const result = await this.fileService.show(id);
        return result;
    }

    @Validator(fileStoreDto)
    @HttpCode(201)
    @Post("/")
    async store(@Req() req: RequestVigilio, @Body() body: FileStoreDto) {
        const result = await this.fileService.store(req.user, body);
        return result;
    }

    @Pipe(
        object({
            id: string(),
        })
    )
    @Delete("/:id")
    async destroy(@Param("id") id: string) {
        const result = await this.fileService.destroy(id);
        return result;
    }
}
