import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import path from "node:path";
import dotenv from "dotenv";
import swc from "unplugin-swc";
dotenv.config({ path: ".env" });

export default defineConfig({
    plugins: [preact(), swc.vite({ module: { type: "es6" } })],
    resolve: {
        // RESOURCES ALIAS
        alias: {
            "@": path.resolve(__dirname, "src", "services"),
            "~": path.resolve(__dirname, "src"),
        },
    },
    test: {
        environment: "jsdom", // o 'node' si no usas React
        globals: true,
        coverage: {
            provider: "v8", // usa @vitest/coverage-v8
            reporter: ["text", "json", "html"], // genera reporte en consola, JSON y HTML
            reportsDirectory: path.resolve(__dirname, "coverage"), // carpeta destino
            exclude: [
                "node_modules/",
                "dist/",
                "vite.config.ts",
                "**/*.e2e.test.ts",
            ],
        },
        setupFiles: "./src/config/test/setup-test.ts",
        include: ["**/*.test.ts"],
        exclude: [
            "**/*.e2e.test.ts",
            "node_modules/",
            "dist/",
            "vite.config.ts",
            "vitest.e2e.config.ts",
        ],
        alias: {
            "@": path.resolve(__dirname, "src", "services"),
            "~": path.resolve(__dirname, "src"),
        },
    },
});

// export default defineConfig({
//     plugins: [swc.vite()],
//     resolve: {
//         alias: {
//             "~": path.resolve(__dirname, "./src"),
//         },
//     },
// });
