"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, CheckCircle, DollarSign, BarChart3, Target, TrendingDown } from "lucide-react"

interface StructuredOutputProps {
  data: {
    risk_assessment?: {
      financial?: number
      market?: number
      technical?: number
      regulatory?: number
      content?: string // Added content field for text-based risk assessment
    }
    recommendations?: string
    blockchain_insight?: string
    crypto_prices?: Record<string, number>
    market_analysis?: string // Added market analysis field
  }
}

export default function StructuredOutput({ data }: StructuredOutputProps) {
  const getRiskColor = (score: number) => {
    if (score <= 3) return "text-green-400"
    if (score <= 6) return "text-yellow-400"
    return "text-red-400"
  }

  const getRiskIcon = (score: number) => {
    if (score <= 3) return <CheckCircle size={16} className="text-green-400" />
    if (score <= 6) return <AlertTriangle size={16} className="text-yellow-400" />
    return <AlertTriangle size={16} className="text-red-400" />
  }

  const getRiskLabel = (score: number) => {
    if (score <= 3) return "Low Risk"
    if (score <= 6) return "Medium Risk"
    return "High Risk"
  }

  const parseRiskFromText = (text: string) => {
    const risks = []
    const lines = text.split("\n")

    for (const line of lines) {
      if (line.includes("Risk:")) {
        const riskType = line.split("Risk:")[0].trim()
        const riskLevel = line.toLowerCase().includes("high")
          ? "High"
          : line.toLowerCase().includes("medium")
            ? "Medium"
            : "Low"
        const riskScore = riskLevel === "High" ? 8 : riskLevel === "Medium" ? 5 : 2

        risks.push({
          type: riskType,
          level: riskLevel,
          score: riskScore,
          description: line.split("Risk:")[1]?.split("-")[1]?.trim() || "",
        })
      }
    }

    return risks
  }

  return (
    <div className="mt-4 space-y-4">
      {/* Risk Assessment */}
      {data.risk_assessment && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-red-400 flex items-center gap-2 text-sm">
              <AlertTriangle size={16} />
              Risk Assessment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.risk_assessment.content ? (
              <div className="space-y-3">
                {parseRiskFromText(data.risk_assessment.content).map((risk, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getRiskIcon(risk.score)}
                        <span className="text-sm text-white font-medium">{risk.type}</span>
                      </div>
                      <Badge variant="outline" className={`${getRiskColor(risk.score)} border-current`}>
                        {risk.level} Risk
                      </Badge>
                    </div>
                    {risk.description && <p className="text-xs text-gray-300 ml-6">{risk.description}</p>}
                    <Progress value={risk.score * 10} className="h-2" />
                  </div>
                ))}
                <div className="mt-3 p-3 bg-gray-900 rounded-lg">
                  <p className="text-xs text-gray-300 leading-relaxed">{data.risk_assessment.content}</p>
                </div>
              </div>
            ) : (
              // Original numeric risk assessment
              Object.entries(data.risk_assessment)
                .filter(([key]) => key !== "content")
                .map(([key, value]) => (
                  <div key={key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getRiskIcon(value as number)}
                        <span className="text-sm text-white capitalize">{key}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`${getRiskColor(value as number)} border-current`}>
                          {getRiskLabel(value as number)}
                        </Badge>
                        <span className={`font-bold text-sm ${getRiskColor(value as number)}`}>{value}/10</span>
                      </div>
                    </div>
                    <Progress value={(value as number) * 10} className="h-2" />
                  </div>
                ))
            )}
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {data.recommendations && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-blue-400 flex items-center gap-2 text-sm">
              <Target size={16} />
              Strategic Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-200 leading-relaxed space-y-2">
              {data.recommendations.split("\n").map((line, index) => {
                if (line.trim().startsWith("✅")) {
                  return (
                    <div key={index} className="flex items-start gap-2 text-green-400">
                      <CheckCircle size={14} className="mt-0.5 flex-shrink-0" />
                      <span>{line.replace("✅", "").trim()}</span>
                    </div>
                  )
                } else if (line.trim().startsWith("❌")) {
                  return (
                    <div key={index} className="flex items-start gap-2 text-red-400">
                      <TrendingDown size={14} className="mt-0.5 flex-shrink-0" />
                      <span>{line.replace("❌", "").trim()}</span>
                    </div>
                  )
                } else if (line.trim().startsWith("-")) {
                  return (
                    <div key={index} className="flex items-start gap-2 ml-2">
                      <span className="text-gray-400 mt-1">•</span>
                      <span>{line.replace("-", "").trim()}</span>
                    </div>
                  )
                } else if (line.trim()) {
                  return (
                    <p key={index} className="font-medium">
                      {line.trim()}
                    </p>
                  )
                }
                return null
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Blockchain Insights */}
      {data.blockchain_insight && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-yellow-400 flex items-center gap-2 text-sm">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z" />
              </svg>
              Blockchain Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-200 leading-relaxed">
              {data.blockchain_insight.split("\n").map((line, index) => (
                <p key={index} className="mb-2 last:mb-0">
                  {line.trim()}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Market Analysis */}
      {data.market_analysis && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-green-400 flex items-center gap-2 text-sm">
              <BarChart3 size={16} />
              Market Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-200 leading-relaxed">
              {data.market_analysis.split("\n").map((line, index) => (
                <p key={index} className="mb-2 last:mb-0">
                  {line.trim()}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Crypto Prices */}
      {data.crypto_prices && Object.keys(data.crypto_prices).length > 0 && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-purple-400 flex items-center gap-2 text-sm">
              <DollarSign size={16} />
              Current Crypto Prices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(data.crypto_prices).map(([coin, price]) => (
                <div key={coin} className="flex items-center justify-between bg-gray-900 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-white">{coin.slice(0, 2).toUpperCase()}</span>
                    </div>
                    <span className="text-sm font-medium text-white uppercase">{coin}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-green-400">
                      ${typeof price === "number" ? price.toLocaleString() : price}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
