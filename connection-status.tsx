"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Wifi, WifiOff, RefreshCw } from "lucide-react"
import { backendAPI } from "@/lib/api"

export default function ConnectionStatus() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null)
  const [isChecking, setIsChecking] = useState(false)

  const checkConnection = async () => {
    setIsChecking(true)
    try {
      const connected = await backendAPI.testConnection()
      setIsConnected(connected)
    } catch (error) {
      setIsConnected(false)
    } finally {
      setIsChecking(false)
    }
  }

  useEffect(() => {
    checkConnection()
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="fixed top-4 left-4 z-50 flex items-center gap-2">
      <Badge
        variant={isConnected === true ? "default" : "destructive"}
        className={`flex items-center gap-1 ${
          isConnected === true
            ? "bg-green-600 hover:bg-green-700"
            : isConnected === false
              ? "bg-red-600 hover:bg-red-700"
              : "bg-yellow-600 hover:bg-yellow-700"
        }`}
      >
        {isConnected === true ? <Wifi size={12} /> : <WifiOff size={12} />}
        {isConnected === null ? "Checking..." : isConnected ? "Connected" : "Disconnected"}
      </Badge>

      <Button
        onClick={checkConnection}
        disabled={isChecking}
        variant="outline"
        size="sm"
        className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
      >
        {isChecking ? <RefreshCw size={12} className="animate-spin" /> : <RefreshCw size={12} />}
      </Button>
    </div>
  )
}
