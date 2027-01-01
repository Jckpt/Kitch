import { IconLoader2 } from "@tabler/icons-react"
import { useAtom } from "jotai"
import React, { useEffect, useRef, useState } from "react"
import useSWRInfinite from "swr/infinite"
import { useDebounce } from "use-debounce"

import { searchQueryAtom } from "~src/lib/util"

import { twitchFetcher } from "../../lib/util/fetcher"
import { isScrolledToEnd } from "../../lib/util/helperFunc"
import UserItem from "../UserItem"

const SearchTab = ({ userTwitchKey }) => {
  const [searchQuery] = useAtom(searchQueryAtom)
  const [debouncedSearchQuery] = useDebounce(searchQuery, 200)
  const fetchUrl = `https://api.twitch.tv/helix/search/channels?query=${searchQuery}`

  const listRef = useRef(null)
  const [scrollToTop, setScrollToTop] = useState(false)

  // Trigger focus na polu wyszukiwania gdy komponent się montuje
  useEffect(() => {
    const triggerSearchFocus = () => {
      const searchInput = document.querySelector('input[placeholder="Search"]') as HTMLInputElement
      if (searchInput && !searchInput.disabled) {
        setTimeout(() => {
          searchInput.focus()
        }, 100)
      }
    }
    
    triggerSearchFocus()
  }, [])

  const getKey = (pageIndex, previousPageData) => {
    if (previousPageData && !previousPageData.data) return null
    // first page, we don't have `previousPageData`
    if (pageIndex === 0) return [fetchUrl, userTwitchKey]

    let apiUrl = fetchUrl
    // Check if the URL already contains a question mark
    if (apiUrl.includes("?")) {
      apiUrl += `&after=${previousPageData.pagination.cursor}`
    } else {
      apiUrl += `?after=${previousPageData.pagination.cursor}`
    }

    return [apiUrl, userTwitchKey]
  }

  const {
    data: pageArray,
    isLoading,
    size,
    setSize
  } = useSWRInfinite(getKey, twitchFetcher)

  useEffect(() => {
    if (!listRef.current) return
    const list = listRef.current
    if (scrollToTop && listRef) {
      list.scrollTop = 0
      setScrollToTop(false)
    }

    const handleScroll = () => {
      if (list && isScrolledToEnd(list)) {
        // Reached the end of the list, load more data

        if (!isLoading) {
          setSize((prevSize) => prevSize + 1)
        }
      }
    }

    list?.addEventListener("scroll", handleScroll)

    return () => {
      list?.removeEventListener("scroll", handleScroll)
    }
    // The list appears only after the debounced query is set
  }, [scrollToTop, listRef, isLoading, size, debouncedSearchQuery])

  if (!pageArray) {
    return (
      <div className="flex justify-center items-center h-full">
        <IconLoader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (debouncedSearchQuery === "" || searchQuery === "") {
    return (
      <div className="flex justify-center items-center grow h-full text-gray-400 select-none">
        Search for a channel
      </div>
    )
  }

  return (
    <div ref={listRef} className="overflow-y-auto flex flex-col h-full">
      {pageArray.map((users, index) => {
        // `data` is an array of each page's API response.
        return users.data.map((user) => <UserItem user={user} key={user.id} />)
      })}
    </div>
  )
}

export default SearchTab
