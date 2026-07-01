import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createFrame, addImage, addText, addStickyNote } from "./miroClient";

const BOARD_ID = "test-board-id";
const TOKEN = "test-access-token";

function makeJsonResponse(body: unknown): Response {
  return {
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

describe("miroClient", () => {
  let fetchStub: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchStub = vi.fn();
    vi.stubGlobal("fetch", fetchStub);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("createFrame", () => {
    it("calls POST https://api.miro.com/v2/boards/{boardId}/frames with correct URL, method, and auth header", async () => {
      const mockResponse = { id: "frame123", type: "frame" };
      fetchStub.mockResolvedValue(makeJsonResponse(mockResponse));

      const result = await createFrame(BOARD_ID, TOKEN, {
        title: "My Frame",
      });

      expect(fetchStub).toHaveBeenCalledOnce();
      const [url, options] = fetchStub.mock.calls[0] as [string, RequestInit];

      expect(url).toBe(`https://api.miro.com/v2/boards/${BOARD_ID}/frames`);
      expect(options.method).toBe("POST");
      expect((options.headers as Record<string, string>)["Authorization"]).toBe(
        `Bearer ${TOKEN}`,
      );
      expect(result).toEqual(mockResponse);
    });

    it("sends the payload in the request body as JSON", async () => {
      fetchStub.mockResolvedValue(makeJsonResponse({ id: "frame1" }));
      const payload = { title: "My Frame" };

      await createFrame(BOARD_ID, TOKEN, payload);

      const [, options] = fetchStub.mock.calls[0] as [string, RequestInit];
      expect(JSON.parse(options.body as string)).toEqual(payload);
    });
  });

  describe("addImage", () => {
    it("calls POST https://api.miro.com/v2/boards/{boardId}/images with correct URL, method, and auth header", async () => {
      const mockResponse = { id: "image123", type: "image" };
      fetchStub.mockResolvedValue(makeJsonResponse(mockResponse));

      const payload = {
        data: "base64encodedstring==",
        title: "screenshot.png",
        position: { x: 0, y: 0 },
      };
      const result = await addImage(BOARD_ID, TOKEN, payload);

      expect(fetchStub).toHaveBeenCalledOnce();
      const [url, options] = fetchStub.mock.calls[0] as [string, RequestInit];

      expect(url).toBe(`https://api.miro.com/v2/boards/${BOARD_ID}/images`);
      expect(options.method).toBe("POST");
      expect((options.headers as Record<string, string>)["Authorization"]).toBe(
        `Bearer ${TOKEN}`,
      );
      expect(result).toEqual(mockResponse);
    });

    it("sends data (base64 string), title, and position in the request body", async () => {
      fetchStub.mockResolvedValue(makeJsonResponse({ id: "image1" }));
      const payload = {
        data: "base64encodedstring==",
        title: "screenshot.png",
        position: { x: 0, y: 0 },
      };

      await addImage(BOARD_ID, TOKEN, payload);

      const [, options] = fetchStub.mock.calls[0] as [string, RequestInit];
      const body = JSON.parse(options.body as string) as typeof payload;
      expect(body.data).toBe(payload.data);
      expect(body.title).toBe(payload.title);
      expect(body.position).toEqual(payload.position);
    });
  });

  describe("addText", () => {
    it("calls POST https://api.miro.com/v2/boards/{boardId}/texts with correct URL, method, and auth header", async () => {
      const mockResponse = { id: "text123", type: "text" };
      fetchStub.mockResolvedValue(makeJsonResponse(mockResponse));

      const payload = { data: "some code snippet", position: { x: 600, y: 0 } };
      const result = await addText(BOARD_ID, TOKEN, payload);

      expect(fetchStub).toHaveBeenCalledOnce();
      const [url, options] = fetchStub.mock.calls[0] as [string, RequestInit];

      expect(url).toBe(`https://api.miro.com/v2/boards/${BOARD_ID}/texts`);
      expect(options.method).toBe("POST");
      expect((options.headers as Record<string, string>)["Authorization"]).toBe(
        `Bearer ${TOKEN}`,
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe("addStickyNote", () => {
    it("calls POST https://api.miro.com/v2/boards/{boardId}/sticky_notes with correct URL, method, and auth header", async () => {
      const mockResponse = { id: "sticky123", type: "sticky_note" };
      fetchStub.mockResolvedValue(makeJsonResponse(mockResponse));

      const payload = {
        data: { content: "This is a note" },
        position: { x: 600, y: 400 },
      };
      const result = await addStickyNote(BOARD_ID, TOKEN, payload);

      expect(fetchStub).toHaveBeenCalledOnce();
      const [url, options] = fetchStub.mock.calls[0] as [string, RequestInit];

      expect(url).toBe(
        `https://api.miro.com/v2/boards/${BOARD_ID}/sticky_notes`,
      );
      expect(options.method).toBe("POST");
      expect((options.headers as Record<string, string>)["Authorization"]).toBe(
        `Bearer ${TOKEN}`,
      );
      expect(result).toEqual(mockResponse);
    });
  });
});
