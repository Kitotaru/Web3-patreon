// src/wagmi.js
import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";

const hardhatChain = {
  id: 31337,
  name: "Hardhat Local",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: ["http://127.0.0.1:8545"] } },
};

export const wagmiConfig = getDefaultConfig({
  appName: "Web3 Creator Support",
  projectId: "demo123",
  chains: [hardhatChain],
  transports: {
    [hardhatChain.id]: http("http://127.0.0.1:8545"),
  },
});
