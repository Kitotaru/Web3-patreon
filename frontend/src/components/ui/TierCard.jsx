// src/components/ui/TierCard.jsx
import { formatEther } from "viem";
import { useAccount } from "wagmi";
import { useSupport, useIsSupporting } from "../../hooks/useCreatorPlatform.js";

const TIER_STYLES = [
  { bg: "from-amber-900/30 to-amber-800/10", emoji: "⭐" },
  { bg: "from-slate-700/30 to-slate-600/10", emoji: "⚡" },
  { bg: "from-yellow-900/30 to-yellow-800/10", emoji: "👑" },
  { bg: "from-cyan-900/30 to-cyan-800/10",   emoji: "💎" },
];

export function TierCard({ tierId, creator, name, description, pricePerMonth, currentSupporters, index = 0 }) {
  const { address } = useAccount();
  const { support, isPending, isConfirming, isSuccess, error } = useSupport();
  const { data: isSupporting, refetch } = useIsSupporting(address, creator);

  const style = TIER_STYLES[index % TIER_STYLES.length];
  const priceFormatted = parseFloat(formatEther(pricePerMonth)).toFixed(4);

  async function handleSupport() {
    if (!address || isSupporting) return;
    try {
      await support({
        creatorWallet: creator,
        tierId:        tierId,
        priceWei:      pricePerMonth,
      });
      setTimeout(() => refetch(), 2000);
    } catch (err) {
      console.error("Support failed:", err);
    }
  }

  function getButtonText() {
    if (!address)     return "Connect Wallet to Support";
    if (isPending)    return "Confirm in MetaMask...";
    if (isConfirming) return "Processing...";
    return `Support for ${priceFormatted} ETH`;
  }

  const isActive = isSupporting || isSuccess;

  return (
    <div className={`relative rounded-2xl border border-white/10 bg-gradient-to-br p-5 hover:border-white/20 transition-all ${style.bg}`}>
      <div className="flex items-center gap-2.5 mb-3">
        <span className="text-xl">{style.emoji}</span>
        <div>
          <h3 className="font-semibold text-white text-sm">{name}</h3>
          <p className="text-[10px] text-gray-500">{Number(currentSupporters)} supporters</p>
        </div>
      </div>

      <div className="mb-3">
        <span className="text-2xl font-bold text-white">{priceFormatted}</span>
        <span className="text-gray-400 text-xs ml-1">ETH / month</span>
      </div>

      <p className="text-xs text-gray-400 mb-4 leading-relaxed min-h-[36px]">{description}</p>

      <ul className="space-y-1.5 mb-5">
        <li className="flex items-center gap-2 text-xs text-gray-300">
          <span className="text-green-400 text-[10px]">✓</span>
          Direct support to creator
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-300">
          <span className="text-green-400 text-[10px]">✓</span>
          On-chain transparency
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-300">
          <span className="text-green-400 text-[10px]">✓</span>
          95% goes to creator
        </li>
      </ul>

      {isActive ? (
        <div className="w-full py-2.5 rounded-xl bg-green-500/15 border border-green-500/25 text-center text-xs text-green-400 font-medium">
          ✓ Supporting Active
        </div>
      ) : (
        <button
          onClick={handleSupport}
          disabled={!address || isPending || isConfirming}
          className={`w-full py-2.5 rounded-xl text-xs font-medium transition-all ${
            !address
              ? "bg-white/5 text-gray-500 cursor-not-allowed"
              : isPending || isConfirming
                ? "bg-violet-600/50 text-gray-300 cursor-wait animate-pulse"
                : "bg-violet-600 hover:bg-violet-500 text-white active:scale-[0.98]"
          }`}
        >
          {getButtonText()}
        </button>
      )}

      {error && (
        <p className="text-red-400 text-[10px] mt-2 truncate" title={error.message}>
          {error.shortMessage || "Transaction failed"}
        </p>
      )}
    </div>
  );
}
