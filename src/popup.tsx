import React from "react"

import { useStorage } from "@plasmohq/storage/hook"

import { Tabs, TabsContent } from "./components/ui/tabs"

import "./style.css"

import { useAtom } from "jotai"
import { SWRConfig } from "swr"

import ErrorBoundary from "./components/ErrorBoundary"
import SortBar from "./components/SortBar"
import FollowedTab from "./components/tabs/FollowedTab"
import LoginTab from "./components/tabs/LoginTab"
import OptionsTab from "./components/tabs/OptionsTab"
import SearchTab from "./components/tabs/SearchTab"
import SidebarTabs from "./components/tabs/SidebarTabs"
import TopBar from "./components/tabs/TopBar"
import TopCategoriesTab from "./components/tabs/TopCategoriesTab"
import TopStreamTab from "./components/tabs/TopStreamsTab"
import {
  categoryAtom,
  currentTabAtom,
  platformAtom,
  searchQueryAtom
} from "./lib/util"
import { applyInterfaceScale } from "./lib/util/interfaceScale"

applyInterfaceScale()

// The cache lives inside the error boundary, so recovering from a crash starts
// clean instead of rendering the same bad response again
const swrConfig = { provider: () => new Map() }

function IndexPopup() {
  const [_, setSearchQuery] = useAtom(searchQueryAtom)
  const [platform, setPlatform] = useAtom(platformAtom)
  const [category, setCategory] = useAtom(categoryAtom)
  const [currentTab] = useAtom(currentTabAtom)

  const [userTwitchKey] = useStorage("userTwitchKey")
  const twitchLoggedIn = userTwitchKey !== undefined
  const handleTabsClick = () => {
    setCategory("")
    setSearchQuery("")
  }

  return (
    <Tabs
      onValueChange={handleTabsClick}
      defaultValue="followed"
      className="h-[var(--popup-height,32rem)] w-[var(--popup-width,24rem)] flex text-white">
      <div className="h-full w-12 flex-shrink-0 select-none bg-zinc-900 pt-3 flex flex-col">
        <SidebarTabs />
      </div>
      <div className="flex-1 min-w-0 bg-neutral-900 flex flex-col">
        <TopBar twitchLoggedIn={twitchLoggedIn} />
        <SortBar />
        {true ? (
          <ErrorBoundary
            className="min-h-0 flex-grow"
            resetKey={`${currentTab}-${platform}-${category}`}>
            <SWRConfig value={swrConfig}>
              <TabsContent className="overflow-y-auto flex-grow" value="followed">
                <FollowedTab />
              </TabsContent>
              <TabsContent
                className="overflow-y-auto flex-grow"
                value="top_streams">
                <TopStreamTab userTwitchKey={userTwitchKey} key={platform} />
              </TabsContent>
              <TabsContent
                className="overflow-y-auto flex-grow"
                value="categories">
                <TopCategoriesTab userTwitchKey={userTwitchKey} key={category} />
              </TabsContent>
              <TabsContent className="overflow-y-auto flex-grow" value="search">
                <SearchTab userTwitchKey={userTwitchKey} />
              </TabsContent>
              <TabsContent
                className="p-0 m-0 overflow-y-auto flex-grow"
                value="options">
                <OptionsTab />
              </TabsContent>
            </SWRConfig>
          </ErrorBoundary>
        ) : (
          <div className="p-0 m-0 overflow-y-auto flex-grow">
            <LoginTab />
          </div>
        )}
      </div>
    </Tabs>
  )
}

const Popup = () => (
  <ErrorBoundary className="h-[var(--popup-height,32rem)] w-[var(--popup-width,24rem)]">
    <IndexPopup />
  </ErrorBoundary>
)

export default Popup
