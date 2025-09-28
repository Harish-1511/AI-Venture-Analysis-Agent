import type { AgentResponse } from "./api"

export const demoResponses: Record<string, AgentResponse[]> = {
  healthcare: [
    {
      message: "Analyzing your AI healthcare startup...",
      structured: {
        risk_assessment: {
          financial: 7,
          market: 6,
          technical: 5,
          regulatory: 9,
        },
        recommendations:
          "Healthcare AI has high regulatory barriers. Focus on FDA compliance early and consider partnerships with established healthcare providers.",
        blockchain_insight:
          "Healthcare data tokenization could provide additional revenue streams through secure patient data sharing.",
      },
    },
    {
      message:
        "Your $2M Series A funding request appears reasonable for a healthcare AI startup. Key considerations: 1) Regulatory compliance costs are typically 20-30% of development budget, 2) Clinical validation timelines extend 12-18 months beyond typical SaaS, 3) Customer acquisition in healthcare requires specialized sales teams with medical backgrounds.",
      structured: {
        risk_assessment: {
          financial: 6,
          market: 7,
          technical: 5,
          regulatory: 9,
        },
        recommendations:
          "Allocate 30% of funding for regulatory compliance. Build relationships with key opinion leaders in your target medical specialty. Consider revenue-based financing for later stages.",
        blockchain_insight:
          "Smart contracts could automate compliance reporting and reduce regulatory overhead by 15-20%.",
      },
    },
  ],
  fintech: [
    {
      message: "Evaluating bootstrap vs VC funding for fintech...",
      structured: {
        risk_assessment: {
          financial: 5,
          market: 8,
          technical: 6,
          regulatory: 7,
        },
        recommendations:
          "Fintech benefits from VC networks for regulatory guidance and banking partnerships. However, bootstrap if you have strong unit economics and can achieve profitability within 18 months.",
        blockchain_insight:
          "DeFi integration could reduce traditional banking dependencies and operational costs by 25-40%.",
      },
    },
  ],
  blockchain: [
    {
      message: "Current blockchain monetization landscape analysis...",
      structured: {
        risk_assessment: {
          financial: 6,
          market: 7,
          technical: 8,
          regulatory: 8,
        },
        recommendations:
          "Focus on utility tokens over speculative assets. Real-world asset tokenization and DeFi yield farming show strongest growth potential in 2024.",
        blockchain_insight:
          "Layer 2 solutions offer 90% cost reduction for transactions. Consider Polygon, Arbitrum, or Optimism for scalable applications.",
        crypto_prices: {
          bitcoin: 45000,
          ethereum: 2800,
          polygon: 0.85,
        },
      },
    },
  ],
  saas: [
    {
      message: "Analyzing SaaS platform market risks...",
      structured: {
        risk_assessment: {
          financial: 4,
          market: 6,
          technical: 5,
          regulatory: 3,
        },
        recommendations:
          "SaaS has predictable revenue models but high competition. Focus on niche markets, strong customer success, and negative churn through expansion revenue.",
        blockchain_insight:
          "Blockchain-based subscription management could reduce payment processing fees and enable global micropayments.",
      },
    },
  ],
}

export function getDemoResponse(input: string): AgentResponse[] {
  const lowerInput = input.toLowerCase()

  if (lowerInput.includes("healthcare") || lowerInput.includes("medical")) {
    return demoResponses.healthcare
  } else if (lowerInput.includes("fintech") || lowerInput.includes("bootstrap") || lowerInput.includes("funding")) {
    return demoResponses.fintech
  } else if (lowerInput.includes("blockchain") || lowerInput.includes("crypto")) {
    return demoResponses.blockchain
  } else if (lowerInput.includes("saas") || lowerInput.includes("risk")) {
    return demoResponses.saas
  }

  // Default response
  return [
    {
      message:
        "I'm an AI Venture Agent specialized in startup analysis and blockchain monetization. I can help you with funding strategies, market analysis, risk assessment, and identifying blockchain opportunities for your business.",
      structured: {
        risk_assessment: {
          financial: 5,
          market: 5,
          technical: 5,
          regulatory: 5,
        },
        recommendations:
          "Please provide more details about your startup, funding stage, or specific questions you'd like me to analyze.",
        blockchain_insight:
          "Consider how blockchain technology could enhance your business model through tokenization, smart contracts, or decentralized finance integration.",
      },
    },
  ]
}
