import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { defineChain } from "viem";
import { http, createConfig } from "wagmi";

const PROJECT_ID = process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID;
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL;
const CHAIN_ID = parseInt(process.env.NEXT_PUBLIC_CHAIN_ID);
const CHAIN_NAME = process.env.NEXT_PUBLIC_CHAIN_NAME;
const CHAIN_SYMBOL = process.env.NEXT_PUBLIC_CHAIN_SYMBOL;
const BLOCK_EXPLORER = process.env.NEXT_PUBLIC_BLOCK_EXPLORER;

// Define custom chain
export const polygonChain = defineChain({
  id: CHAIN_ID,
  name: CHAIN_NAME,
  network: "polygon",
  nativeCurrency: {
    name: CHAIN_SYMBOL,
    symbol: CHAIN_SYMBOL,
    decimals: 18,
  },
  rpcUrls: {
    default: { http: [RPC_URL] },
    public: { http: [RPC_URL] },
  },
  blockExplorers: {
    default: { name: "Polygonscan", url: BLOCK_EXPLORER },
  },
});

// Define chains array
export const chains = [polygonChain];

// Create Wagmi config using getDefaultConfig from RainbowKit
export const wagmiClient = getDefaultConfig({
  appName: process.env.NEXT_PUBLIC_PLATFORM_NAME,
  projectId: PROJECT_ID,
  chains,
  ssr: true,
});

// RainbowKit config (now same as wagmiClient)
export const rainbowConfig = wagmiClient;