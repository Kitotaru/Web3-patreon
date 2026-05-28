// src/hooks/useCreatorPlatform.js
// Хуки для роботи з блокчейном

import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
  useBalance,
} from "wagmi";
import { parseEther, formatEther } from "viem";
import { CREATOR_PLATFORM_ABI } from "../abis/contracts.js";

// Адреса контракту - читається з .env або addresses.json
export const PLATFORM_ADDRESS = import.meta.env.VITE_PLATFORM_ADDRESS || "0x0";

// ─── Reads ────────────────────────────────────────────────────────────────

export function useCreator(wallet) {
  return useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "creators",
    args:         wallet ? [wallet] : undefined,
    query:        { enabled: Boolean(wallet) },
  });
}

export function useCreatorByHandle(handle) {
  return useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "getCreatorByHandle",
    args:         handle ? [handle] : undefined,
    query:        { enabled: Boolean(handle), retry: false },
  });
}

export function useTier(tierId) {
  return useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "getTier",
    args:         tierId ? [tierId] : undefined,
    query:        { enabled: Boolean(tierId) },
  });
}

export function useTierCounter() {
  return useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "tierCounter",
  });
}

export function useCreatorList() {
  return useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "getCreatorList",
  });
}

export function useIsSupporting(fan, creator) {
  return useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "isSupporting",
    args:         fan && creator ? [fan, creator] : undefined,
    query:        { enabled: Boolean(fan && creator) },
  });
}

export function usePendingWithdrawal(creator) {
  return useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "pendingFor",
    args:         creator ? [creator] : undefined,
    query: {
      enabled:         Boolean(creator),
      refetchInterval: 10_000,
    },
  });
}

// ─── Writes ───────────────────────────────────────────────────────────────

export function useRegisterCreator() {
  const { writeContractAsync, data: hash, isPending, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  async function register({ handle, metadataURI }) {
    return writeContractAsync({
      address:      PLATFORM_ADDRESS,
      abi:          CREATOR_PLATFORM_ABI,
      functionName: "registerCreator",
      args:         [handle, metadataURI],
    });
  }

  return { register, hash, isPending, isConfirming, isSuccess, reset };
}

export function useCreateTier() {
  const { writeContractAsync, data: hash, isPending, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  async function createTier({ name, description, priceEther }) {
    return writeContractAsync({
      address:      PLATFORM_ADDRESS,
      abi:          CREATOR_PLATFORM_ABI,
      functionName: "createTier",
      args:         [name, description, parseEther(priceEther)],
    });
  }

  return { createTier, hash, isPending, isConfirming, isSuccess, reset };
}

export function useSupport() {
  const { writeContractAsync, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  async function support({ creatorWallet, tierId, priceWei }) {
    return writeContractAsync({
      address:      PLATFORM_ADDRESS,
      abi:          CREATOR_PLATFORM_ABI,
      functionName: "support",
      args:         [creatorWallet, tierId],
      value:        priceWei,
    });
  }

  return { support, hash, isPending, isConfirming, isSuccess, error, reset };
}

export function useWithdraw() {
  const { writeContractAsync, data: hash, isPending, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  async function withdraw() {
    return writeContractAsync({
      address:      PLATFORM_ADDRESS,
      abi:          CREATOR_PLATFORM_ABI,
      functionName: "withdraw",
    });
  }

  return { withdraw, hash, isPending, isConfirming, isSuccess, reset };
}

// ─── Utility ──────────────────────────────────────────────────────────────

export function useWalletBalance() {
  const { address } = useAccount();
  const { data } = useBalance({ address });
  return {
    balance:    data ? parseFloat(formatEther(data.value)).toFixed(4) : "0.0000",
    symbol:     data?.symbol ?? "ETH",
    balanceWei: data?.value ?? 0n,
  };
}
