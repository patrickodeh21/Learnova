import { useState } from 'react'
import Layout from '../components/Layout'
import { MessageSquare, Send } from 'lucide-react'

export default function Messages() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'instructor1',
      text: 'Welcome to the course!',
      timestamp: '2026-04-28 10:30',
      isOwn: false,
    },
    {
      id: 2,
      sender: 'You',
      text: 'Thanks! Looking forward to learning.',
      timestamp: '2026-04-28 10:35',
      isOwn: true,
    },
  ])
  const [newMessage, setNewMessage] = useState('')

  const handleSend = (e) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    setMessages([
      ...messages,
      {
        id: messages.length + 1,
        sender: 'You',
        text: newMessage,
        timestamp: new Date().toLocaleString(),
        isOwn: true,
      },
    ])
    setNewMessage('')
  }

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading-1 mb-2">Messages</h1>
          <p className="text-text-secondary">Chat with instructors and other learners</p>
        </div>

        {/* Chat Container */}
        <div className="card flex flex-col h-96">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-xs px-4 py-2 rounded-button ${
                    msg.isOwn
                      ? 'bg-amber-primary text-bg-main'
                      : 'bg-bg-card text-text-primary border border-border-default'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                  <p className={`text-xs mt-1 ${msg.isOwn ? 'text-bg-main/70' : 'text-text-muted'}`}>
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="flex gap-2 border-t border-border-default pt-4">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="input-base flex-1"
            />
            <button type="submit" className="btn-primary inline-flex items-center">
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
  )
}
