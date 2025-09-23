const request = require("supertest");
const fs = require("fs");
const path = require("path");
const { app, server } = require("./index");

describe("POST /upload", () => {
    it("deve fazer upload de um arquivo", async () => {
        const filePath = path.join(__dirname, "mock.txt");
        fs.writeFileSync(filePath, "conteúdo de teste");

        const res = await request(app)
            .post("/upload")
            .attach("file", filePath);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("message", "Upload concluído");
        expect(res.body).toHaveProperty("file", "mock.txt");

        fs.unlinkSync(filePath);
    });
    afterAll(done => {
        server.close(done);
    });
});
