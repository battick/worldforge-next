import { useEffect, useRef } from "react"
import {
  ArrowUp,
  FileText,
  PanelRightClose,
  Paperclip,
  Sparkles,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { proposedText, sourceIds, sources, type SourceId } from "@/world"

export type Quote = { source: SourceId; text: string }

export function AssistantDock({
  isSample,
  close,
  message,
  changeMessage,
  quotes,
  quoteFile,
  removeQuote,
  openFile,
}: {
  isSample: boolean
  close: () => void
  message: string
  changeMessage: (message: string) => void
  quotes: Quote[]
  quoteFile: (source: SourceId) => void
  removeQuote: (quote: Quote) => void
  openFile: () => void
}) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    title.current?.focus()
  }, [])

  return (
    <aside
      className="assistant-dock"
      id="assistant-dock"
      aria-labelledby="assistant-title"
    >
      <header className="assistant-header">
        <Sparkles aria-hidden className="size-4 text-primary" />
        <h2
          id="assistant-title"
          ref={title}
          tabIndex={-1}
          className="grow text-sm font-semibold outline-none"
        >
          AI 协作
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="收起 AI"
          onClick={close}
        >
          <PanelRightClose />
        </Button>
      </header>
      <Separator />
      <ScrollArea className="assistant-scroll">
        {isSample ? (
          <div className="conversation">
            <div className="chat-caption">
              <Separator />
              <span>示例对话</span>
              <Separator />
            </div>
            <div className="prompt-bubble">
              根据值夜手记，补一下星钟异常时的校准规则。
            </div>
            <Button
              onClick={openFile}
              variant="ghost"
              size="xs"
              className="source-link"
            >
              <FileText />
              {sources.night.name}
            </Button>
            <div className="reply-header">
              <span>
                <Sparkles />
              </span>
              WorldForge
            </div>
            <p className="assistant-reply">
              我找到了阴天和铜环停转两种情况，可以补进「报时与校准」。
            </p>
            <Dialog>
              <Card size="sm" className="suggestion-card">
                <CardHeader>
                  <CardTitle>
                    <FileText />
                    星钟室 · 正文
                  </CardTitle>
                </CardHeader>
                <CardContent>补充读数异常时的处理步骤</CardContent>
                <CardFooter>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      查看预览
                    </Button>
                  </DialogTrigger>
                </CardFooter>
              </Card>
              <DialogContent showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>星钟室 · 报时与校准</DialogTitle>
                  <DialogDescription>示例修改建议</DialogDescription>
                </DialogHeader>
                <p className="text-sm leading-7 text-foreground">
                  {proposedText}
                </p>
                <DialogClose asChild>
                  <Button variant="outline" className="justify-self-end">
                    关闭预览
                  </Button>
                </DialogClose>
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <p className="conversation text-sm text-muted-foreground">
            这个世界还没有协作记录。
          </p>
        )}
      </ScrollArea>
      <footer className="assistant-footer">
        <div className="composer">
          {quotes.length > 0 && (
            <ul aria-label="已引用的资料" className="quote-list">
              {quotes.map((quote) => (
                <li key={`${quote.source}:${quote.text}`}>
                  <FileText className="mt-0.5 size-3.5 shrink-0" />
                  <div className="min-w-0 grow">
                    <strong>{sources[quote.source].name}</strong>
                    {quote.text && <blockquote>{quote.text}</blockquote>}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`移除 ${sources[quote.source].name} 的引用`}
                    onClick={() => removeQuote(quote)}
                  >
                    <X />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <Textarea
            aria-label="向 AI 提问"
            placeholder="向 AI 提问…"
            value={message}
            onChange={(event) => changeMessage(event.target.value)}
            className="message-box"
          />
          <div className="flex justify-between px-1.5 pb-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="引用文件"
                  disabled={!isSample}
                >
                  <Paperclip />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top" sideOffset={8}>
                {sourceIds.map((id) => (
                  <DropdownMenuItem key={id} onSelect={() => quoteFile(id)}>
                    <FileText />
                    {sources[id].name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button size="icon-sm" disabled aria-label="发送（模型未连接）">
              <ArrowUp />
            </Button>
          </div>
        </div>
        <div className="model-state">
          <span />
          模型未连接
        </div>
      </footer>
    </aside>
  )
}
