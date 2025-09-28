"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Coins, RefreshCw } from "lucide-react"
import { BlockchainAPI, type CryptoPrice, type BlockchainInsight } from "@/lib/blockchain"

export default function BlockchainDashboard() {
  const [cryptoPrices, setCryptoPrices] = useState<CryptoPrice[]>([])
  const [blockchainInsights, setBlockchainInsights] = useState<BlockchainInsight | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [prices, insights] = await Promise.all([
        BlockchainAPI.getCryptoPrices(),
        BlockchainAPI.getBlockchainTrends(),
      ])
      setCryptoPrices(prices)
      setBlockchainInsights(insights)
      setLastUpdated(new Date())
    } catch (error) {
      console.error("Error fetching blockchain data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }

  const formatMarketCap = (marketCap: number) => {
    if (marketCap >= 1e12) return `$${(marketCap / 1e12).toFixed(1)}T`
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(1)}B`
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(1)}M`
    return `$${marketCap.toLocaleString()}`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Blockchain Intelligence</h2>
        <div className="flex items-center gap-2">
          {lastUpdated && <span className="text-xs text-gray-400">Updated: {lastUpdated.toLocaleTimeString()}</span>}
          <Button
            onClick={fetchData}
            disabled={isLoading}
            variant="outline"
            size="sm"
            className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
          >
            {isLoading ? <RefreshCw size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          </Button>
        </div>
      </div>

      {/* Market Overview */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-purple-400 flex items-center gap-2">
            <Coins size={16} />
            Crypto Market Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cryptoPrices.map((coin) => (
              <div key={coin.id} className="bg-gray-900 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-white">{coin.symbol.slice(0, 2).toUpperCase()}</span>
                    </div>
                    <span className="font-medium text-white">{coin.name}</span>
                  </div>
                  <Badge
                    variant={coin.price_change_percentage_24h >= 0 ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {coin.price_change_percentage_24h >= 0 ? (
                      <TrendingUp size={10} className="mr-1" />
                    ) : (
                      <TrendingDown size={10} className="mr-1" />
                    )}
                    {Math.abs(coin.price_change_percentage_24h).toFixed(1)}%
                  </Badge>
                </div>
                <div className="space-y-1">
                  <div className="text-lg font-bold text-white">{formatPrice(coin.current_price)}</div>
                  <div className="text-xs text-gray-400">MCap: {formatMarketCap(coin.market_cap)}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market Insights */}
      {blockchainInsights && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-yellow-400 flex items-center gap-2">
                <BarChart3 size={16} />
                Market Sentiment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white">Overall Trend:</span>
                <Badge
                  variant={
                    blockchainInsights.trend === "bullish"
                      ? "default"
                      : blockchainInsights.trend === "bearish"
                        ? "destructive"
                        : "secondary"
                  }
                  className="capitalize"
                >
                  {blockchainInsights.trend}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white">Confidence:</span>
                <span className="text-green-400 font-bold">{(blockchainInsights.confidence * 100).toFixed(0)}%</span>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white mb-2">Key Factors:</h4>
                <ul className="space-y-1">
                  {blockchainInsights.key_factors.map((factor, index) => (
                    <li key={index} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-green-400 mt-1">•</span>
                      {factor}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-green-400 flex items-center gap-2">
                <DollarSign size={16} />
                Monetization Opportunities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {blockchainInsights.monetization_opportunities.map((opportunity, index) => (
                  <li key={index} className="text-sm text-gray-300 flex items-start gap-2">
                    <span className="text-green-400 mt-1">💡</span>
                    {opportunity}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Risk Factors */}
      {blockchainInsights && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-red-400 flex items-center gap-2">
              <TrendingDown size={16} />
              Risk Factors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {blockchainInsights.risk_factors.map((risk, index) => (
                <div key={index} className="flex items-start gap-2 p-3 bg-gray-900 rounded-lg">
                  <span className="text-red-400 mt-1">⚠️</span>
                  <span className="text-sm text-gray-300">{risk}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
