"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Paperclip, Link, Smile, Send, Trash2 } from "lucide-react"
import { useAgent } from "@/hooks/use-agent"
import ConnectionStatus from "./connection-status"
import StructuredOutput from "./structured-output"

export default function ChatInterface() {
  const [input, setInput] = useState("")
  const [threadId] = useState(() => `thread_${Date.now()}`)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { messages, isLoading, demoMode, sendMessage, clearMessages, testConnection } = useAgent()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Test connection on component mount
    testConnection()
  }, [testConnection])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    await sendMessage(input, threadId)
    setInput("")
  }

  const handleClearChat = () => {
    clearMessages()
  }

  const handleSamplePrompt = (prompt: string) => {
    setInput(prompt)
  }

  return (
    <div className="min-h-screen bg-[#2a2a2a] flex flex-col">
      <ConnectionStatus />

      {demoMode && (
        <div className="bg-yellow-600 text-white text-center py-2 text-sm">
          Demo Mode Active - Configure backend for full AI functionality
        </div>
      )}

      {/* Chat Messages Area */}
      <div className="flex-1 flex flex-col">
        {messages.length === 0 ? (
          // Initial State - Matching the exact design
          <div className="flex-1 flex flex-col items-center justify-center px-4">
            <div className="text-center max-w-2xl">
              <h1 className="text-white text-2xl font-medium mb-4">What can I help you with?</h1>
              <p className="text-gray-400 text-base mb-8">
                Ask anything to ASI.One or use @handle to reach an agent directly.
              </p>

              {/* Action Icons */}
              <div className="flex items-center justify-center gap-4 mb-8">
                <button className="p-2 text-gray-400 hover:text-white transition-colors">
                  <Paperclip size={20} />
                </button>
                <button className="p-2 text-gray-400 hover:text-white transition-colors">
                  <Link size={20} />
                </button>
                <button className="p-2 text-gray-400 hover:text-white transition-colors">
                  <Smile size={20} />
                </button>
              </div>

              {/* ASIt-mini indicator */}
              <div className="flex items-center justify-center gap-2 mb-8">
                <span className="text-white text-sm">ASIt-mini</span>
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
              </div>

              {/* Sample prompts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
                <button
                  onClick={() => handleSamplePrompt("Analyze my AI healthcare startup seeking $2M Series A funding")}
                  className="p-3 text-left bg-gray-700 hover:bg-gray-600 rounded-lg text-white text-sm transition-colors"
                >
                  💊 Analyze healthcare AI startup
                </button>
                <button
                  onClick={() => handleSamplePrompt("Should I bootstrap or seek VC funding for my fintech app?")}
                  className="p-3 text-left bg-gray-700 hover:bg-gray-600 rounded-lg text-white text-sm transition-colors"
                >
                  💰 Bootstrap vs VC funding
                </button>
                <button
                  onClick={() => handleSamplePrompt("What are the current blockchain monetization opportunities?")}
                  className="p-3 text-left bg-gray-700 hover:bg-gray-600 rounded-lg text-white text-sm transition-colors"
                >
                  ⛓️ Blockchain opportunities
                </button>
                <button
                  onClick={() => handleSamplePrompt("Evaluate market risks for my SaaS platform")}
                  className="p-3 text-left bg-gray-700 hover:bg-gray-600 rounded-lg text-white text-sm transition-colors"
                >
                  📊 Market risk analysis
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Messages Display
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Clear chat button */}
              <div className="flex justify-end">
                <Button
                  onClick={handleClearChat}
                  variant="outline"
                  size="sm"
                  className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                >
                  <Trash2 size={14} className="mr-2" />
                  Clear Chat
                </Button>
              </div>

              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-3 ${
                      message.role === "user" ? "bg-blue-600 text-white" : "bg-gray-700 text-white"
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{message.content}</div>

                    {/* Enhanced Structured Output Display */}
                    {message.structured && <StructuredOutput data={message.structured} />}

                    {/* Timestamp */}
                    <div className="text-xs text-gray-400 mt-2">{message.timestamp.toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}

              {/* Loading indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-700 text-white rounded-lg px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-white rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-white rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                      <span className="ml-2 text-sm text-gray-300">AI is analyzing...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t border-gray-600 bg-[#2a2a2a] p-4">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter startup pitch, ask for analysis, or request blockchain insights..."
                className="flex-1 bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500"
                disabled={isLoading}
              />
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Send size={16} />
              </Button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center py-3 text-xs text-gray-500">
          This site is protected by reCAPTCHA and the Google{" "}
          <a href="#" className="text-blue-400 hover:underline">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="#" className="text-blue-400 hover:underline">
            Terms of Service
          </a>{" "}
          apply.
        </div>
      </div>
    </div>
  )
}
