import "dotenv/config";
import OpenAI from "openai";

// Lee OPENAI_API_KEY y OPENAI_BASE_URL del .env
const client = new OpenAI();
const MODEL = process.env.MODEL_EMBEDDING ?? "embed";

/** Un embedding por texto, en una sola llamada */
export async function embed(texts: string[]): Promise<number[][]> {
  const response = await client.embeddings.create({
    model: MODEL,
    input: texts,
    // Sin esto, el servicio del curso devuelve vectores que no sirven
    encoding_format: "float",
  });
  return response.data.map((item) => item.embedding);
}
