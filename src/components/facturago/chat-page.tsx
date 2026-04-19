'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Sparkles, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import ReactMarkdown from 'react-markdown'

export default function ChatPage() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const newMessages = [...messages, { role: 'user', content: input.trim() }]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages })
      })

      if (!response.body) throw new Error('No response body')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let assistantMsg = ''

      setMessages(prev => [...prev, { role: 'assistant', content: '' }])

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        const text = decoder.decode(value, { stream: true })
        assistantMsg += text
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1].content = assistantMsg
          return updated
        })
      }
    } catch (error) {
      console.error(error)
      setMessages(prev => [...prev, { role: 'assistant', content: "Désolé, je n'ai pas pu répondre. Vérifiez l'API." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold flex items-center gap-3 bg-clip-text text-transparent bg-gradient-to-r from-[#006040] to-emerald-500">
          <Bot className="w-9 h-9 text-[#008060] drop-shadow-sm" /> 
          Assistant IA (RHS)
        </h1>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl bg-white">
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-gray-50/50 to-white">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-5 animate-in fade-in duration-700">
              <div className="w-24 h-24 bg-emerald-50 rounded-3xl rotate-3 flex items-center justify-center shadow-inner border border-emerald-100/50">
                <Bot className="w-12 h-12 text-[#008060] -rotate-3 drop-shadow-md" />
              </div>
              <p className="font-bold text-xl text-gray-800">Comment puis-je vous aider aujourd'hui ?</p>
              <p className="text-sm font-medium">Je suis connecté à toutes vos missions, clients et paiements en temps réel.</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                {msg.role === 'assistant' && (
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#006040] to-[#008060] flex items-center justify-center flex-shrink-0 shadow-md transform rotate-2">
                    <Bot className="w-5 h-5 text-white -rotate-2" />
                  </div>
                )}
                <div 
                  className={`max-w-[80%] flex flex-col gap-2 ${
                    msg.role === 'user' 
                      ? 'items-end' 
                      : 'items-start'
                  }`}
                >
                  {msg.role === 'assistant' && msg.content.includes('<think>') && (
                    <div className="w-full text-[13px] text-gray-500 bg-gray-50 p-2 rounded-xl border border-gray-100 flex flex-col gap-1">
                      <details className="group">
                        <summary className="flex items-center gap-2 cursor-pointer list-none font-medium hover:text-gray-700 transition-colors py-1 px-2">
                          <Sparkles className="w-4 h-4 text-[#008060] fill-[#008060]" />
                          Show thinking
                          <span className="ml-auto transition-transform duration-200 group-open:rotate-180">
                            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.13523 6.15803C3.3241 5.95657 3.64052 5.94637 3.84197 6.13523L7.5 9.56464L11.158 6.13523C11.3595 5.94637 11.6759 5.95657 11.8648 6.15803C12.0536 6.35949 12.0434 6.67591 11.842 6.86477L7.84197 10.6148C7.64964 10.7951 7.35036 10.7951 7.15803 10.6148L3.15803 6.86477C2.95657 6.67591 2.94637 6.35949 3.13523 6.15803Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                          </span>
                        </summary>
                        <div className="px-2 pb-2 pt-1 text-gray-400 italic mt-1 border-t border-gray-100 whitespace-pre-wrap">
                          {msg.content.match(/<think>([\s\S]*?)(?:<\/think>|$)/)?.[1]?.trim()}
                        </div>
                      </details>
                    </div>
                  )}
                  {(!msg.content.includes('<think>') || (msg.content.includes('</think>') && msg.content.replace(/<think>[\s\S]*?<\/think>/g, '').trim())) && (
                    <div className={`px-5 py-3.5 ${
                      msg.role === 'user' 
                        ? 'bg-[#008060] text-white rounded-2xl rounded-br-sm shadow-md' 
                        : 'bg-white border border-gray-100 text-gray-800 rounded-2xl rounded-bl-sm shadow-sm'
                    }`}>
                      <div className="text-[15px]">
                        <ReactMarkdown
                          components={{
                            strong: ({node, ...props}) => <strong className={`font-bold ${msg.role === 'user' ? 'text-emerald-100' : 'text-[#006040]'}`} {...props} />,
                            p: ({node, ...props}) => <p className="whitespace-pre-wrap leading-relaxed my-1 font-medium" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc ml-5 my-2 space-y-1" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal ml-5 my-2 space-y-1" {...props} />,
                            li: ({node, ...props}) => <li className="" {...props} />,
                            h3: ({node, ...props}) => <h3 className="font-bold text-lg mt-3 mb-1" {...props} />,
                          }}
                        >
                          {msg.content.replace(/<think>[\s\S]*?<\/think>/g, '').trim()}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 shadow-sm ring-1 ring-gray-200">
                    <User className="w-5 h-5 text-gray-500" />
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </CardContent>
        
        <div className="p-4 bg-white border-t border-gray-100 shadow-[0_-10px_20px_rgb(0,0,0,0.02)]">
          <form onSubmit={sendMessage} className="flex items-center gap-3 relative max-w-4xl mx-auto">
            <Input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              placeholder="Demandez un résumé de vos missions ou encaissements..." 
              className="flex-1 h-14 pl-6 pr-14 rounded-2xl border-gray-200 shadow-sm text-base bg-gray-50/50 hover:bg-gray-50 focus-visible:ring-[#008060] transition-colors"
              disabled={loading}
            />
            <Button 
              type="submit" 
              disabled={!input.trim() || loading} 
              className="absolute right-2 w-10 h-10 rounded-full bg-[#008060] hover:bg-[#006040] shadow-md transition-transform hover:scale-105 flex items-center justify-center p-0 disabled:opacity-50 disabled:hover:scale-100"
            >
              <ArrowRight className="w-5 h-5 text-white" strokeWidth={3} />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  )
}
