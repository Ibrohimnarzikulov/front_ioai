const rawUrl = import.meta.env.VITE_API_URL || "https://back-ioai-1.onrender.com/";
export const API_URL = String(rawUrl).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(kind, message) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
  }
}

async function request(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError("network", "Serverga ulanib bo'lmadi.");
  }

  if (!response.ok) {
    throw new ApiError("http", `Server xato qaytardi (${response.status}).`);
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError("http", "Serverdan noto'g'ri javob keldi.");
  }
}

export async function getQuestions(signal) {
  const data = await request("/questions", { signal });
  if (!Array.isArray(data)) {
    throw new ApiError("http", "Savollar ro'yxati noto'g'ri formatda keldi.");
  }
  return data;
}

export function checkAnswer(id, choice, signal) {
  return request("/check", { method: "POST", body: { id, choice }, signal });
}

export function gradeExam(answers) {
  return request("/grade", { method: "POST", body: { answers } });
}

export function errorHelp(error) {
  if (error?.kind === "network") {
    return "Internetni tekshiring. Agar server uxlayotgan bo'lsa, 30-50 soniya kuting va \"Qayta urinish\" tugmasini bosing.";
  }
  if (error?.kind === "http") {
    return `${error.message || "Server xato qaytardi."} Birozdan keyin "Qayta urinish" tugmasini bosing.`;
  }
  return "Noma'lum xato yuz berdi. \"Qayta urinish\" tugmasini bosing.";
}

