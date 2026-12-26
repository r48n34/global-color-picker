const TOGGLE_MESSAGE = { type: "GCP_TOGGLE_OVERLAY" } as const
const badgeTimers = new Map<number, ReturnType<typeof setTimeout>>()

async function showBadgeHint(tabId: number, text: string, title: string) {
  const existingTimer = badgeTimers.get(tabId)
  if (existingTimer) {
    clearTimeout(existingTimer)
  }

  try {
    await chrome.action.setBadgeBackgroundColor({ tabId, color: "#ef4444" })
    await chrome.action.setBadgeText({ tabId, text })
    await chrome.action.setTitle({ tabId, title })

    const timeout = setTimeout(() => {
      badgeTimers.delete(tabId)
      chrome.action.setBadgeText({ tabId, text: "" }).catch(() => {})
      chrome.action
        .setTitle({ tabId, title: "Global color picker" })
        .catch(() => {})
    }, 2500)

    badgeTimers.set(tabId, timeout)
  } catch {
    badgeTimers.delete(tabId)
  }
}

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return

  const url = tab.url ?? ""
  const isRestricted =
    !url ||
    url.startsWith("chrome://") ||
    url.startsWith("chrome-extension://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:") ||
    url.startsWith("view-source:") ||
    url.startsWith("https://chromewebstore.google.com") ||
    url.startsWith("https://chrome.google.com/webstore")

  if (isRestricted) {
    await showBadgeHint(
      tab.id,
      "!",
      "Global Color Picker cannot overlay restricted browser pages"
    )
    return
  }

  try {
    await chrome.tabs.sendMessage(tab.id, TOGGLE_MESSAGE)
  } catch {
    await showBadgeHint(
      tab.id,
      "↻",
      "Reload this tab once to open Global Color Picker"
    )
  }
})
