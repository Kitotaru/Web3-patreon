// src/pages/RegisterPage.jsx
import { useState, useEffect } from "react";
import { useAccount, useDisconnect } from "wagmi";
import { useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useRegisterCreator, PLATFORM_ADDRESS } from "../hooks/useCreatorPlatform.js";
import { CREATOR_PLATFORM_ABI } from "../abis/contracts.js";
import { useNavigate } from "react-router-dom";

const HANDLE_RE = /^[a-z0-9_]{3,20}$/;

function getField(data, index, key) {
  if (!data) return undefined;
  if (Array.isArray(data)) return data[index];
  return data[key];
}

export function RegisterPage() {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const navigate = useNavigate();

  const { data: creatorData, isLoading: checkingCreator } = useReadContract({
    address:      PLATFORM_ADDRESS,
    abi:          CREATOR_PLATFORM_ABI,
    functionName: "creators",
    args:         address ? [address] : undefined,
    query:        { enabled: Boolean(address) },
  });

  const [mode,    setMode]    = useState("auto"); // "auto" | "register" | "switch"
  const [handle,  setHandle]  = useState("");
  const [bio,     setBio]     = useState("");
  const [twitter, setTwitter] = useState("");
  const [txError, setTxError] = useState("");

  const { register, isPending, isConfirming, isSuccess } = useRegisterCreator();

  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => navigate("/dashboard"), 2500);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, navigate]);

  const isRegistered = getField(creatorData, 4, "active");
  const creatorHandle = getField(creatorData, 1, "handle");

  const handleError = handle.length > 0 && !HANDLE_RE.test(handle)
    ? "Лише малі літери, цифри, _. Від 3 до 20 символів."
    : "";

  async function handleSubmit(e) {
    e.preventDefault();
    if (!HANDLE_RE.test(handle)) return;
    setTxError("");
    const metadata = JSON.stringify({
      handle, bio,
      links: { twitter: twitter || null },
      wallet: address,
      createdAt: new Date().toISOString(),
    });
    const metadataURI = `data:application/json,${encodeURIComponent(metadata)}`;
    try {
      await register({ handle, metadataURI });
    } catch (err) {
      const msg = err?.shortMessage || err?.message || "";
      if (msg.includes("HandleTaken") || msg.includes("0x902815b9")) {
        setTxError("Цей хендл вже зайнятий. Обери інший.");
      } else {
        setTxError("Транзакція відхилена. Спробуй ще раз.");
      }
    }
  }

  // ── Успішна реєстрація ──
  if (isSuccess) {
    return (
      <div className="max-w-md mx-auto py-20 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-xl font-bold text-white mb-2">Ти on-chain!</h2>
        <p className="text-gray-400 text-sm mb-6">
          Профіль <strong className="text-white">@{handle}</strong> зареєстрований!
        </p>
        <p className="text-gray-500 text-xs">Перенаправляю на Dashboard...</p>
      </div>
    );
  }

  // ── Не підключений ──
  if (!isConnected) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white mb-1">Вхід / Реєстрація</h1>
          <p className="text-sm text-gray-400">Підключи гаманець щоб увійти або зареєструватись.</p>
        </div>
        <div className="bg-white/3 border border-white/8 rounded-2xl p-8 text-center">
          <div className="text-4xl mb-4">🔐</div>
          <p className="text-gray-400 text-sm mb-2">В Web3 твій гаманець = твій акаунт</p>
          <p className="text-gray-600 text-xs mb-6">
            Підключи той самий гаманець — ми тебе впізнаємо автоматично
          </p>
          <ConnectButton />
        </div>
      </div>
    );
  }

  // ── Завантаження ──
  if (checkingCreator) {
    return (
      <div className="text-center py-20 text-gray-500 animate-pulse text-sm">
        Перевіряю твій акаунт...
      </div>
    );
  }

  // ── Вже зареєстрований ──
  if (isRegistered && mode === "auto") {
    return (
      <div className="max-w-md mx-auto py-10">
        {/* Поточний акаунт */}
        <div className="bg-gradient-to-br from-violet-900/25 to-purple-900/15 border border-violet-500/20 rounded-2xl p-6 mb-4 text-center">
          <div className="text-4xl mb-3">👋</div>
          <h2 className="text-xl font-bold text-white mb-1">
            Вітаємо назад!
          </h2>
          <p className="text-violet-300 font-medium mb-1">@{creatorHandle}</p>
          <p className="text-gray-500 text-xs font-mono mb-5">
            {address?.slice(0, 10)}...{address?.slice(-8)}
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              onClick={() => navigate("/dashboard")}
              className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl text-sm font-medium text-white transition-colors"
            >
              Dashboard →
            </button>
            <button
              onClick={() => navigate(`/creator/${creatorHandle}`)}
              className="px-6 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-sm font-medium text-white transition-colors"
            >
              Мій профіль
            </button>
          </div>
        </div>

        {/* Інший акаунт */}
        <div className="bg-white/3 border border-white/8 rounded-2xl p-5">
          <p className="text-sm font-medium text-white mb-1">Хочеш використати інший акаунт?</p>
          <p className="text-xs text-gray-500 mb-4">
            Відключись і підключи інший гаманець для реєстрації нового профілю.
          </p>
          <button
            onClick={() => {
              disconnect();
              setMode("auto");
            }}
            className="w-full py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-sm font-medium text-gray-300 transition-colors"
          >
            Відключити гаманець
          </button>
          <p className="text-[10px] text-gray-600 text-center mt-3">
            Після відключення — підключи інший гаманець у MetaMask
          </p>
        </div>
      </div>
    );
  }

  // ── Форма реєстрації ──
  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">Реєстрація автора</h1>
        <p className="text-sm text-gray-400">
          Підключений гаманець:{" "}
          <span className="font-mono text-gray-300">{address?.slice(0, 8)}...{address?.slice(-6)}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Хендл *</label>
          <input
            type="text"
            value={handle}
            onChange={(e) => { setHandle(e.target.value.toLowerCase()); setTxError(""); }}
            placeholder="your_handle"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500"
            required
          />
          {handleError && <p className="text-red-400 text-xs mt-1">{handleError}</p>}
          {!handleError && handle && (
            <p className="text-gray-600 text-xs mt-1">/creator/{handle}</p>
          )}
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Біо</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            maxLength={300}
            placeholder="Розкажи про себе..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500 resize-none"
          />
          <p className="text-[10px] text-gray-600 text-right mt-0.5">{bio.length}/300</p>
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Twitter (необов'язково)</label>
          <input
            type="text"
            value={twitter}
            onChange={(e) => setTwitter(e.target.value)}
            placeholder="@username"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500"
          />
        </div>

        {txError && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
            ❌ {txError}
          </div>
        )}

        <button
          type="submit"
          disabled={!handle || Boolean(handleError) || isPending || isConfirming}
          className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium text-sm transition-all"
        >
          {isPending     ? "Підтверди в MetaMask..."
           : isConfirming ? "Чекаю підтвердження..."
           : "Зареєструватись"}
        </button>

        {/* Кнопка зміни акаунту */}
        <button
          type="button"
          onClick={() => disconnect()}
          className="w-full py-2.5 text-xs text-gray-500 hover:text-gray-300 transition-colors"
        >
          Відключити і підключити інший гаманець
        </button>
      </form>
    </div>
  );
}
