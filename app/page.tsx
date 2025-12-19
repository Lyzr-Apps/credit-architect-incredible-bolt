'use client'

import { useState, useCallback, useMemo } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Calculator,
  DollarSign,
  Download,
  Copy,
  Loader2,
  AlertCircle,
  CheckCircle,
  Zap,
  Database,
  Bot,
  Settings,
  TrendingUp,
  ArrowRight
} from 'lucide-react'

// Agent ID for Credit Estimation Coordinator
const AGENT_ID = '69455567d9c1eef9bdbd3e99'

// TypeScript Interfaces matching response schema
interface ParsedRequirements {
  agent_count: number
  agent_types: string[]
  knowledge_bases: {
    count: number
    details: string[]
  }
  tools: string[]
  sessions_per_month: number
  estimated_tokens_per_session: number
  special_requirements: any[]
  model_preference: null | string
  complexity_level: string
}

interface Agent {
  name: string
  type: string
  description: string
  assigned_tools: string[]
  recommended_model: string
  complexity: string
}

interface KnowledgeBase {
  name: string
  description: string
  document_count: number
  retrieval_strategy: string
  estimated_monthly_retrievals: number
}

interface Tool {
  name: string
  assigned_to_agent: string
  actions: string[]
}

interface Architecture {
  architecture_type: string
  agents: Agent[]
  knowledge_bases: KnowledgeBase[]
  tools: Tool[]
  session_strategy: string
  data_flow: string
}

interface CostItem {
  item: string
  creation: number
  monthly: number
  annual: number
}

interface CostBreakdown {
  creation_costs: {
    agents: { amount: number; details: string }
    knowledge_bases: { amount: number; details: string }
    tool_integrations: { amount: number; details: string }
    total_creation: number
  }
  monthly_operational_costs: {
    retrieval_operations: { amount: number; details: string }
    model_tokens: { amount: number; details: string }
    total_monthly: number
  }
  projections: {
    monthly: number
    annual: number
    scenarios: {
      current: number
      '50_percent_growth': number
      '100_percent_growth': number
    }
  }
  cost_breakdown_table: CostItem[]
}

interface AgentResponse {
  parsed_requirements: ParsedRequirements
  architecture: Architecture
  cost_breakdown: CostBreakdown
  summary: string
}

interface APIResponse {
  success: boolean
  response: AgentResponse
  raw_response: string
  agent_id: string
  user_id: string
  session_id: string
  timestamp: string
}

// Quick preset scenarios
const PRESETS = [
  {
    title: 'Customer Support Chatbot',
    description: 'A customer support chatbot solution with product documentation, FAQs, and troubleshooting guides. Handles customer inquiries with email and Slack integration.'
  },
  {
    title: 'RAG App',
    description: 'A Retrieval-Augmented Generation application that retrieves and synthesizes information from multiple knowledge bases to provide accurate responses.'
  },
  {
    title: 'Multi-Agent System',
    description: 'A sophisticated multi-agent system where different specialized agents handle different aspects of a workflow with inter-agent communication and shared knowledge bases.'
  }
]

// Utility function to format currency
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(value)
}

// Tooltip component
function Tooltip({ text, children }: { text: string; children: React.ReactNode }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative inline-block" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
          {text}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-900"></div>
        </div>
      )}
    </div>
  )
}

// Collapsible section component
function Collapsible({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-slate-300 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-3 flex items-center justify-between bg-slate-50 hover:bg-slate-100 transition-colors"
      >
        <span className="font-semibold text-slate-900">{title}</span>
        {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
      </button>
      {open && <div className="px-4 py-3 bg-white border-t border-slate-200">{children}</div>}
    </div>
  )
}

// Problem Statement Card component
function ProblemStatementCard({ value, onChange, onSubmit, disabled }: any) {
  const charCount = value.length
  const maxChars = 500
  const isFull = charCount >= maxChars

  return (
    <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-sm">
      <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
        <Zap className="h-5 w-5 text-purple-600" />
        Problem Statement
      </h3>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Describe your application requirements. For example: Build a customer support chatbot that answers questions using product documentation and FAQs..."
        maxLength={maxChars}
        rows={6}
        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
      />
      <div className="flex items-center justify-between mt-2">
        <span className={`text-xs ${isFull ? 'text-red-600' : 'text-slate-500'}`}>
          {charCount}/{maxChars} characters
        </span>
      </div>
      <button
        onClick={onSubmit}
        disabled={disabled || charCount === 0}
        className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2"
      >
        {disabled ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing architecture...
          </>
        ) : (
          <>
            <Calculator className="h-4 w-4" />
            Calculate Credits
          </>
        )}
      </button>
    </div>
  )
}

