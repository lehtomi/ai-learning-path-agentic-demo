import { createFrame, addImage, addText, addStickyNote } from "../miroClient";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg"];

export async function POST(request: Request): Promise<Response> {
  const token = process.env.MIRO_ACCESS_TOKEN;
  const boardId = process.env.MIRO_BOARD_ID;

  if (!token || !boardId) {
    return Response.json({ error: "Miro not configured" }, { status: 503 });
  }

  const formData = await request.formData();
  const slug = formData.get("slug");
  const code = formData.get("code");
  const note = formData.get("note");
  const screenshot = formData.get("screenshot");

  if (!slug || typeof slug !== "string" || slug.trim() === "") {
    return Response.json({ error: "Slug is required" }, { status: 400 });
  }

  if (
    !screenshot ||
    !(screenshot instanceof File) ||
    !ALLOWED_MIME_TYPES.includes(screenshot.type) ||
    screenshot.size > MAX_FILE_SIZE
  ) {
    return Response.json(
      { error: "File too large or unsupported type" },
      { status: 400 },
    );
  }

  try {
    const frame = (await createFrame(boardId, token, { title: slug })) as {
      id: string;
    };
    const frameId = frame.id;

    const arrayBuffer = await screenshot.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    await addImage(boardId, token, {
      data: base64Data,
      title: screenshot.name,
      position: { x: 0, y: 0 },
    });

    if (code && typeof code === "string" && code.trim() !== "") {
      await addText(boardId, token, {
        data: code,
        position: { x: 600, y: 0 },
      });
    }

    if (note && typeof note === "string" && note.trim() !== "") {
      await addStickyNote(boardId, token, {
        data: { content: note },
        position: { x: 600, y: 400 },
      });
    }

    const url = `https://miro.com/app/board/${boardId}/?moveToWidget=${frameId}`;
    return Response.json({ url }, { status: 200 });
  } catch {
    return Response.json({ error: "Miro API error" }, { status: 502 });
  }
}
