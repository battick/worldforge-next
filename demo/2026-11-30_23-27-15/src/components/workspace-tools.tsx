import { useEffect, useRef, useState } from "react"
import {
  BookOpen,
  ClipboardList,
  FileText,
  Folder,
  History,
  House,
  Search,
  Settings,
  SquarePen,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { viewKey } from "@/hooks/use-workbench-navigation"
import {
  articleIds,
  articles,
  pathFor,
  sampleWorld,
  sourceIds,
  sources,
  viewTitle,
  type View,
  type World,
} from "@/world"

const areaIcons = {
  home: House,
  tasks: ClipboardList,
  history: History,
  wiki: BookOpen,
  space: Folder,
  create: SquarePen,
  settings: Settings,
}

export function OpenTabs({
  tabs,
  current,
  close,
}: {
  tabs: View[]
  current: string
  close: (key: string) => void
}) {
  const strip = useRef<HTMLDivElement>(null)
  const active = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const viewport = strip.current
    const tab = active.current
    if (!viewport || !tab) return

    const revealTab = () => {
      const bounds = viewport.getBoundingClientRect()
      const tabBounds = tab.getBoundingClientRect()
      if (tabBounds.left < bounds.left) {
        viewport.scrollLeft += tabBounds.left - bounds.left
      } else if (tabBounds.right > bounds.right) {
        viewport.scrollLeft += tabBounds.right - bounds.right
      }
    }
    revealTab()
    const observer = new ResizeObserver(revealTab)
    observer.observe(viewport)
    observer.observe(tab)
    return () => observer.disconnect()
  }, [current, tabs.length])
  return (
    <div className="open-tabs-scroll" ref={strip}>
      <TabsList
        aria-label="打开的工作页签"
        variant="line"
        className="open-tabs"
      >
        {tabs.map((view) => {
          const key = viewKey(view)
          const label = viewTitle(view)
          const Icon =
            view.area === "space" &&
            view.item !== "files" &&
            view.item !== "checks"
              ? FileText
              : areaIcons[view.area]
          return (
            <div
              key={key}
              ref={key === current ? active : undefined}
              className="open-tab"
              data-active={key === current}
            >
              <TabsTrigger
                value={key}
                title={label}
                onKeyDown={(event) => {
                  if (event.key === "Delete" && tabs.length > 1) {
                    event.preventDefault()
                    close(key)
                  }
                }}
              >
                <Icon />
                <span>{label}</span>
              </TabsTrigger>
              {tabs.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="tab-dismiss"
                  aria-label={`关闭页签 ${label}`}
                  onClick={() => close(key)}
                >
                  <X />
                </Button>
              )}
            </div>
          )
        })}
      </TabsList>
    </div>
  )
}

export function WorkspaceSearch({
  open,
  onClose,
  world,
  navigate,
}: {
  open: boolean
  onClose: () => void
  world: World
  navigate: (path: string) => void
}) {
  const [input, setInput] = useState("")
  const query = input.trim().toLocaleLowerCase()
  const sample = world.id === sampleWorld.id
  const entries = sample
    ? articleIds.map((id) => ({
        title: articles[id].name,
        subtitle: "Wiki",
        text: articles[id].text,
        href: pathFor(world.id, "wiki", id),
        icon: BookOpen,
      }))
    : []
  const files = sample
    ? sourceIds.map((id) => ({
        title: sources[id].name,
        subtitle: "空间资料",
        text: sources[id].text,
        href: pathFor(world.id, "space", id),
        icon: FileText,
      }))
    : []
  const results = [...entries, ...files].filter(({ title, text }) =>
    `${title} ${text}`.toLocaleLowerCase().includes(query)
  )
  function close() {
    setInput("")
    onClose()
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>搜索</DialogTitle>
          <DialogDescription>
            {world.name}的 Wiki 条目和空间资料
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (results[0]) {
              navigate(results[0].href)
              close()
            }
          }}
        >
          <div className="search-input">
            <Search />
            <Input
              aria-label="搜索条目和资料"
              autoFocus
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="搜索条目和资料…"
            />
          </div>
        </form>
        <div className="grid gap-0.5">
          {results.length ? (
            results.map(({ title, subtitle, href, icon: Icon }) => (
              <Button
                key={href}
                variant="ghost"
                className="asset-row"
                onClick={() => {
                  navigate(href)
                  close()
                }}
              >
                <Icon />
                <span className="grow">{title}</span>
                <span className="asset-folder">{subtitle}</span>
              </Button>
            ))
          ) : (
            <p className="panel-empty">
              {query ? "没有匹配结果。" : "暂无可搜索的条目或资料。"}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
