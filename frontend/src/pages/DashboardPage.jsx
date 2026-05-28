// src/pages/DashboardPage.jsx
import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther, parseEther } from "viem";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  usePendingWithdrawal,
  useWithdraw,
  useCreateTier,
  useTierCounter,
  useTier,
  PLATFORM_ADDRESS,
} from "../hooks/useCreatorPlatform.js";
import { CREATOR_PLATFORM_ABI } from "../abis/contracts.js";

function getField(data, index, key) {
  if (!data) return undefined;
  if (Array.isArray(data)) return data[index];
  return data[key];
}

// ── Один рядок тиру з редактором і видаленням ──
function TierRow({ tierId, creatorAddr, onUpdate }) {
  const { data: tier, refetch } = useTier(tierId);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", description: "", price: "" });
  const [txMsg, setTxMsg] = useState("");

  // Деактивація тиру (видалення)
  const { writeContractAsync: deactivate, data: deactivateHash, isPending: isDeactivating } = useWriteContract();
  const { isSuccess: deactivated } = useWaitForTransactionReceipt({ hash: deactivateHash });

  // Для редагування — тир не можна змінити on-chain, тому деактивуємо старий і створюємо новий
  const { writeContractAsync: createNew, data: createHash, isPending: isCreating } = useWriteContract();
  const { isSuccess: created } = useWaitForTransactionReceipt({ hash: createHash });

  useEffect(() => {
    if (deactivated || created) {
      refetch();
      onUpdate();
      setEditing(false);
      setTxMsg("");
    }
  }, [deactivated, created]);

  if (!tier) return null;

  const creator     = getField(tier, 1, "creator");
  const name        = getField(tier, 2, "name");
  const desc        = getField(tier, 3, "description");
  const price       = getField(tier, 4, "pricePerMonth");
  const supporters  = getField(tier, 5, "currentSupporters");
  const active      = getField(tier, 6, "active");

  if (!active || !creator || creator.toLowerCase() !== creatorAddr.toLowerCase()) return null;

  const priceEth = price ? parseFloat(formatEther(price)).toFixed(4) : "0";

  function startEdit() {
    setEditForm({ name: name || "", description: desc || "", price: priceEth });
    setEditing(true);
    setTxMsg("");
  }

  async function handleDeactivate() {
    if (!confirm(`Видалити тир "${name}"? Це незворотня дія.`)) return;
    setTxMsg("");
    try {
      await deactivate({
        address:      PLATFORM_ADDRESS,
        abi:          CREATOR_PLATFORM_ABI,
        functionName: "deactivateTier",
        args:         [tierId],
      });
    } catch (err) {
      setTxMsg("❌ " + (err.shortMessage || "Помилка"));
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!editForm.name || !editForm.description || !editForm.price) return;
    setTxMsg("");
    try {
      // 1. Деактивуємо старий тир
      await deactivate({
        address:      PLATFORM_ADDRESS,
        abi:          CREATOR_PLATFORM_ABI,
        functionName: "deactivateTier",
        args:         [tierId],
      });
      // 2. Створюємо новий з оновленими даними
      await createNew({
        address:      PLATFORM_ADDRESS,
        abi:          CREATOR_PLATFORM_ABI,
        functionName: "createTier",
        args:         [editForm.name, editForm.description, parseEther(editForm.price)],
      });
      setTxMsg("✅ Тир оновлено!");
    } catch (err) {
      setTxMsg("❌ " + (err.shortMessage || "Помилка збереження"));
    }
  }

  if (editing) {
    return (
      <div className="py-4 border-b border-white/5 last:border-b-0">
        <form onSubmit={handleSave} className="space-y-3">
          <p className="text-xs text-gray-400 mb-2">Редагування тиру</p>
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-gray-500 mb-1">Назва *</label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                required maxLength={50}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 mb-1">Ціна (ETH/місяць) *</label>
              <input
                type="number"
                step="0.001" min="0.001"
                value={editForm.price}
                onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                required
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] text-gray-500 mb-1">Опис *</label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              rows={2} required maxLength={200}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500 resize-none"
            />
          </div>
          {txMsg && <p className="text-xs">{txMsg}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isDeactivating || isCreating}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 rounded-lg text-xs font-medium text-white transition-colors"
            >
              {isDeactivating || isCreating ? "Зберігаю..." : "Зберегти зміни"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-300 transition-colors"
            >
              Скасувати
            </button>
          </div>
          <p className="text-[10px] text-gray-600">
            ℹ️ Редагування створює новий тир і деактивує старий (on-chain)
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 py-3 border-b border-white/5 last:border-b-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white">{name}</p>
        <p className="text-xs text-gray-500 truncate">{desc}</p>
        <p className="text-[10px] text-gray-600 mt-0.5">
          👥 {Number(supporters || 0)} supporters
        </p>
      </div>
      <div className="text-right mr-2">
        <p className="text-sm font-semibold text-violet-400">{priceEth} ETH</p>
        <p className="text-[10px] text-gray-500">/ month</p>
      </div>
      {/* Кнопки дій */}
      <div className="flex gap-1.5 shrink-0">
        <button
          onClick={startEdit}
          title="Редагувати"
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-violet-500/20 hover:text-violet-300 text-gray-400 transition-colors text-sm"
        >
          ✏️
        </button>
        <button
          onClick={handleDeactivate}
          disabled={isDeactivating}
          title="Видалити"
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-gray-400 transition-colors text-sm disabled:opacity-50"
        >
          {isDeactivating ? "⏳" : "🗑️"}
        </button>
      </div>
    </div>
  );
}

// ── Головна сторінка Dashboard ──
export function DashboardPage() {
  const { address, isConnected } = useAccount();
  const [refresh, setRefresh] = useState(0);

  const { data: creatorData, isLoading, refetch: refetchCreator } = useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "creators",
    args:         address ? [address] : undefined,
    query:        { enabled: Boolean(address) },
  });

  const { data: pending, refetch: refetchPending } = usePendingWithdrawal(address);
  const { data: tierCounter, refetch: refetchTiers } = useTierCounter();

  const { withdraw, isPending: isWithdrawing, isSuccess: withdrawn } = useWithdraw();
  const { createTier, isPending: isCreating, isSuccess: tierCreated } = useCreateTier();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", price: "0.01" });
  const [txError, setTxError] = useState("");

  useEffect(() => { if (withdrawn) { refetchPending(); refetchCreator(); } }, [withdrawn]);
  useEffect(() => {
    if (tierCreated) {
      refetchTiers();
      setShowForm(false);
      setForm({ name: "", description: "", price: "0.01" });
      setRefresh(r => r + 1);
    }
  }, [tierCreated]);

  function handleUpdate() {
    refetchTiers();
    setRefresh(r => r + 1);
  }

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="text-4xl">🔐</div>
        <p className="text-gray-400 text-sm mb-2">Підключи гаманець для доступу до дашборду</p>
        <ConnectButton />
      </div>
    );
  }

  if (isLoading) {
    return <div className="text-center py-20 text-gray-500 animate-pulse text-sm">Завантажую дані...</div>;
  }

  const handle         = getField(creatorData, 1, "handle");
  const active         = getField(creatorData, 4, "active");
  const totalEarnedWei = getField(creatorData, 5, "totalEarned");
  const supporterCount = getField(creatorData, 6, "supporterCount");

  if (!active) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-lg font-semibold text-white mb-2">Ти не зареєстрований як автор</h2>
        <p className="text-gray-400 text-sm mb-6">Спочатку зареєструйся.</p>
        <a href="/register" className="inline-block px-5 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl text-sm font-medium text-white transition-colors">
          Зареєструватись
        </a>
      </div>
    );
  }

  const pendingEth  = pending ? parseFloat(formatEther(pending)).toFixed(6) : "0.000000";
  const totalEarned = totalEarnedWei ? parseFloat(formatEther(totalEarnedWei)).toFixed(4) : "0.0000";

  async function handleWithdraw() {
    setTxError("");
    try { await withdraw(); }
    catch (err) { setTxError(err.shortMessage || "Помилка виводу"); }
  }

  async function handleCreateTier(e) {
    e.preventDefault();
    setTxError("");
    try {
      await createTier({ name: form.name, description: form.description, priceEther: form.price });
    } catch (err) {
      setTxError(err.shortMessage || "Помилка створення тиру");
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-gray-400 text-sm">@{handle}</p>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { emoji: "👥", value: supporterCount?.toString() ?? "0", label: "Supporters" },
          { emoji: "📈", value: `${totalEarned} ETH`,              label: "Total Earned" },
          { emoji: "🏷️", value: "5%",                               label: "Platform Fee" },
          { emoji: "💜", value: "95%",                               label: "Your Share"   },
        ].map(({ emoji, value, label }) => (
          <div key={label} className="bg-white/4 border border-white/8 rounded-xl p-4">
            <div className="text-lg mb-1">{emoji}</div>
            <p className="text-lg font-bold text-white">{value}</p>
            <p className="text-[10px] text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Вивід коштів */}
      <div className="bg-gradient-to-br from-violet-900/25 to-purple-900/15 border border-violet-500/20 rounded-2xl p-5 mb-6">
        <h2 className="font-semibold text-white text-sm mb-1">Кошти для виводу</h2>
        <p className="text-gray-400 text-xs mb-4">95% від підтримок зберігається у смарт-контракті.</p>
        <div className="flex items-end gap-4 flex-wrap">
          <div>
            <p className="text-3xl font-bold text-white">{pendingEth}</p>
            <p className="text-xs text-gray-400">ETH доступно</p>
          </div>
          <button
            onClick={handleWithdraw}
            disabled={!pending || pending === 0n || isWithdrawing}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              !pending || pending === 0n
                ? "bg-white/5 text-gray-500 cursor-not-allowed"
                : isWithdrawing
                  ? "bg-violet-600/50 text-gray-300 animate-pulse"
                  : "bg-violet-600 hover:bg-violet-500 text-white"
            }`}
          >
            {isWithdrawing ? "Виводжу..." : withdrawn ? "✓ Виведено!" : "Вивести ETH"}
          </button>
        </div>
        {txError && <p className="text-red-400 text-xs mt-2">❌ {txError}</p>}
      </div>

      {/* Тири */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-white text-sm">Тири підтримки</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded-xl text-xs font-medium transition-colors"
        >
          {showForm ? "Скасувати" : "+ Новий тир"}
        </button>
      </div>

      {/* Форма нового тиру */}
      {showForm && (
        <form onSubmit={handleCreateTier} className="bg-white/4 border border-white/10 rounded-2xl p-5 mb-5 space-y-4">
          <h3 className="font-medium text-white text-sm">Новий тир підтримки</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Назва *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Bronze / Silver / Gold" required maxLength={50}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Ціна / місяць (ETH) *</label>
              <input type="number" step="0.001" min="0.001" value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })} required
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Опис *</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2} placeholder="Що отримають підписники?" required maxLength={200}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500 resize-none" />
          </div>
          {txError && <p className="text-red-400 text-xs">❌ {txError}</p>}
          <button type="submit" disabled={isCreating}
            className="px-5 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 rounded-xl text-sm font-medium transition-colors">
            {isCreating ? "Створюю..." : "Створити тир"}
          </button>
        </form>
      )}

      {/* Список тирів */}
      <div className="bg-white/3 border border-white/8 rounded-xl px-4 py-2">
        {!tierCounter || tierCounter === 0n ? (
          <p className="text-gray-500 text-sm text-center py-6">Поки що немає тирів. Створи перший!</p>
        ) : (
          <div key={refresh}>
            {Array.from({ length: Number(tierCounter) }, (_, i) => (
              <TierRow
                key={i + 1}
                tierId={BigInt(i + 1)}
                creatorAddr={address}
                onUpdate={handleUpdate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
