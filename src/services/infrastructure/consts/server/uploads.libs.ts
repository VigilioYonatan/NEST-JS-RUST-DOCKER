/** entities  */
export type UploadEntities = "user" | "file";
export const UPLOAD_ENTITES: UploadEntities[] = ["user", "file"];

/**** properties about entities *****/
export type UploadProperties = "photo" | "file";
export const UPLOADS_PROPERTIES: UploadProperties[] = ["photo", "file"];

export const EXTENSIONS: Record<
    "video" | "image" | "document" | "compressed" | "audio",
    string[]
> = {
    video: [
        "video/mp4",
        "video/x-msvideo",
        "video/webm",
        "video/mpeg",
        "video/3gpp",
    ],
    audio: ["audio/mpeg", "audio/wav", "audio/aac", "audio/flac", "audio/ogg"],
    compressed: [
        "application/zip",
        "application/x-rar-compressed",
        "application/x-7z-compressed",
        "application/x-tar",
        "application/gzip",
        "application/x-bzip2",
        "application/x-xz",
        "application/x-iso9660-image",
        "application/java-archive",
        "application/gzip",
    ],
    image: [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/svg+xml",
        "image/webp",
    ],
    document: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-powerpoint",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "text/plain",
        "application/rtf",
        "application/vnd.oasis.opendocument.text",
        "application/vnd.oasis.opendocument.spreadsheet",
        "application/vnd.oasis.opendocument.presentation",
        "text/csv",
    ],
};
