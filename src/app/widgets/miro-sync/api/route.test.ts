import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { POST } from "./route";

vi.mock("../miroClient", () => ({
  createFrame: vi.fn(),
  addImage: vi.fn(),
  addText: vi.fn(),
  addStickyNote: vi.fn(),
}));

import { createFrame, addImage, addText, addStickyNote } from "../miroClient";

const mockCreateFrame = vi.mocked(createFrame);
const mockAddImage = vi.mocked(addImage);
const mockAddText = vi.mocked(addText);
const mockAddStickyNote = vi.mocked(addStickyNote);

const BOARD_ID = "board-abc";
const TOKEN = "tok-123";

/**
 * jsdom's File does not implement arrayBuffer(), so we create a minimal File
 * stub that the route handler can call arrayBuffer() on.
 * instanceof File checks would fail for plain objects, so we patch the
 * prototype to make the stub pass `instanceof File`.
 */
function makeFileStub(sizeBytes: number, name: string, type: string): File {
  const buffer = new Uint8Array(sizeBytes).fill(1);
  const stub = Object.create(File.prototype) as File;
  Object.defineProperties(stub, {
    name: { value: name, enumerable: true },
    type: { value: type, enumerable: true },
    size: { value: sizeBytes, enumerable: true },
    arrayBuffer: {
      value: () => Promise.resolve(buffer.buffer as ArrayBuffer),
      enumerable: true,
    },
  });
  return stub;
}

function makePngFile(sizeBytes = 100, name = "screenshot.png"): File {
  return makeFileStub(sizeBytes, name, "image/png");
}

function makeGifFile(sizeBytes = 100, name = "anim.gif"): File {
  return makeFileStub(sizeBytes, name, "image/gif");
}

/**
 * jsdom's FormData does not produce a proper multipart body when passed to
 * the Request constructor, so request.formData() fails in the test env.
 * We stub the entire FormData so get() returns values directly without any
 * encoding/decoding that might strip the File stub's arrayBuffer method.
 */
function makeRequest(fields: Record<string, string | File>): Request {
  const formDataStub = {
    get: (key: string): FormDataEntryValue | null => {
      const value = fields[key];
      return value !== undefined ? (value as FormDataEntryValue) : null;
    },
  };
  return {
    formData: () => Promise.resolve(formDataStub as unknown as FormData),
  } as unknown as Request;
}

