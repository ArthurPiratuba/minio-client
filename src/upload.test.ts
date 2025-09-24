import { S3Client, CreateBucketCommand } from "@aws-sdk/client-s3";
const request = require("supertest");
const fs = require("fs");
const path = require("path");
const { app, server } = require("./index");

describe("POST /upload", () => {

    const s3 = new S3Client({
        endpoint: process.env.MINIO_ENDPOINT || "",
        region: "us-east-1",
        credentials: {
            accessKeyId: process.env.MINIO_USER || "",
            secretAccessKey: process.env.MINIO_PASSWORD || ""
        },
        forcePathStyle: true // necessário pro MinIO
    });


    beforeAll(async () => {
        try {
            await s3.send(new CreateBucketCommand({ Bucket: "api-test" }));
        } catch (err: any) {
            if (err.name !== "BucketAlreadyOwnedByYou") throw err;
        }
    });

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
