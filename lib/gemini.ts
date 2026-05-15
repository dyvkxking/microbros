import { VertexAI } from "@google-cloud/vertexai"
import { createCircuitBreaker } from "./circuit-breaker"

const vertexai = new VertexAI({ project: process.env.GCP_PROJECT_ID || "balas-ai", location: "asia-southeast1" })

const geminiCircuitBreaker = createCircuitBreaker("gemini-ai", {
  failureThreshold: 5,
  resetTimeoutMs: 30000,
})

export async function getGeminiModel() {
  const generativeModel = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })
  return generativeModel
}

export async function generateWithCircuitBreaker(prompt: string) {
  return geminiCircuitBreaker.execute(async () => {
    const model = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    })
    return result
  })
}