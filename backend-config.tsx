"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Settings, ExternalLink, Copy, Check } from "lucide-react"

export default function BackendConfig() {
  const [backendUrl, setBackendUrl] = useState(
    typeof window !== "undefined" ? localStorage.getItem("backend_url") || "" : "",
  )
  const [isConfigOpen, setIsConfigOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isTestingConnection, setIsTestingConnection] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<"idle" | "success" | "error">("idle")

  const handleSave = async () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("backend_url", backendUrl)
      const { backendAPI } = await import("@/lib/api")
      backendAPI.updateBackendUrl(backendUrl)
    }
    setIsConfigOpen(false)
    await testConnection()
  }

  const testConnection = async () => {
    if (!backendUrl.trim()) {
      setConnectionStatus("error")
      return
    }

    setIsTestingConnection(true)
    setConnectionStatus("idle")

    try {
      const { backendAPI } = await import("@/lib/api")
      backendAPI.updateBackendUrl(backendUrl)
      const isConnected = await backendAPI.testConnection()
      setConnectionStatus(isConnected ? "success" : "error")
    } catch (error) {
      console.error("Connection test failed:", error)
      setConnectionStatus("error")
    } finally {
      setIsTestingConnection(false)
    }
  }

  const copyColabCode = async () => {
    const colabCode = `# AI Venture Agent - Colab Setup
# Run this in your Google Colab notebook

!pip install fastapi uvicorn pyngrok langgraph langchain-google-genai langchain-tavily

import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from langgraph.prebuilt import create_react_agent
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_tavily import TavilySearch
from langgraph.checkpoint.memory import MemorySaver
from pyngrok import ngrok
import json
import threading
import uvicorn

# Set your API keys here
os.environ["GOOGLE_API_KEY"] = "your-google-api-key"
os.environ["TAVILY_API_KEY"] = "your-tavily-api-key"
os.environ["LANGSMITH_TRACING"] = "true"
os.environ["LANGSMITH_API_KEY"] = "your-langsmith-api-key"

# Initialize model and tools
model = ChatGoogleGenerativeAI(model="gemini-2.0-flash-exp")
search = TavilySearch(max_results=3)
tools = [search]
memory = MemorySaver()
agent_executor = create_react_agent(model, tools, checkpointer=memory)

# FastAPI app
app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AI Venture Agent"}

@app.post("/agent")
async def run_agent(request: Request):
    data = await request.json()
    user_input = data.get("input", "")
    thread_id = data.get("thread_id", "default")

    async def stream_response():
        config = {"configurable": {"thread_id": thread_id}}
        input_message = {"role": "user", "content": user_input}
        
        for step in agent_executor.stream({"messages": [input_message]}, config, stream_mode="values"):
            last_message = step["messages"][-1]
            response = {
                "message": str(last_message.content),
                "structured": {
                    "risk_assessment": {"financial": 5, "market": 3, "technical": 4},
                    "recommendations": "Consider focusing on product-market fit before scaling.",
                    "blockchain_insight": "Current market conditions favor utility tokens over speculative assets."
                }
            }
            yield json.dumps(response) + "\\n"

    return StreamingResponse(stream_response(), media_type="text/event-stream")

# Set your ngrok auth token
ngrok.set_auth_token("your-ngrok-auth-token")

def run_server():
    uvicorn.run(app, host="0.0.0.0", port=8000)

# Start server in background
threading.Thread(target=run_server, daemon=True).start()

# Create public tunnel
public_url = ngrok.connect(8000)
print(f"🚀 Your backend is running at: {public_url}")
print(f"📋 Copy this URL to your frontend config: {public_url}")
`

    try {
      await navigator.clipboard.writeText(colabCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy code:", err)
    }
  }

  return (
    <>
      <Button
        onClick={() => setIsConfigOpen(true)}
        variant="outline"
        size="sm"
        className="fixed top-4 right-4 z-50 bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
      >
        <Settings size={16} className="mr-2" />
        Config
      </Button>

      {isConfigOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl bg-gray-800 border-gray-700 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle className="text-white">Backend Configuration</CardTitle>
              <CardDescription className="text-gray-400">
                Set up your Colab backend to connect with the AI Venture Agent
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current URL Input */}
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Backend URL (from your ngrok tunnel)</label>
                <div className="flex gap-2">
                  <Input
                    value={backendUrl}
                    onChange={(e) => setBackendUrl(e.target.value)}
                    placeholder="https://your-ngrok-url.ngrok.io"
                    className="bg-gray-700 border-gray-600 text-white flex-1"
                  />
                  <Button
                    onClick={testConnection}
                    disabled={isTestingConnection || !backendUrl.trim()}
                    variant="outline"
                    className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                  >
                    {isTestingConnection ? "Testing..." : "Test"}
                  </Button>
                </div>
                {connectionStatus !== "idle" && (
                  <div className={`text-sm mt-2 ${connectionStatus === "success" ? "text-green-400" : "text-red-400"}`}>
                    {connectionStatus === "success" ? "✓ Connection successful!" : "✗ Connection failed"}
                  </div>
                )}
              </div>

              {/* Colab Setup Instructions */}
              <div className="space-y-3">
                <h3 className="text-white font-semibold">Setup Instructions:</h3>
                <ol className="text-sm text-gray-300 space-y-2 list-decimal list-inside">
                  <li>Open Google Colab and create a new notebook</li>
                  <li>Copy and run the code below in your Colab cell</li>
                  <li>Replace the API keys with your actual keys</li>
                  <li>Get your ngrok auth token from ngrok.com</li>
                  <li>Copy the generated URL and paste it above</li>
                </ol>
              </div>

              {/* Copy Code Button */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-white font-medium">Colab Code:</h4>
                  <Button
                    onClick={copyColabCode}
                    variant="outline"
                    size="sm"
                    className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                  >
                    {copied ? (
                      <>
                        <Check size={14} className="mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy size={14} className="mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </div>
                <div className="bg-gray-900 p-3 rounded text-xs text-gray-300 max-h-40 overflow-y-auto">
                  <pre className="whitespace-pre-wrap">
                    {`# AI Venture Agent - Colab Setup
# Run this in your Google Colab notebook

!pip install fastapi uvicorn pyngrok langgraph langchain-google-genai langchain-tavily

import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from langgraph.prebuilt import create_react_agent
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_tavily import TavilySearch
from langgraph.checkpoint.memory import MemorySaver
from pyngrok import ngrok
import json
import threading
import uvicorn

# Set your API keys here
os.environ["GOOGLE_API_KEY"] = "your-google-api-key"
os.environ["TAVILY_API_KEY"] = "your-tavily-api-key"
os.environ["LANGSMITH_TRACING"] = "true"
os.environ["LANGSMITH_API_KEY"] = "your-langsmith-api-key"

# Initialize model and tools
model = ChatGoogleGenerativeAI(model="gemini-2.0-flash-exp")
search = TavilySearch(max_results=3)
tools = [search]
memory = MemorySaver()
agent_executor = create_react_agent(model, tools, checkpointer=memory)

# FastAPI app
app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AI Venture Agent"}

@app.post("/agent")
async def run_agent(request: Request):
    data = await request.json()
    user_input = data.get("input", "")
    thread_id = data.get("thread_id", "default")

    async def stream_response():
        config = {"configurable": {"thread_id": thread_id}}
        input_message = {"role": "user", "content": user_input}
        
        for step in agent_executor.stream({"messages": [input_message]}, config, stream_mode="values"):
            last_message = step["messages"][-1]
            response = {
                "message": str(last_message.content),
                "structured": {
                    "risk_assessment": {"financial": 5, "market": 3, "technical": 4},
                    "recommendations": "Consider focusing on product-market fit before scaling.",
                    "blockchain_insight": "Current market conditions favor utility tokens over speculative assets."
                }
            }
            yield json.dumps(response) + "\\n"

    return StreamingResponse(stream_response(), media_type="text/event-stream")

# Set your ngrok auth token
ngrok.set_auth_token("your-ngrok-auth-token")

def run_server():
    uvicorn.run(app, host="0.0.0.0", port=8000)

# Start server in background
threading.Thread(target=run_server, daemon=True).start()

# Create public tunnel
public_url = ngrok.connect(8000)
print(f"🚀 Your backend is running at: {public_url}")
print(f"📋 Copy this URL to your frontend config: {public_url}")
`}
                  </pre>
                </div>
              </div>

              {/* Helpful Links */}
              <div className="space-y-2">
                <h4 className="text-white font-medium">Helpful Links:</h4>
                <div className="space-y-1">
                  <a
                    href="https://colab.research.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-400 hover:underline text-sm"
                  >
                    <ExternalLink size={12} />
                    Google Colab
                  </a>
                  <a
                    href="https://ngrok.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-400 hover:underline text-sm"
                  >
                    <ExternalLink size={12} />
                    ngrok (for tunneling)
                  </a>
                  <a
                    href="https://console.cloud.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-400 hover:underline text-sm"
                  >
                    <ExternalLink size={12} />
                    Google Cloud (for Gemini API)
                  </a>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button onClick={handleSave} className="flex-1">
                  Save Configuration
                </Button>
                <Button
                  onClick={() => setIsConfigOpen(false)}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
