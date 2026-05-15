import { VertexAI } from "@google-cloud/vertexai"

const vertexai = new VertexAI({ project: process.env.GCP_PROJECT_ID || "balas-ai", location: "asia-southeast1" })

export async function getGeminiModel() {
  const generativeModel = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })
  return generativeModel
}