import { useEffect, useState } from "react"
import { pathFor, routeFor, type View, type World } from "@/world"

export function viewKey(view: View) {
  return pathFor(view.world, view.area, view.item)
}

export function useWorkbenchNavigation(worlds: World[]) {
  const [current, setCurrent] = useState(() => routeFor(location.hash, worlds))
  const [openTabs, setOpenTabs] = useState<View[]>([current])

  useEffect(() => {
    function follow() {
      const view = routeFor(location.hash, worlds)
      setCurrent(view)
      setOpenTabs((tabs) =>
        tabs.some((tab) => viewKey(tab) === viewKey(view))
          ? tabs
          : [...tabs, view]
      )
    }
    window.addEventListener("hashchange", follow)
    return () => window.removeEventListener("hashchange", follow)
  }, [worlds])

  const tabs = openTabs.filter((view) => view.world === current.world)

  function open(path: string) {
    location.hash = path
  }

  function close(path: string) {
    const index = tabs.findIndex((view) => viewKey(view) === path)
    if (index < 0 || tabs.length < 2) return
    if (path === viewKey(current))
      open(viewKey(tabs[index - 1] ?? tabs[index + 1]))
    setOpenTabs((views) => views.filter((view) => viewKey(view) !== path))
  }

  return { current, tabs, open, close }
}
