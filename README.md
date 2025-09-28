# AI Venture Agent

AI-powered venture capital analysis platform that provides multi-expert investment analysis for startups using advanced AI techniques, including traditional models and Retrieval-Augmented Generation (RAG) with a local vector database. This platform is designed to assist startups and investors by evaluating pitches with comprehensive risk assessments, market analysis, and funding strategy recommendations.

## Features
🔍 **Automated Startup Analysis** - Fetches and analyzes startup data using real-time web searches and internal knowledge bases.
👥 **Multi-Expert Analysis** - Leverages multiple AI experts (Risk Assessor, Strategy Advisor, Market Analyst) with diverse investment perspectives.
🧠 **RAG Integration** - Enhances analysis with a local FAISS vector database containing contextual knowledge for risk assessment.
🤖 **Single AI Model** - Utilizes Gemini-2.5-flash via Google API for all generative tasks, ensuring consistency and performance.
📊 **Investment Strategies** - Provides detailed analysis for bootstrapping, VC funding, and growth strategies based on financial metrics.
⚡ **Real-time Processing** - Delivers asynchronous analysis with streamed updates for dynamic user interaction.
🔄 **Retry Functionality** - Supports re-evaluation of failed analyses through the multi-expert workflow.

## Tech Stack
- **Frontend**: Next.js 15, React, TypeScript, SCSS
- **AI Model**: Gemini-2.5-flash via Google API
- **Vector DB**: FAISS (local) for RAG functionality
- **Tools**: Tavily Search API for real-time data, LangChain for workflow orchestration
- **Deployment**: Google Colab (development), Vercel-ready (production)

## Getting Started

### Prerequisites
API Keys: You'll need API keys for:
- Google Gemini API (for AI model and embeddings)
- Tavily API (for real-time web search)
- LangSmith API (for tracing and memory)

Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_LOGS=true
NEXT_PUBLIC_SHOW_MODELS=true
AI Model API Keys
LANGSMITH_API_KEY=your_langsmith_api_key
TAVILY_API_KEY=your_tavily_api_key
GOOGLE_API_KEY=your_google_api_key
text#### Installation
```bash
npm install
Run Development Server
bashnpm run dev
Build for Production
bashnpm run build
Run Linter
bashnpm run lint
Open http://localhost:3000 to see the application.
Usage

Select Model - Gemini-2.5-flash is the default and only model supported.
Choose Experts - Activate Risk Assessor, Strategy Advisor, and Market Analyst for analysis.
Analyze Startups - Input a startup pitch (e.g., "AI platform for personalized fitness coaching, 10k MAU, $50k monthly revenue, $80k expenses, seeking $2M Series A from VCs") and click "Analyze".
View Results - Review detailed reports including risk assessments, financial strategies, and market insights.
Retry Failed - Re-run analysis if an expert step fails.

Expert Analysis
The platform includes specialized investment experts:

Risk Assessor: Evaluates market, team, financial, and legal risks using RAG with a knowledge base.
Strategy Advisor: Recommends VC vs. bootstrapping strategies based on financial metrics.
Market Analyst: Provides market opportunity and competitor analysis using Tavily search.

Each expert delivers:

Investment decision (e.g., INVEST/PASS)
Detailed reasoning and analysis
Risk assessment with mitigation strategies
Strategic funding recommendations

Development

With Hot Reload: npm run dev
Type Checking: Included in npm run build
Linting: npm run lint

Deployment
The application is optimized for deployment on Vercel:

Connect your repository to Vercel.
Add environment variables in the Vercel dashboard (matching .env.local).
Deploy automatically on push to the main branch.

Colab Notebook
The AI Venture Agent is developed and tested in a Google Colab notebook. Key cells include:
Cell 1: Install Dependencies
python!pip install -qU langgraph langchain-tavily langgraph-checkpoint-sqlite langchain-community faiss-cpu langchain-google-genai langchain-huggingface sentence-transformers python-dotenv
Cell 2: Import Libraries and Set Up API Keys
pythonimport getpass
import os
from langchain_tavily import TavilySearch
from langchain_core.tools import tool
# ... (other imports)
os.environ["LANGSMITH_TRACING"] = "true"
os.environ["LANGSMITH_API_KEY"] = getpass.getpass("Enter LangSmith API key: ")
os.environ["TAVILY_API_KEY"] = getpass.getpass("Enter Tavily API key: ")
os.environ["GOOGLE_API_KEY"] = getpass.getpass("Enter Google Gemini API key: ")
Cell 3: Define Tools
pythonsearch = TavilySearch(max_results=3)
@tool
def calculate_financial_metrics(monthly_revenue: float, monthly_expenses: float, funding_asked: float = 0) -> str:
    """Calculates basic financial metrics for a startup."""
    burn_rate = monthly_expenses - monthly_revenue
    runway_months = 12 if burn_rate <= 0 else (funding_asked / burn_rate) if funding_asked > 0 else 0
    valuation_multiple = monthly_revenue * 10 if monthly_revenue > 0 else 0
    return f"- Burn Rate: ${burn_rate:,.0f}/month\n- Runway: {runway_months} months (post-funding)\n- Valuation: ${valuation_multiple:,.0f} (10x revenue)"
tools = [search, calculate_financial_metrics]
Cell 4: Set Up RAG
pythonfrom langchain_core.documents import Document
sample_docs = [
    "VC Risks: Market risk - Validate product-market fit early. Team risk - Founders with expertise reduce failure by 20%. Legal: IP protection is critical.",
    "Funding Paths: VC - Pros: Scaling, networks. Cons: Dilution, pressure. Bootstrapping - Pros: Control. Cons: Slow growth.",
    "Diligence: Assess traction, moat, exit potential. Use ARR multiples for SaaS."
]
# ... (document splitting, FAISS setup, RAG chain)
Cell 5: Initialize Model
pythonmodel = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
model_with_tools = model.bind_tools(tools)
Cell 6: Build Multi-Expert Agents with LangGraph
pythonclass AgentState(TypedDict):
    messages: List[BaseMessage]
    pitch: str
# ... (expert node definitions, workflow setup)
Cell 7: Demo the Agent
pythonconfig = {"configurable": {"thread_id": "venture_thread"}}
sample_pitch = "AI platform for personalized fitness coaching, 10k MAU, $50k monthly revenue, $80k expenses, seeking $2M Series A from VCs."
for step in agent_executor.stream({"messages": [HumanMessage(content=sample_pitch)], "pitch": sample_pitch}, config, stream_mode="values"):
    if "messages" in step and step["messages"]:
        step["messages"][-1].pretty_print()
Notes

The platform is currently designed for development in Google Colab with plans for Vercel deployment.
Financial metric calculations (e.g., burn rate, runway) are based on provided pitch data and may require refinement for accuracy.
The RAG knowledge base is sample-based; expand it with domain-specific documents for better context.