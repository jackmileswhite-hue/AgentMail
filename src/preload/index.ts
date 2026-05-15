import { contextBridge } from 'electron'

/**
 * Bridge exposed to the renderer. Kept intentionally small: the renderer talks
 * to Gmail through the GmailService abstraction (currently a mock). When the
 * real Gmail API + OAuth layer lands, the token exchange and any node-only
 * networking move here and are surfaced through this bridge.
 */
const api = {
  platform: process.platform,
  version: '0.1.0'
}

contextBridge.exposeInMainWorld('agentmail', api)

export type AgentMailBridge = typeof api
