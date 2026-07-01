const MIRO_API_BASE = "https://api.miro.com/v2";

export async function createFrame(
  boardId: string,
  token: string,
  payload: { title: string },
): Promise<unknown> {
  const response = await fetch(`${MIRO_API_BASE}/boards/${boardId}/frames`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return response.json();
}

export async function addImage(
  boardId: string,
  token: string,
  payload: { data: string; title: string; position: { x: number; y: number } },
): Promise<unknown> {
  const response = await fetch(`${MIRO_API_BASE}/boards/${boardId}/images`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return response.json();
}

export async function addText(
  boardId: string,
  token: string,
  payload: { data: string; position: { x: number; y: number } },
): Promise<unknown> {
  const response = await fetch(`${MIRO_API_BASE}/boards/${boardId}/texts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return response.json();
}

export async function addStickyNote(
  boardId: string,
  token: string,
  payload: { data: { content: string }; position: { x: number; y: number } },
): Promise<unknown> {
  const response = await fetch(
    `${MIRO_API_BASE}/boards/${boardId}/sticky_notes`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    },
  );
  return response.json();
}
