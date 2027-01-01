import { IconSortAscending, IconSortDescending } from "@tabler/icons-react"
import { useAtom } from "jotai"
import React from "react"

import { useStorage } from "@plasmohq/storage/hook"

import {
  currentTabAtom,
  type FollowedSort,
  type SortDirection
} from "~src/lib/util"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "./ui/select"

const SortBar = () => {
  const [currentTab] = useAtom(currentTabAtom)
  const [sortBy, setSortBy] = useStorage<FollowedSort>(
    "followedSort",
    "viewers"
  )
  const [direction, setDirection] = useStorage<SortDirection>(
    "followedSortDirection",
    "desc"
  )

  if (currentTab !== "followed") return null

  const directionLabel = direction === "desc" ? "Descending" : "Ascending"
  const DirectionIcon =
    direction === "desc" ? IconSortDescending : IconSortAscending

  return (
    <div className="-mt-1.5 flex flex-shrink-0 select-none items-center justify-end gap-1.5 bg-zinc-900 px-3 pb-2 text-xs text-gray-400">
      <label htmlFor="followed-sort">Sort by</label>
      <Select
        value={sortBy}
        onValueChange={(value) => setSortBy(value as FollowedSort)}>
        <SelectTrigger
          id="followed-sort"
          className="h-6 w-20 border-0 bg-neutral-800 px-2 py-0 text-xs text-white hover:bg-neutral-700">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          align="end"
          className="border-neutral-700 bg-neutral-800 text-white">
          <SelectItem
            className="py-1 text-xs focus:bg-neutral-700"
            value="viewers">
            Viewers
          </SelectItem>
          <SelectItem
            className="py-1 text-xs focus:bg-neutral-700"
            value="uptime">
            Uptime
          </SelectItem>
        </SelectContent>
      </Select>
      <button
        title={directionLabel}
        aria-label={`Sort direction: ${directionLabel}`}
        onClick={() => setDirection(direction === "desc" ? "asc" : "desc")}
        className="flex h-6 w-6 items-center justify-center rounded-md bg-neutral-800 text-white hover:bg-neutral-700">
        <DirectionIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export default SortBar
