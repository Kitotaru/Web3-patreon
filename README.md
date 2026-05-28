# Web3 Patreon (без NFT)

Спрощена версія платформи для підтримки авторів через блокчейн.

## Як запустити

### 1. Встанови залежності
```bash
npm install
cd frontend && npm install && cd ..
```

### 2. Термінал 1 — блокчейн
```bash
npx hardhat node
```

### 3. Термінал 2 — деплой контракту
```bash
npx hardhat run scripts/deploy.js --network localhost
```
Скрипт автоматично оновить `frontend/.env` з адресою контракту.

### 4. Термінал 3 — frontend
```bash
cd frontend
npm run dev
```

### 5. Налаштування MetaMask
- Network: Hardhat Local
- RPC URL: http://127.0.0.1:8545
- Chain ID: 31337
- Currency: ETH

Імпортуй приватний ключ з Терміналу 1 (Account #0).

## Функціонал

- ✅ Реєстрація автора on-chain
- ✅ Створення тирів підтримки
- ✅ Підтримка автора через support()
- ✅ Автоматичний розподіл коштів (95% автору, 5% платформі)
- ✅ Вивід коштів автором (pull pattern)
- ✅ Каталог авторів
- ✅ Сторінка профілю автора
- ✅ Dashboard для авторів

## Структура

```
contracts/
  CreatorPlatform.sol    ← смарт-контракт
scripts/
  deploy.js              ← деплой
frontend/
  src/
    abis/contracts.js    ← ABI
    hooks/               ← React хуки для блокчейну
    components/          ← UI компоненти
    pages/               ← Сторінки
```
