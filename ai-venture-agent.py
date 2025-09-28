#!/usr/bin/env python3
"""
AI Venture Agent - LangGraph Multi-Expert Analysis System
Integrates with Next.js frontend to provide comprehensive startup pitch analysis
"""

import os
import sys
import json
import re
from typing import TypedDict, List, Dict, Any
import asyncio
from datetime import datetime

# Install required packages if not available
def install_packages():
    import subprocess
    packages = [
        "langgraph", "langchain-tavily", "langgraph-checkpoint-sqlite", 
        "langchain-community", "faiss-cpu", "langchain-google-genai", 
        "langchain-huggingface", "sentence-transformers", "python-dotenv"
    ]
    for package in packages:
        try:
            __import__(package.replace('-', '_'))
        except ImportError:
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])

# Install packages first
install_packages()

# Now import the required modules
from langchain_tavily import TavilySearch
from langchain_core.tools import tool
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from langchain_core.messages import HumanMessage, AIMessage, BaseMessage
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode, tools_condition
from langgraph.checkpoint.memory import MemorySaver
from langchain_core.documents import Document

# Configuration
class Config:
    # API Keys - These should be set as environment variables
    LANGCHAIN_API_KEY = os.getenv("LANGCHAIN_API_KEY")
    TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

# Set environment variables
os.environ["LANGSMITH_TRACING"] = "true"
os.environ["LANGSMITH_API_KEY"] = Config.LANGSMITH_API_KEY
os.environ["TAVILY_API_KEY"] = Config.TAVILY_API_KEY
os.environ["GOOGLE_API_KEY"] = Config.GOOGLE_API_KEY

# Define Tools
search = TavilySearch(max_results=3)

@tool
def calculate_financial_metrics(monthly_revenue: float, monthly_expenses: float, funding_asked: float = 0) -> str:
    """Calculates basic financial metrics for a startup."""
    burn_rate = monthly_expenses - monthly_revenue
    runway_months = 12 if burn_rate <= 0 else (funding_asked / burn_rate) if funding_asked > 0 else 0
    valuation_multiple = monthly_revenue * 10 if monthly_revenue > 0 else 0
    return f"- Burn Rate: ${burn_rate:,.0f}/month\n- Runway: {runway_months} months (post-funding)\n- Valuation: ${valuation_multiple:,.0f} (10x revenue)"

tools = [search, calculate_financial_metrics]

# Set Up RAG for Contextual Risk Assessment
sample_docs = [
    "VC Risks: Market risk - Validate product-market fit early. Team risk - Founders with expertise reduce failure by 20%. Legal: IP protection is critical.",
    "Funding Paths: VC - Pros: Scaling, networks. Cons: Dilution, pressure. Bootstrapping - Pros: Control. Cons: Slow growth.",
    "Diligence: Assess traction, moat, exit potential. Use ARR multiples for SaaS."
]

# Load and split docs
text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
docs = []
for doc in sample_docs:
    splits = text_splitter.split_text(doc)
    docs.extend([Document(page_content=split) for split in splits])

# Local Embeddings
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
vectorstore = FAISS.from_documents(docs, embeddings)
retriever = vectorstore.as_retriever(search_kwargs={"k": 3})

# RAG Chain
rag_prompt = ChatPromptTemplate.from_template(
    "Assess risks for this pitch: {pitch}\nContext: {context}\nRisk report: High/Med/Low risks (market, team, financial, legal). Suggest mitigations."
)

def format_docs(docs_list):
    return "\n\n".join([doc.page_content for doc in docs_list])

rag_chain = (
    {"context": retriever | format_docs, "pitch": RunnablePassthrough()}
    | rag_prompt
    | ChatGoogleGenerativeAI(model="gemini-2.5-flash")
    | StrOutputParser()
)

# Initialize the Language Model
model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
model_with_tools = model.bind_tools(tools)

# Build Multi-Expert Agents with LangGraph
class AgentState(TypedDict):
    messages: List[BaseMessage]
    pitch: str

# Expert Nodes
def risk_assessor(state: AgentState) -> AgentState:
    pitch = state["pitch"]
    risk_report = rag_chain.invoke(pitch)
    return {"messages": state["messages"] + [AIMessage(content=f"Risk Report:\n{risk_report}")], "pitch": pitch}

