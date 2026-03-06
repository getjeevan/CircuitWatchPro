import Layout from "@/components/layout";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, User, Loader2, Sparkles, Lightbulb, BarChart3, Shield, AlertTriangle } from "lucide-react";
import * as api from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  { icon: BarChart3, label: "Top Talkers", prompt: "Show me the top 10 highest utilized circuits and analyze if any need immediate attention." },
  { icon: AlertTriangle, label: "Active Issues", prompt: "Summarize all active alerts and provide remediation recommendations for each." },
  { icon: Lightbulb, label: "Health Report", prompt: "Generate a comprehensive network health report including availability, utilization trends, and risk areas." },
  { icon: Shield, label: "Capacity Planning", prompt: "Identify circuits approaching capacity limits and recommend bandwidth upgrades or load balancing." },
];

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const segment = match[0];
    if (segment.startsWith("**") && segment.endsWith("**")) {
      parts.push(<strong key={key++} className="font-semibold text-foreground">{segment.slice(2, -2)}</strong>);
    } else if (segment.startsWith("`") && segment.endsWith("`")) {
      parts.push(<code key={key++} className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">{segment.slice(1, -1)}</code>);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function formatAiResponse(text: string) {
  const lines = text.split("\n");
  const elements: React.JSX.Element[] = [];
  let listItems: string[] = [];
  let listKey = 0;

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${listKey++}`} className="space-y-1 my-2">
          {listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className="text-primary mt-1 flex-shrink-0">&bull;</span>
              <span>{renderInlineFormatting(item)}</span>
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || /^\d+\.\s/.test(trimmed)) {
      const content = trimmed.replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, "");
      listItems.push(content);
    } else {
      flushList();
      if (trimmed.startsWith("###")) {
        elements.push(<h4 key={idx} className="font-semibold text-foreground text-sm mt-3 mb-1">{trimmed.replace(/^#+\s*/, "")}</h4>);
      } else if (trimmed.startsWith("##")) {
        elements.push(<h3 key={idx} className="font-semibold text-foreground mt-3 mb-1">{trimmed.replace(/^#+\s*/, "")}</h3>);
      } else if (trimmed === "") {
        elements.push(<div key={idx} className="h-2" />);
      } else {
        elements.push(<p key={idx} className="text-sm leading-relaxed">{renderInlineFormatting(trimmed)}</p>);
      }
    }
  });
  flushList();

  return <div className="space-y-1">{elements}</div>;
}

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = { role: "user", content: text.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const { response } = await api.sendAiChat(text.trim(), history);
      const assistantMsg: Message = { role: "assistant", content: response, timestamp: new Date() };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error: any) {
      const errorMsg: Message = {
        role: "assistant",
        content: `Sorry, I encountered an error: ${error.message}. Please try again.`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-10rem)]" data-testid="ai-assistant-page">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-primary" />
              CircuitWatch AI
            </h1>
            <p className="text-muted-foreground mt-1">
              Read-only network intelligence assistant — Ask about circuit health, top talkers, alerts, and more
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium bg-primary/10 text-primary px-3 py-1.5 rounded-md border border-primary/20">
              <Shield className="h-3 w-3 inline mr-1" />
              Read-Only Mode
            </span>
          </div>
        </div>

        <div className="flex gap-6 h-[calc(100%-5rem)]">
          <div className="flex-1 flex flex-col bg-card rounded-lg border shadow-sm overflow-hidden">
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Welcome to CircuitWatch AI</h3>
                    <p className="text-sm text-muted-foreground mt-1 max-w-md">
                      I can analyze your network circuits, identify issues, and provide insights. Try one of the quick prompts or ask me anything about your network.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                    {QUICK_PROMPTS.map((qp, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(qp.prompt)}
                        className="flex items-center gap-2 p-3 rounded-lg border bg-background hover:bg-muted/50 transition-colors text-left group"
                        data-testid={`quick-prompt-${i}`}
                      >
                        <qp.icon className="h-4 w-4 text-primary flex-shrink-0" />
                        <span className="text-sm font-medium group-hover:text-primary transition-colors">{qp.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  data-testid={`chat-message-${idx}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[75%] rounded-lg px-4 py-3 ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 border"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      formatAiResponse(msg.content)
                    ) : (
                      <p className="text-sm">{msg.content}</p>
                    )}
                    <p className={`text-[10px] mt-2 ${msg.role === "user" ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3 items-start" data-testid="ai-loading">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-muted/50 border rounded-lg px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing network data...
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t p-4 bg-background/50">
              <div className="flex gap-2 items-end">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about circuit health, top talkers, alerts, capacity planning..."
                  className="flex-1 resize-none rounded-lg border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 min-h-[44px] max-h-[120px]"
                  rows={1}
                  disabled={isLoading}
                  data-testid="ai-input"
                />
                <Button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isLoading}
                  className="h-[44px] px-4"
                  data-testid="ai-send-button"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2 text-center">
                CircuitWatch AI is read-only and cannot modify your network configuration
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
