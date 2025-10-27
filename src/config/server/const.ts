import path from "node:path";
import enviroments from "./environments.config";
import type { Request } from "express";
import type { UserAuth } from "@/user/schemas/user.schema";

export const dirMode =
    enviroments().NODE_ENV === "production"
        ? path.resolve(__dirname, "..", "..", "..")
        : path.resolve(__dirname, "..", "..", "..");

export const BASE_URL = () => enviroments().VITE_URL;

export const IP_CEAR = "170.0.234.103";
export const academicNumero = "986605219";
export const academicEmail = "area-academico@cearlatinoamericano.edu.pe";

// req global mas atributos
export interface RequestVigilio extends Request {
    user: UserAuth;
}
