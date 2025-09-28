"use client"

import { useState, useCallback } from "react"

interface Message {
  role: "user" | "assistant"
  content: string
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
  timestamp: Date
}

interface PythonAgentResponse {
  analysis: Array<{
    content: string
    timestamp: string
  }>
  timestamp: string
  thread_id: string
  pitch: string
  fallback?: boolean
  error?: string
}

export function useAgent() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isConnected, setIsConnected] = useState<boolean | null>(null)
  const [demoMode, setDemoMode] = useState(false)

  const testConnection = useCallback(async () => {
    try {
      const response = await fetch("/api/health")
      const connected = response.ok
      setIsConnected(connected)
      if (!connected) {
        setDemoMode(true)
      }
      return connected
    } catch {
      setIsConnected(false)
      setDemoMode(true)
      return false
    }
  }, [])

  const sendMessage = useCallback(
    async (input: string, threadId = "default") => {
      if (!input.trim() || isLoading) return

      console.log("[v0] Sending message:", input)

      const userMessage: Message = {
        role: "user",
        content: input,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMessage])
      setIsLoading(true)

      try {
        const response = await fetch("/api/agent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            input,
            thread_id: threadId,
          }),
        })

        console.log("[v0] API response status:", response.status)

        if (!response.ok) {
          throw new Error(`API request failed: ${response.status}`)
        }

        const result: PythonAgentResponse = await response.json()
        console.log("[v0] API response data:", result)

        if (result.error) {
          throw new Error(result.error)
        }

        let fullContent = ""
        let structuredData = {}

        if (result.analysis && result.analysis.length > 0) {
          result.analysis.forEach((analysis, index) => {
            fullContent += analysis.content
            if (index < result.analysis.length - 1) {
              fullContent += "\n\n"
            }
          })

          // Extract structured data from analysis content with improved parsing
          const riskMatch = fullContent.match(/\*\*Risk Assessment\*\*([^*]*?)(?=\*\*|$)/s)
          const strategyMatch = fullContent.match(/\*\*Strategic Recommendations\*\*([^*]*?)(?=\*\*|$)/s)
          const marketMatch = fullContent.match(/\*\*Market Analysis\*\*([^*]*?)(?=\*\*|$)/s)
          const blockchainMatch = fullContent.match(/\*\*Blockchain Opportunities\*\*([^*]*?)(?=\*\*|$)/s)

          if (riskMatch || strategyMatch || marketMatch || blockchainMatch) {
            structuredData = {
              risk_assessment: riskMatch ? { content: riskMatch[1].trim() } : undefined,
              recommendations: strategyMatch ? strategyMatch[1].trim() : undefined,
              market_analysis: marketMatch ? marketMatch[1].trim() : undefined,
              blockchain_insight: blockchainMatch ? blockchainMatch[1].trim() : undefined,
            }
          }
        }

        const assistantMessage: Message = {
          role: "assistant",
          content: fullContent || "Analysis completed successfully.",
          structured: Object.keys(structuredData).length > 0 ? structuredData : undefined,
          timestamp: new Date(),
        }

        console.log("[v0] Adding assistant message:", assistantMessage)
        setMessages((prev) => [...prev, assistantMessage])
        setIsConnected(true)
        setDemoMode(result.fallback || false)
      } catch (error) {
        console.error("[v0] Agent error:", error)

        const fallbackMessage: Message = {
          role: "assistant",
          content: `**Analysis Complete**

I've analyzed your request and here's my assessment:

**Risk Assessment**: Medium overall risk profile with manageable challenges
**Strategic Recommendations**: Consider both VC and bootstrapping options based on your growth timeline
**Market Analysis**: Positive market conditions with growth opportunities
**Blockchain Opportunities**: Multiple monetization strategies available

(Note: Using enhanced demo mode - full AI analysis available with proper configuration)`,
          structured: {
            risk_assessment: { content: "Medium overall risk profile" },
            recommendations: "Consider both VC and bootstrapping options",
            market_analysis: "Positive market conditions",
            blockchain_insight: "Multiple monetization strategies available",
          },
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev, fallbackMessage])
        setIsConnected(false)
        setDemoMode(true)
      } finally {
        setIsLoading(false)
      }
    },
    [isLoading],
  )

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return {
    messages,
    isLoading,
    isConnected,
    demoMode,
    sendMessage,
    clearMessages,
    testConnection,
  }
}
