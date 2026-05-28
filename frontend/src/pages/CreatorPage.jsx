// src/pages/CreatorPage.jsx
import { useParams } from "react-router-dom";
import { useCreatorByHandle, useTierCounter, useTier } from "../hooks/useCreatorPlatform.js";
import { TierCard } from "../components/ui/TierCard.jsx";

function TierLoader({ tierId, creatorAddr, index }) {
  const { data: tier } = useTier(tierId);

  if (!tier || tier.creator.toLowerCase() !== creatorAddr.toLowerCase() || !tier.active) {
    return null;
  }

  return (
    <TierCard
      tierId={tierId}
      creator={creatorAddr}
      name={tier.name}
      description={tier.description}
      pricePerMonth={tier.pricePerMonth}
      currentSupporters={tier.currentSupporters}
      index={index}
    />
  );
}

export function CreatorPage() {
  const { handle } = useParams();
  const { data: creator, isLoading, error } = useCreatorByHandle(handle);
  const { data: totalTiers } = useTierCounter();

  if (isLoading) {
    return <div className="text-center py-20 text-gray-500 animate-pulse text-sm">Завантажую профіль...</div>;
  }

  if (error || !creator || !creator.active) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 text-lg mb-2">Автора @{handle} не знайдено</p>
        <p className="text-gray-600 text-sm">Профіль не зареєстрований на блокчейні.</p>
      </div>
    );
  }

  const hue = parseInt(creator.wallet.slice(2, 4), 16) * 1.4;
  const joinedDate = new Date(Number(creator.createdAt) * 1000);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-5 items-start mb-8">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0"
          style={{ background: `hsl(${hue}deg 55% 35%)` }}
        >
          {creator.handle.slice(0, 2).toUpperCase()}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <h1 className="text-xl font-bold text-white">@{creator.handle}</h1>
            <span className="text-[10px] bg-green-500/15 text-green-400 border border-green-500/25 px-2 py-0.5 rounded-full">
              On-chain ✓
            </span>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-gray-400">
            <span>👥 {creator.supporterCount?.toString() ?? "0"} supporters</span>
            <span>📅 {joinedDate.toLocaleDateString()}</span>
            <span className="font-mono">{creator.wallet.slice(0, 8)}...{creator.wallet.slice(-4)}</span>
          </div>

          {creator.metadataURI && creator.metadataURI.startsWith("data:application/json") && (
            <ProfileMeta uri={creator.metadataURI} />
          )}
        </div>
      </div>

      <h2 className="text-base font-semibold text-white mb-4">Підтримай @{creator.handle}</h2>

      {!totalTiers || totalTiers === 0n ? (
        <div className="text-center py-12 bg-white/3 border border-white/8 rounded-xl">
          <p className="text-gray-500 text-sm">Автор ще не створив тири підтримки.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: Number(totalTiers) }, (_, i) => (
            <TierLoader
              key={i + 1}
              tierId={BigInt(i + 1)}
              creatorAddr={creator.wallet}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Helper to display profile bio
function ProfileMeta({ uri }) {
  try {
    const json = decodeURIComponent(uri.split(",")[1]);
    const data = JSON.parse(json);
    if (!data.bio) return null;
    return <p className="text-sm text-gray-300 mt-3 leading-relaxed">{data.bio}</p>;
  } catch {
    return null;
  }
}