describe("POST /widgets/miro-sync/api", () => {
  beforeEach(() => {
    vi.stubEnv("MIRO_ACCESS_TOKEN", TOKEN);
    vi.stubEnv("MIRO_BOARD_ID", BOARD_ID);
    mockCreateFrame.mockResolvedValue({ id: "frame123" });
    mockAddImage.mockResolvedValue({});
    mockAddText.mockResolvedValue({});
    mockAddStickyNote.mockResolvedValue({});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  describe("Missing credentials", () => {
    it("returns 503 when MIRO_ACCESS_TOKEN is absent", async () => {
      vi.unstubAllEnvs();
      vi.stubEnv("MIRO_BOARD_ID", BOARD_ID);

      const request = makeRequest({
        slug: "flashcard",
        screenshot: makePngFile(),
      });
      const response = await POST(request);

      expect(response.status).toBe(503);
      const body = (await response.json()) as { error: string };
      expect(body.error).toBe("Miro not configured");
      expect(mockCreateFrame).not.toHaveBeenCalled();
    });

    it("returns 503 when MIRO_BOARD_ID is absent", async () => {
      vi.unstubAllEnvs();
      vi.stubEnv("MIRO_ACCESS_TOKEN", TOKEN);

      const request = makeRequest({
        slug: "flashcard",
        screenshot: makePngFile(),
      });
      const response = await POST(request);

      expect(response.status).toBe(503);
      const body = (await response.json()) as { error: string };
      expect(body.error).toBe("Miro not configured");
      expect(mockCreateFrame).not.toHaveBeenCalled();
    });
  });

  describe("Empty slug rejected", () => {
    it("returns 400 when slug is empty string", async () => {
      const request = makeRequest({
        slug: "",
        screenshot: makePngFile(),
      });
      const response = await POST(request);

      expect(response.status).toBe(400);
      const body = (await response.json()) as { error: string };
      expect(body.error).toBe("Slug is required");
      expect(mockCreateFrame).not.toHaveBeenCalled();
    });

    it("returns 400 when slug is whitespace only", async () => {
      const request = makeRequest({
        slug: "   ",
        screenshot: makePngFile(),
      });
      const response = await POST(request);

      expect(response.status).toBe(400);
      const body = (await response.json()) as { error: string };
      expect(body.error).toBe("Slug is required");
      expect(mockCreateFrame).not.toHaveBeenCalled();
    });
  });

  describe("Screenshot file too large", () => {
    it("returns 400 when file exceeds 5 MB", async () => {
      const oversizedFile = makePngFile(5 * 1024 * 1024 + 1);
      const request = makeRequest({
        slug: "flashcard",
        screenshot: oversizedFile,
      });
      const response = await POST(request);

      expect(response.status).toBe(400);
      const body = (await response.json()) as { error: string };
      expect(body.error).toBe("File too large or unsupported type");
      expect(mockCreateFrame).not.toHaveBeenCalled();
    });
  });

  describe("Unsupported file type", () => {
    it("returns 400 when file MIME type is image/gif", async () => {
      const gifFile = makeGifFile();
      const request = makeRequest({ slug: "flashcard", screenshot: gifFile });
      const response = await POST(request);

      expect(response.status).toBe(400);
      const body = (await response.json()) as { error: string };
      expect(body.error).toBe("File too large or unsupported type");
      expect(mockCreateFrame).not.toHaveBeenCalled();
    });
  });

  describe("Miro API failure", () => {
    it("returns 502 when createFrame throws", async () => {
      mockCreateFrame.mockRejectedValue(new Error("Network error"));

      const request = makeRequest({
        slug: "flashcard",
        screenshot: makePngFile(),
      });
      const response = await POST(request);

      expect(response.status).toBe(502);
      const body = (await response.json()) as { error: string };
      expect(body.error).toBe("Miro API error");
    });

    it("returns 502 when addImage throws", async () => {
      mockAddImage.mockRejectedValue(new Error("Upload failed"));

      const request = makeRequest({
        slug: "flashcard",
        screenshot: makePngFile(),
      });
      const response = await POST(request);

      expect(response.status).toBe(502);
      const body = (await response.json()) as { error: string };
      expect(body.error).toBe("Miro API error");
    });
  });

  describe("Happy path — all fields provided", () => {
    it("calls all miroClient functions and returns 200 with deep-link URL", async () => {
      const screenshotFile = makePngFile(1000, "widget.png");
      const request = makeRequest({
        slug: "flashcard",
        code: "const x = 1;",
        screenshot: screenshotFile,
        note: "This is a note",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      const body = (await response.json()) as { url: string };
      expect(body.url).toBe(
        `https://miro.com/app/board/${BOARD_ID}/?moveToWidget=frame123`,
      );

      expect(mockCreateFrame).toHaveBeenCalledOnce();
      expect(mockCreateFrame).toHaveBeenCalledWith(BOARD_ID, TOKEN, {
        title: "flashcard",
      });

      expect(mockAddImage).toHaveBeenCalledOnce();
      const addImageCall = mockAddImage.mock.calls[0];
      expect(addImageCall[0]).toBe(BOARD_ID);
      expect(addImageCall[1]).toBe(TOKEN);
      const imagePayload = addImageCall[2];
      // The base64 data must be a string (converted in route.ts, not miroClient)
      expect(typeof imagePayload.data).toBe("string");
      expect(imagePayload.position).toEqual({ x: 0, y: 0 });

      expect(mockAddText).toHaveBeenCalledOnce();
      expect(mockAddText).toHaveBeenCalledWith(BOARD_ID, TOKEN, {
        data: "const x = 1;",
        position: { x: 600, y: 0 },
      });

      expect(mockAddStickyNote).toHaveBeenCalledOnce();
      expect(mockAddStickyNote).toHaveBeenCalledWith(BOARD_ID, TOKEN, {
        data: { content: "This is a note" },
        position: { x: 600, y: 400 },
      });
    });
  });

  describe("Optional fields omitted — only slug and screenshot provided", () => {
    it("does NOT call addText or addStickyNote when code and note are omitted", async () => {
      const request = makeRequest({
        slug: "pomodoro",
        screenshot: makePngFile(),
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockCreateFrame).toHaveBeenCalledOnce();
      expect(mockAddImage).toHaveBeenCalledOnce();
      expect(mockAddText).not.toHaveBeenCalled();
      expect(mockAddStickyNote).not.toHaveBeenCalled();
    });

    it("does NOT call addText when code is empty string", async () => {
      const request = makeRequest({
        slug: "pomodoro",
        screenshot: makePngFile(),
        code: "",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockAddText).not.toHaveBeenCalled();
    });

    it("does NOT call addStickyNote when note is empty string", async () => {
      const request = makeRequest({
        slug: "pomodoro",
        screenshot: makePngFile(),
        note: "",
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockAddStickyNote).not.toHaveBeenCalled();
    });
  });
});