def strategy_advisor(state: AgentState) -> AgentState:
    pitch = state["pitch"]
    revenue_match = re.search(r'revenue\D*\$?([\d,]+)', pitch, re.IGNORECASE)
    expenses_match = re.search(r'expenses\D*\$?([\d,]+)', pitch, re.IGNORECASE)
    funding_match = re.search(r'seeking \$?([\d,]+)', pitch, re.IGNORECASE)
    
    monthly_revenue = float(revenue_match.group(1).replace(',', '')) if revenue_match else 0
    monthly_expenses = float(expenses_match.group(1).replace(',', '')) if expenses_match else 0
    funding_asked = float(funding_match.group(1).replace(',', '')) if funding_match else 0
    
    fin_metrics = calculate_financial_metrics.invoke({
        "monthly_revenue": monthly_revenue, 
        "monthly_expenses": monthly_expenses, 
        "funding_asked": funding_asked
    })
    
    strategy_prompt = f"Pitch: {pitch}\nFinancials: {fin_metrics}\nRecommend VC vs Bootstrapping with pros/cons."
    strategy = model.invoke([HumanMessage(content=strategy_prompt)]).content
    return {"messages": state["messages"] + [AIMessage(content=f"Strategy Recommendation:\n{strategy}\n{fin_metrics}")], "pitch": pitch}

def market_analyst(state: AgentState) -> AgentState:
    pitch = state["pitch"]
    query = f"Market analysis for {' '.join(pitch.split()[:3])} startup competitors 2025"
    market_data = search.invoke({"query": query})
    analysis_prompt = f"Summarize market opportunity and competitors from: {market_data}"
    analysis = model.invoke([HumanMessage(content=analysis_prompt)]).content
    return {"messages": state["messages"] + [AIMessage(content=f"Market Analysis:\n{analysis}")], "pitch": pitch}

def supervisor(state: AgentState) -> AgentState:
    return {"messages": state["messages"] + [AIMessage(content="Starting AI Venture Agent analysis. Processing through multi-experts...")], "pitch": state["pitch"]}

# Build Graph
workflow = StateGraph(AgentState)
workflow.add_node("supervisor", supervisor)
workflow.add_node("risk_assessor", risk_assessor)
workflow.add_node("strategy_advisor", strategy_advisor)
workflow.add_node("market_analyst", market_analyst)

workflow.set_entry_point("supervisor")
workflow.add_edge("supervisor", "risk_assessor")
workflow.add_edge("risk_assessor", "strategy_advisor")
workflow.add_edge("strategy_advisor", "market_analyst")
workflow.add_edge("market_analyst", END)

# Compile with memory
memory = MemorySaver()
agent_executor = workflow.compile(checkpointer=memory)

class AIVentureAgent:
    def __init__(self):
        self.agent = agent_executor
        
    def analyze_pitch(self, pitch: str, thread_id: str = "default") -> Dict[str, Any]:
        """Analyze a startup pitch using multi-expert agents"""
        config = {"configurable": {"thread_id": thread_id}}
        
        results = {
            "analysis": [],
            "timestamp": datetime.now().isoformat(),
            "thread_id": thread_id,
            "pitch": pitch
        }
        
        try:
            for step in self.agent.stream(
                {"messages": [HumanMessage(content=pitch)], "pitch": pitch},
                config,
                stream_mode="values"
            ):
                if "messages" in step and step["messages"]:
                    message = step["messages"][-1]
                    if isinstance(message, AIMessage):
                        results["analysis"].append({
                            "content": message.content,
                            "timestamp": datetime.now().isoformat()
                        })
                        
        except Exception as e:
            results["error"] = str(e)
            
        return results

# Main execution function
def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No input provided"}))
        return
        
    try:
        # Parse input from command line argument
        input_data = json.loads(sys.argv[1])
        pitch = input_data.get("input", "")
        thread_id = input_data.get("thread_id", "default")
        
        if not pitch:
            print(json.dumps({"error": "No pitch provided"}))
            return
            
        # Initialize agent and analyze
        agent = AIVentureAgent()
        result = agent.analyze_pitch(pitch, thread_id)
        
        # Output JSON result
        print(json.dumps(result, indent=2))
        
    except Exception as e:
        print(json.dumps({"error": f"Agent execution failed: {str(e)}"}))

if __name__ == "__main__":
    main()
