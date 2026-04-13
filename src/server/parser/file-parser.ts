import { readFile } from "node:fs/promises";
import path from "node:path";
import { getDocumentProxy, extractText } from "unpdf";
import mammoth from "mammoth";

export async function parseResume(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".pdf":
      return parsePdf(filePath);
    case ".docx":
      return parseDocx(filePath);
    case ".txt":
      return readFile(filePath, "utf-8");
    default:
      throw new Error(`Unsupported file type: ${ext}. Use PDF, DOCX, or TXT.`);
  }
}

async function parsePdf(filePath: string): Promise<string> {
  const buffer = await readFile(filePath);
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractText(pdf, { mergePages: true });
  return text.trim();
}

async function parseDocx(filePath: string): Promise<string> {
  const buffer = await readFile(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}
