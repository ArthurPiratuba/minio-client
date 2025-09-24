import express from "express";
import multer from "multer";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";

dotenv.config({quiet:true});
const app = express();
const upload = multer({ dest: "uploads/" });

// configura o MinIO como se fosse AWS S3, a API é uma réplica do S3.
const s3 = new S3Client({
    endpoint: process.env.MINIO_ENDPOINT || "",
    region: "us-east-1",
    credentials: {
        accessKeyId: process.env.MINIO_USER || "",
        secretAccessKey: process.env.MINIO_PASSWORD || ""
    },
    forcePathStyle: true // necessário pro MinIO
});

app.post("/upload", upload.single("file"), async (req, res) => {
    try {
        const file = req.file!;
        const bucket = "api-test";

        const command = new PutObjectCommand({
            Bucket: bucket,
            Key: file.originalname,
            Body: require("fs").createReadStream(file.path),
            ContentType: file.mimetype
        });

        await s3.send(command);

        res.json({ message: "Upload concluído", file: file.originalname });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Falha no upload" });
    }
});

const server = app.listen(3000, () => {
    console.log("API rodando em ", process.env.PORT || 3000);
});

export { app, server };
