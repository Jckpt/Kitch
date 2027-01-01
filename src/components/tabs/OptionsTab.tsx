import { IconLoader2 } from "@tabler/icons-react"
import { atom, useAtom } from "jotai"
import React, { useEffect, useState } from "react"

import { Storage } from "@plasmohq/storage"

import { sendRuntimeMessage } from "~src/lib/util/helperFunc"
import {
  getInterfaceScale,
  INTERFACE_SCALES,
  isScalingSupported,
  saveInterfaceScale
} from "~src/lib/util/interfaceScale"

import { Button } from "../../components/ui/button"
import { Label } from "../ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../ui/select"
import { Switch } from "../ui/switch"
import KickMenuTab from "./KickMenuTab"

export const kickMenuAtom = atom<boolean>(false)

const OptionsTab = () => {
  const storage = new Storage()
  const localStorageInstance = new Storage({ area: "local" })
  const [kickMenu, setKickMenu] = useAtom(kickMenuAtom)
  const [userTwitchKey, setUserTwitchKey] = useState<string>()
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>()
  const [isLoading, setIsLoading] = useState(true)
  const [scale, setScale] = useState(getInterfaceScale)

  console.log("notificationsEnabled", notificationsEnabled)

  useEffect(() => {
    const fetchData = async () => {
      const [twitchKey, notifications] = await Promise.all([
        storage.get("userTwitchKey"),
        storage.get<boolean>("notificationsEnabled")
      ])
      console.log("twitchKey", twitchKey)
      console.log("notifications", notifications)
      setUserTwitchKey(twitchKey)
      setNotificationsEnabled(notifications)
      setIsLoading(false)
    }
    fetchData()
  }, [])

  const handleNotificationsToggle = async () => {
    const newValue = !notificationsEnabled
    await storage.set("notificationsEnabled", newValue)
    setNotificationsEnabled(newValue)
  }

  const handleScaleChange = (value: string) => {
    const newScale = Number(value)
    setScale(newScale)
    saveInterfaceScale(newScale)
  }

  const handleTwitchLogout = async () => {
    await storage.remove("userTwitchKey")
    await localStorageInstance.remove("followedLive")
    setUserTwitchKey(undefined)
    sendRuntimeMessage("logout")
  }

  if (kickMenu) return <KickMenuTab />

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <IconLoader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full gap-4 items-center justify-center select-none">
      <div className="flex items-center justify-start w-3/4 space-x-2">
        <Switch
          onClick={handleNotificationsToggle}
          checked={notificationsEnabled}
          id="notifications-option"
        />
        <Label htmlFor="notifications-option">Stream notifications</Label>
      </div>
      {isScalingSupported && (
        <div className="flex items-center justify-between w-3/4">
          <Label htmlFor="interface-scale">Interface size</Label>
          <Select value={String(scale)} onValueChange={handleScaleChange}>
            <SelectTrigger
              id="interface-scale"
              className="h-6 w-20 border-0 bg-neutral-800 px-2 py-0 text-xs text-white hover:bg-neutral-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              align="end"
              className="border-neutral-700 bg-neutral-800 text-white">
              {INTERFACE_SCALES.map((option) => (
                <SelectItem
                  key={option}
                  className="py-1 text-xs focus:bg-neutral-700"
                  value={String(option)}>
                  {option}%
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {userTwitchKey ? (
        <Button
          className="w-3/4 rounded-md border-0  hover:bg-red-700 bg-zinc-800 text-primary"
          onClick={handleTwitchLogout}>
          Logout of Twitch
        </Button>
      ) : (
        <Button
          className="w-3/4 rounded-md border-0 hover:bg-purple-800 bg-purple-700 text-primary"
          onClick={() => sendRuntimeMessage("authorize")}>
          Login with Twitch
        </Button>
      )}
      <Button
        className="w-3/4 rounded-md border-0 hover:bg-green-800 bg-green-700 text-primary"
        disabled={false}
        onClick={() => setKickMenu(true)}>
        Add Kick follows
      </Button>
    </div>
  )
}

export default OptionsTab
