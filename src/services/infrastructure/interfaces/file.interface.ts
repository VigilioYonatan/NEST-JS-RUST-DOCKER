export interface IFileManager {
    saveFile(file: Express.Multer.File): Promise<string>;
    deleteFile(path: string): Promise<void>;
  }