// src/pages/ExplorePage.jsx
import { Link } from "react-router-dom";
import { useReadContract } from "wagmi";
import { CREATOR_PLATFORM_ABI } from "../abis/contracts.js";
import { PLATFORM_ADDRESS, useCreatorList } from "../hooks/useCreatorPlatform.js";

function CreatorCard({ wallet }) {
  const { data: creator } = useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "creators",
    args:         [wallet],
  });

  if (!creator || !creator[4]) return null; // creator[4] = active

  const handle = creator[1];
  const supporterCount = creator[6];
  const hue = parseInt(wallet.slice(2, 4), 16) * 1.4;

  return (
    <Link
      to={`/creator/${handle}`}
      className="block bg-white/3 border border-white/8 hover:border-violet-500/40 rounded-xl p-4 transition-all group"
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
          style={{ background: `hsl(${hue}deg 55% 35%)` }}
        >
          {handle.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-medium text-sm text-white group-hover:text-violet-300 truncate">@{handle}</p>
          <p className="text-[10px] text-gray-500 font-mono">
            {wallet.slice(0, 6)}...{wallet.slice(-4)}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>👥 {supporterCount?.toString()} supporters</span>
        <span className="text-violet-400 group-hover:text-violet-300">View →</span>
      </div>
    </Link>
  );
}

export function ExplorePage() {
  const { data: creatorList, isLoading } = useCreatorList();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">Знайти авторів</h1>
        <p className="text-sm text-gray-400">Всі профілі зберігаються на блокчейні.</p>
      </div>

      {isLoading && (
        <div className="text-center py-20 text-gray-500 animate-pulse text-sm">
          Завантажую з блокчейну...
        </div>
      )}

      {!isLoading && (!creatorList || creatorList.length === 0) && (
        <div className="text-center py-20">
          <p className="text-gray-500 mb-4">Поки що немає авторів. Будь першим!</p>
          <Link to="/register" className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl text-sm font-medium text-white transition-colors">
            Зареєструватись
          </Link>
        </div>
      )}

      {creatorList && creatorList.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {creatorList.map((wallet) => (
            <CreatorCard key={wallet} wallet={wallet} />
          ))}
        </div>
      )}
    </div>
  );
}
