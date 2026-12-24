import "dotenv/config";

import assert from "node:assert/strict";

import express from "express";

import type { ErrorRequestHandler } from "express";

import type { AddressInfo } from "node:net";

import { AppError } from "#app/lib/app-error";

import { requireMultipartContentType } from "#app/middlewares/content-type.middleware";

import {
  uploadThumbnail,
  uploadLectureVideo,
} from "#app/middlewares/upload.middleware";

import {
  parseMultipartBoolean,
  normalizeLectureMultipartBody,
} from "#app/middlewares/multipart.middleware";

import { validate } from "#app/middlewares/validate.middleware";

import { courseParamsSchema } from "#app/modules/courses/validation/index";

import { createLectureSchema } from "#app/modules/lectures/validation/index";

import { MEDIA_LIMITS } from "#app/modules/media/media.constants";

const app = express();

const courseId = "507f1f77bcf86cd799439011";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aH9sAAAAASUVORK5CYII=",
  "base64",
);

app.post(
  "/thumbnail",
  requireMultipartContentType,
  uploadThumbnail,
  (req, res) => {
    res.json({
      success: true,
      size: req.file?.size,
    });
  },
);

app.post(
  "/video",
  requireMultipartContentType,
  uploadLectureVideo,
  (_req, res) => {
    res.json({
      success: true,
    });
  },
);

app.post(
  "/metadata/:courseId",
  validate({
    params: courseParamsSchema,
  }),
  express.json(),
  normalizeLectureMultipartBody,
  validate({
    body: createLectureSchema,
  }),
  (_req, res) => {
    res.json(res.locals.validated);
  },
);

const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next,
) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
    });

    return;
  }

  res.status(500).json({
    success: false,
    message: "Unexpected test error.",
  });
};

app.use(errorHandler);

let passed = 0;

async function test(
  name: string,
  callback: () => void | Promise<void>,
): Promise<void> {
  await callback();

  passed += 1;

  console.log(`PASS: ${name}`);
}

async function main(): Promise<void> {
  const server = app.listen(0, "127.0.0.1");

  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const address = server.address() as AddressInfo;

  const baseUrl = `http://127.0.0.1:${address.port}`;

  async function sendFile(
    route: string,
    field: string,
    content: Uint8Array,
    mimeType: string,
    filename: string,
  ): Promise<Response> {
    const form = new FormData();

    form.append(
      field,
      new Blob([new Uint8Array(content)], {
        type: mimeType,
      }),
      filename,
    );

    return fetch(`${baseUrl}${route}`, {
      method: "POST",
      body: form,
    });
  }

  try {
    await test("Normalizes true", () => {
      assert.equal(parseMultipartBoolean("true"), true);
    });

    await test("Normalizes false", () => {
      assert.equal(parseMultipartBoolean("false"), false);
    });

    await test("Preserves omitted boolean", () => {
      assert.equal(parseMultipartBoolean(undefined), undefined);
    });

    await test("Rejects invalid boolean", () => {
      assert.throws(() => parseMultipartBoolean("yes"), AppError);
    });

    await test("Rejects duplicate boolean values", () => {
      assert.throws(() => parseMultipartBoolean(["true", "false"]), AppError);
    });

    await test("Accepts valid PNG thumbnail", async () => {
      const response = await sendFile(
        "/thumbnail",
        "thumbnail",
        png,
        "image/png",
        "thumbnail.png",
      );

      assert.equal(response.status, 200);
      await response.text();
    });

    await test("Rejects unsupported image MIME type", async () => {
      const response = await sendFile(
        "/thumbnail",
        "thumbnail",
        Buffer.from("invalid image"),
        "text/plain",
        "thumbnail.txt",
      );

      assert.equal(response.status, 415);
      await response.text();
    });

    await test("Rejects fake PNG file", async () => {
      const response = await sendFile(
        "/thumbnail",
        "thumbnail",
        Buffer.from("This is not a PNG image."),
        "image/png",
        "fake.png",
      );

      assert.equal(response.status, 415);
      await response.text();
    });

    await test("Rejects fake MP4 file", async () => {
      const response = await sendFile(
        "/video",
        "video",
        Buffer.from("This is not a video."),
        "video/mp4",
        "fake.mp4",
      );

      assert.equal(response.status, 415);
      await response.text();
    });

    await test("Rejects mismatched MIME type", async () => {
      const response = await sendFile(
        "/thumbnail",
        "thumbnail",
        png,
        "image/jpeg",
        "fake.jpg",
      );

      assert.equal(response.status, 415);
      await response.text();
    });

    await test("Rejects oversized thumbnail", async () => {
      const response = await sendFile(
        "/thumbnail",
        "thumbnail",
        Buffer.alloc(MEDIA_LIMITS.IMAGE_MAX_SIZE + 1),
        "image/png",
        "large.png",
      );

      assert.equal(response.status, 413);
      await response.text();
    });

    await test("Rejects unexpected file field", async () => {
      const response = await sendFile(
        "/thumbnail",
        "avatar",
        png,
        "image/png",
        "avatar.png",
      );

      assert.equal(response.status, 400);
      await response.text();
    });

    await test("Rejects missing file", async () => {
      const form = new FormData();

      form.append("title", "Missing Thumbnail");

      const response = await fetch(`${baseUrl}/thumbnail`, {
        method: "POST",
        body: form,
      });

      assert.equal(response.status, 400);
      await response.text();
    });

    await test("Rejects multiple files", async () => {
      const form = new FormData();

      const blob = new Blob([new Uint8Array(png)], { type: "image/png" });

      form.append("thumbnail", blob, "one.png");
      form.append("thumbnail", blob, "two.png");

      const response = await fetch(`${baseUrl}/thumbnail`, {
        method: "POST",
        body: form,
      });

      assert.equal(response.status, 400);
      await response.text();
    });

    await test("Rejects JSON upload request", async () => {
      const response = await fetch(`${baseUrl}/thumbnail`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      assert.equal(response.status, 415);
      await response.text();
    });

    await test("Preserves validated route parameters", async () => {
      const response = await fetch(`${baseUrl}/metadata/${courseId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "Introduction to React",
          freePreview: "false",
        }),
      });

      assert.equal(response.status, 200);

      const result = (await response.json()) as {
        params: { courseId: string };
        body: { freePreview: boolean; title: string };
      };

      assert.equal(result.params.courseId, courseId);
      assert.equal(result.body.freePreview, false);
      assert.equal(result.body.title, "Introduction to React");
    });

    console.log(`\nAll ${passed} upload validation tests passed.`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }
}

main().catch((error: unknown) => {
  console.error(error);

  process.exitCode = 1;
});
