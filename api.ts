export interface AgentRequest {
  input: string
  thread_id: string
}

export interface AgentResponse {
  message: string
  structured?: {
    risk_assessment?: {
      financial?: number
      market?: number
      technical?: number
      regulatory?: number
    }
    recommendations?: string
    blockchain_insight?: string
    crypto_prices?: Record<string, number>
  }
}

export class BackendAPI {
  private baseUrl: string

  constructor() {
    this.baseUrl = this.getBackendUrl()
  }

  private getBackendUrl(): string {
    // Try multiple sources for the backend URL
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("backend_url")
      if (stored) return stored.replace(/\/$/, "") // Remove trailing slash
    }

    const envUrl = process.env.NEXT_PUBLIC_BACKEND_URL
    return envUrl ? envUrl.replace(/\/$/, "") : "http://localhost:8000"
  }

  updateBackendUrl(url: string): void {
    this.baseUrl = url.replace(/\/$/, "")
    if (typeof window !== "undefined") {
      localStorage.setItem("backend_url", this.baseUrl)
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true", // Skip ngrok browser warning
        },
        mode: "cors",
        credentials: "omit",
      })

      return response.ok
    } catch (error) {
      return false
    }
  }

  async streamAgentResponse(
    request: AgentRequest,
    onMessage: (response: AgentResponse) => void,
    onError: (error: string) => void,
    onComplete: () => void,
  ): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        mode: "cors",
        credentials: "omit",
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error("No response body reader available")
      }

      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split("\n")

        for (const line of lines) {
          if (line.trim()) {
            try {
              const parsed: AgentResponse = JSON.parse(line)
              onMessage(parsed)
            } catch (parseError) {
              console.error("Error parsing JSON:", parseError, "Line:", line)
            }
          }
        }
      }

      onComplete()
    } catch (error) {
      console.error("Streaming error:", error)
      onError(error instanceof Error ? error.message : "Unknown error occurred")
    }
  }

  async sendMessage(request: AgentRequest): Promise<AgentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error("API request failed:", error)
      throw error
    }
  }
}

export const backendAPI = new BackendAPI()