// Quick Presets component
function QuickPresetsCard({ onSelect }: any) {
  return (
    <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-sm">
      <h3 className="font-semibold text-slate-900 mb-3">Quick Presets</h3>
      <div className="space-y-2">
        {PRESETS.map((preset, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(preset.description)}
            className="w-full text-left p-3 border border-slate-200 rounded-md hover:bg-purple-50 hover:border-purple-300 transition-colors"
          >
            <div className="font-medium text-sm text-slate-900">{preset.title}</div>
            <div className="text-xs text-slate-600 mt-1">{preset.description.substring(0, 60)}...</div>
          </button>
        ))}
      </div>
    </div>
  )
}

// Usage Projector component
function UsageProjectorCard({ sessions, tokens, onSessionsChange, onTokensChange }: any) {
  return (
    <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-sm">
      <h3 className="font-semibold text-slate-900 mb-4">Usage Projector</h3>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-slate-900">Sessions/Month</label>
            <Tooltip text="Number of monthly user sessions">
              <span className="text-lg font-bold text-purple-600">{sessions.toLocaleString()}</span>
            </Tooltip>
          </div>
          <input
            type="range"
            min="100"
            max="10000"
            step="100"
            value={sessions}
            onChange={(e) => onSessionsChange(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>100</span>
            <span>10,000</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-slate-900">Tokens/Session</label>
            <Tooltip text="Average tokens consumed per session">
              <span className="text-lg font-bold text-purple-600">{tokens.toLocaleString()}</span>
            </Tooltip>
          </div>
          <input
            type="range"
            min="500"
            max="5000"
            step="100"
            value={tokens}
            onChange={(e) => onTokensChange(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>500</span>
            <span>5,000</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Architecture Diagram component
function ArchitectureDiagram({ architecture }: { architecture: Architecture | null }) {
  if (!architecture) return null

  const agentCount = architecture.agents.length
  const kbCount = architecture.knowledge_bases.length
  const toolCount = architecture.tools.length

  return (
    <div className="bg-white rounded-lg border border-slate-300 p-6 shadow-sm">
      <h3 className="font-semibold text-slate-900 mb-6 flex items-center gap-2">
        <Settings className="h-5 w-5 text-purple-600" />
        Architecture Diagram
      </h3>

      <div className="space-y-6">
        {/* Agents Section */}
        <div className="flex items-center gap-4">
          <div className="flex-1 bg-gradient-to-r from-purple-100 to-purple-50 border border-purple-300 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Bot className="h-5 w-5 text-purple-600" />
              <span className="font-semibold text-slate-900">Agents</span>
            </div>
            <div className="text-2xl font-bold text-purple-600">{agentCount}</div>
            <div className="text-xs text-slate-600 mt-1">
              {architecture.agents.map((a) => a.name).join(', ')}
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400" />
        </div>

        {/* Knowledge Bases Section */}
        <div className="flex items-center gap-4">
          <div className="flex-1 bg-gradient-to-r from-blue-100 to-blue-50 border border-blue-300 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Database className="h-5 w-5 text-blue-600" />
              <span className="font-semibold text-slate-900">Knowledge Bases</span>
            </div>
            <div className="text-2xl font-bold text-blue-600">{kbCount}</div>
            <div className="text-xs text-slate-600 mt-1">
              {architecture.knowledge_bases.length > 0 && (
                <>
                  {architecture.knowledge_bases.map((kb) => kb.name).join(', ')}
                </>
              )}
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400" />
        </div>

        {/* Tools Section */}
        <div className="flex items-center gap-4">
          <div className="flex-1 bg-gradient-to-r from-green-100 to-green-50 border border-green-300 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="h-5 w-5 text-green-600" />
              <span className="font-semibold text-slate-900">Tools</span>
            </div>
            <div className="text-2xl font-bold text-green-600">{toolCount}</div>
            <div className="text-xs text-slate-600 mt-1">
              {architecture.tools.length > 0 && (
                <>
                  {architecture.tools.map((t) => t.name).join(', ')}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Session Strategy */}
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <div className="text-xs font-semibold text-slate-900 mb-2">Session Strategy</div>
          <div className="text-xs text-slate-700 leading-relaxed">{architecture.session_strategy}</div>
        </div>
      </div>
    </div>
  )
}

// Component Breakdown Table
function ComponentBreakdownTable({ architecture }: { architecture: Architecture | null }) {
  if (!architecture) return null

  const data = [
    {
      label: 'Agents',
      count: architecture.agents.length,
      icon: Bot,
      color: 'text-purple-600'
    },
    {
      label: 'Knowledge Bases',
      count: architecture.knowledge_bases.length,
      icon: Database,
      color: 'text-blue-600'
    },
    {
      label: 'Tools',
      count: architecture.tools.length,
      icon: Zap,
      color: 'text-green-600'
    },
    {
      label: 'Total Documents',
      count: architecture.knowledge_bases.reduce((sum, kb) => sum + kb.document_count, 0),
      icon: Calculator,
      color: 'text-orange-600'
    }
  ]

  return (
    <div className="bg-white rounded-lg border border-slate-300 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
        <h3 className="font-semibold text-slate-900">Component Breakdown</h3>
      </div>
      <div className="divide-y divide-slate-200">
        {data.map((row, idx) => {
          const Icon = row.icon
          return (
            <div key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <Icon className={`h-5 w-5 ${row.color}`} />
                <span className="font-medium text-slate-900">{row.label}</span>
              </div>
              <div className="text-2xl font-bold text-slate-900">{row.count}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Cost Summary Card
function CostSummaryCard({ costBreakdown, sessions, tokens }: { costBreakdown: CostBreakdown | null; sessions: number; tokens: number }) {
  if (!costBreakdown) return null

  // Calculate adjusted costs based on slider values
  const adjustmentFactor = (sessions * tokens) / (1000 * 1500) // default is 1000 sessions * 1500 tokens
  const adjustedMonthly = costBreakdown.monthly_operational_costs.total_monthly * adjustmentFactor
  const adjustedAnnual = adjustedMonthly * 12
  const adjustedCreation = costBreakdown.creation_costs.total_creation // Creation costs don't scale

  return (
    <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-6 shadow-lg text-white">
      <h3 className="font-semibold mb-6 flex items-center gap-2">
        <DollarSign className="h-5 w-5" />
        Cost Summary
      </h3>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white bg-opacity-10 rounded-lg p-4">
          <div className="text-sm opacity-90 mb-1">Creation Cost</div>
          <div className="text-2xl font-bold">{formatCurrency(adjustedCreation)}</div>
        </div>
        <div className="bg-white bg-opacity-10 rounded-lg p-4">
          <div className="text-sm opacity-90 mb-1">Monthly Operational</div>
          <div className="text-2xl font-bold">{formatCurrency(adjustedMonthly)}</div>
        </div>
      </div>

      <div className="border-t border-white border-opacity-20 pt-4">
        <div className="text-sm opacity-90 mb-2">Annual Projection</div>
        <div className="text-3xl font-bold">{formatCurrency(adjustedCreation + adjustedAnnual)}</div>
        <div className="text-xs opacity-75 mt-1">Creation + 12 months of operations</div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white border-opacity-20">
        <div className="text-center">
          <div className="text-xs opacity-75">Current</div>
          <div className="text-sm font-semibold mt-1">{formatCurrency(adjustedCreation + adjustedAnnual)}</div>
        </div>
        <div className="text-center">
          <div className="text-xs opacity-75">+50% Growth</div>
          <div className="text-sm font-semibold mt-1">{formatCurrency(adjustedCreation + adjustedAnnual * 1.5)}</div>
        </div>
        <div className="text-center">
          <div className="text-xs opacity-75">+100% Growth</div>
          <div className="text-sm font-semibold mt-1">{formatCurrency(adjustedCreation + adjustedAnnual * 2)}</div>
        </div>
      </div>
    </div>
  )
}

// Cost Breakdown Table
function CostBreakdownDetailTable({ costBreakdown, sessions, tokens }: { costBreakdown: CostBreakdown | null; sessions: number; tokens: number }) {
  if (!costBreakdown) return null

  const adjustmentFactor = (sessions * tokens) / (1000 * 1500)

  const adjustedTable = costBreakdown.cost_breakdown_table.map((item) => ({
    ...item,
    monthly: item.monthly * adjustmentFactor,
    annual: item.annual * adjustmentFactor
  }))

  return (
    <div className="bg-white rounded-lg border border-slate-300 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-purple-600" />
          Detailed Cost Breakdown
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-900">Component</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-900">Creation</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-900">Monthly</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-900">Annual</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {adjustedTable.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-sm text-slate-900">{row.item}</td>
                <td className="px-4 py-3 text-sm text-right text-slate-900 font-medium">{formatCurrency(row.creation)}</td>
                <td className="px-4 py-3 text-sm text-right text-slate-900 font-medium">{formatCurrency(row.monthly)}</td>
                <td className="px-4 py-3 text-sm text-right text-slate-900 font-medium">{formatCurrency(row.annual)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Pricing Matrix Reference
function PricingMatrixCard() {
  const pricingData = [
    { component: 'Agent Creation', price: '$0.10', details: 'per agent' },
    { component: 'Knowledge Base', price: '$1.00', details: 'per knowledge base' },
    { component: 'Tool Integration', price: '$0.10', details: 'per tool-agent pair' },
    { component: 'KB Retrieval', price: '$0.01', details: 'per retrieval operation' },
    { component: 'Model Tokens', price: 'Variable', details: 'based on model selection' }
  ]

  return (
    <Collapsible title="Pricing Matrix Reference">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {pricingData.map((item, idx) => (
          <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div className="font-semibold text-sm text-slate-900">{item.component}</div>
            <div className="text-lg font-bold text-purple-600 mt-1">{item.price}</div>
            <div className="text-xs text-slate-600 mt-1">{item.details}</div>
          </div>
        ))}
      </div>
    </Collapsible>
  )
}

// Error display component
function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4">
      <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
      <div>
        <div className="font-semibold text-red-900">Error</div>
        <div className="text-sm text-red-800 mt-1">{message}</div>
      </div>
    </div>
  )
}

// Success message component
function SuccessMessage() {
  return (
    <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
      <div>
        <div className="font-semibold text-green-900">Analysis Complete</div>
        <div className="text-sm text-green-800 mt-1">Your architecture and costs have been calculated below</div>
      </div>
    </div>
  )
}

// Main component
export default function CreditCalculator() {
  const [problemStatement, setProblemStatement] = useState('')
  const [sessions, setSessions] = useState(1000)
  const [tokens, setTokens] = useState(1500)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [response, setResponse] = useState<AgentResponse | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)

  const handleSubmit = useCallback(async () => {
    if (!problemStatement.trim()) {
      setError('Please enter a problem statement')
      return
    }

    setLoading(true)
    setError('')
    setShowSuccess(false)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: AGENT_ID,
          message: problemStatement
        })
      })

      const data: APIResponse = await res.json()

      if (data.success && data.response) {
        setResponse(data.response)
        setShowSuccess(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        setError(data.response ? 'Failed to calculate credits' : 'Invalid response from server')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }, [problemStatement])

  const handleCopyToClipboard = useCallback(() => {
    if (response) {
      const text = response.summary
      navigator.clipboard.writeText(text)
    }
  }, [response])

  const handleDownloadPDF = useCallback(() => {
    // Placeholder for PDF download - not implementing actual PDF generation
    alert('PDF download is a placeholder feature. In production, this would generate a PDF report.')
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white py-8 shadow-lg">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-2">
            <Calculator className="h-8 w-8" />
            <h1 className="text-3xl font-bold">Credit Calculator</h1>
          </div>
          <p className="text-purple-100">Estimate your Lyzr architecture costs and resource requirements</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Error Message */}
        {error && <ErrorMessage message={error} />}

        {/* Success Message */}
        {showSuccess && response && <SuccessMessage />}

        {/* Main Layout - 40/60 Split */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-8">
          {/* Left Panel - 40% */}
          <div className="lg:col-span-2 space-y-6">
            <ProblemStatementCard
              value={problemStatement}
              onChange={setProblemStatement}
              onSubmit={handleSubmit}
              disabled={loading}
            />

            <QuickPresetsCard
              onSelect={(text: string) => {
                setProblemStatement(text)
              }}
            />

            <UsageProjectorCard
              sessions={sessions}
              tokens={tokens}
              onSessionsChange={setSessions}
              onTokensChange={setTokens}
            />
          </div>

          {/* Right Panel - 60% */}
          <div className="lg:col-span-3 space-y-6">
            {response ? (
              <>
                {/* Cost Summary Card */}
                <CostSummaryCard costBreakdown={response.cost_breakdown} sessions={sessions} tokens={tokens} />

                {/* Architecture Diagram */}
                <ArchitectureDiagram architecture={response.architecture} />

                {/* Component Breakdown */}
                <ComponentBreakdownTable architecture={response.architecture} />

                {/* Detailed Cost Breakdown */}
                <CostBreakdownDetailTable costBreakdown={response.cost_breakdown} sessions={sessions} tokens={tokens} />

                {/* Pricing Matrix */}
                <PricingMatrixCard />

                {/* Export Actions */}
                <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-sm">
                  <h3 className="font-semibold text-slate-900 mb-4">Export Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleDownloadPDF}
                      className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 rounded-md hover:bg-slate-50 transition-colors text-slate-900 font-medium"
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </button>
                    <button
                      onClick={handleCopyToClipboard}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors font-medium"
                    >
                      <Copy className="h-4 w-4" />
                      Copy Summary
                    </button>
                  </div>
                </div>

                {/* Summary Text */}
                <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg border border-slate-300 p-4">
                  <h3 className="font-semibold text-slate-900 mb-3">Summary</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{response.summary}</p>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-lg border border-slate-300 p-8 text-center shadow-sm">
                <Calculator className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 font-medium">Enter your requirements and click Calculate Credits</p>
                <p className="text-sm text-slate-500 mt-2">
                  Your architecture analysis and cost breakdown will appear here
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
