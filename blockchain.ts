export interface CryptoPrice {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
  volume_24h: number
}

export interface BlockchainInsight {
  trend: "bullish" | "bearish" | "neutral"
  confidence: number
  key_factors: string[]
  monetization_opportunities: string[]
  risk_factors: string[]
}

export class BlockchainAPI {
  private static readonly COINGECKO_BASE = "https://api.coingecko.com/api/v3"

  static async getCryptoPrices(coins: string[] = ["bitcoin", "ethereum", "solana", "cardano"]): Promise<CryptoPrice[]> {
    try {
      const coinIds = coins.join(",")
      const response = await fetch(
        `${this.COINGECKO_BASE}/coins/markets?vs_currency=usd&ids=${coinIds}&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=24h`,
      )

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Error fetching crypto prices:", error)
      // Return mock data as fallback
      return [
        {
          id: "bitcoin",
          symbol: "btc",
          name: "Bitcoin",
          current_price: 45000,
          price_change_percentage_24h: 2.5,
          market_cap: 850000000000,
          volume_24h: 25000000000,
        },
        {
          id: "ethereum",
          symbol: "eth",
          name: "Ethereum",
          current_price: 2800,
          price_change_percentage_24h: -1.2,
          market_cap: 340000000000,
          volume_24h: 15000000000,
        },
      ]
    }
  }

  static async getBlockchainTrends(): Promise<BlockchainInsight> {
    // This would typically call a blockchain analytics API
    // For now, we'll return structured insights that the AI agent can use
    return {
      trend: "bullish",
      confidence: 0.75,
      key_factors: [
        "Institutional adoption increasing",
        "DeFi TVL growing steadily",
        "NFT market stabilizing",
        "Layer 2 solutions gaining traction",
      ],
      monetization_opportunities: [
        "DeFi yield farming protocols",
        "NFT marketplace development",
        "Blockchain-as-a-Service platforms",
        "Crypto payment integration",
        "Tokenization of real-world assets",
      ],
      risk_factors: [
        "Regulatory uncertainty",
        "Market volatility",
        "Technical scalability challenges",
        "Security vulnerabilities",
      ],
    }
  }

  static generateTokenomicsAdvice(startupType: string, fundingStage: string): string {
    const advice = {
      "early-stage": {
        saas: "Consider utility tokens for platform access and governance. Implement token-gated features and community rewards.",
        fintech: "Explore payment tokens or stablecoins. Focus on transaction fee models and liquidity incentives.",
        healthcare:
          "Data privacy tokens for secure health records. Consider research incentive tokens for clinical trials.",
        default: "Start with simple utility tokens. Focus on product-market fit before complex tokenomics.",
      },
      "growth-stage": {
        saas: "Implement sophisticated governance tokens. Consider token buyback mechanisms and staking rewards.",
        fintech: "Launch native tokens with DeFi integrations. Explore yield farming and liquidity mining.",
        healthcare: "Create ecosystem tokens connecting patients, providers, and researchers.",
        default: "Develop multi-token ecosystem. Consider governance, utility, and reward tokens.",
      },
    }

    const stage = advice[fundingStage as keyof typeof advice] || advice["early-stage"]
    return stage[startupType as keyof typeof stage] || stage["default"]
  }
}
