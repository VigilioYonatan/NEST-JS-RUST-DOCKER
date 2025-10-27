import { array, Input, number, object, string } from "@vigilio/valibot";
import { timestampsObject } from "~/libs";
import { UserCreated } from "@/user/schemas/user.schema";
import { filesSchema } from "@/infrastructure/schemas/upload.schema";

export const fileSchema = object({
    id: number(),
    name: string(),
    file: array(filesSchema()),
    user_id: number(),
    history: array(string()),
    ...timestampsObject.entries,
});
export type FileSchema = Input<typeof fileSchema>;
export type FileSchemaFromServer = Input<typeof fileSchema> & {
    user: UserCreated;
};
export type FileSchemaToClient = Pick<FileSchema, "id" | "name" | "file">;
