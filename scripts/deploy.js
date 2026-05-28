const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("\n🚀 Web3 Creator Platform Deployment");
  console.log("══════════════════════════════════");
  console.log("Network: ", network.name);
  console.log("Deployer:", deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Balance: ", ethers.formatEther(balance), "ETH\n");

  console.log("📦 Deploying CreatorPlatform...");
  const CreatorPlatform = await ethers.getContractFactory("CreatorPlatform");
  const platform = await CreatorPlatform.deploy(deployer.address);
  await platform.waitForDeployment();

  const platformAddr = await platform.getAddress();

  console.log("\n✅ Deployed!");
  console.log("CreatorPlatform:", platformAddr);

  const addresses = {
    network:         network.name,
    CreatorPlatform: platformAddr,
    deployedAt:      new Date().toISOString(),
  };

  const outDir = path.join(__dirname, "../frontend/src/abis");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "addresses.json"),
    JSON.stringify(addresses, null, 2)
  );

  // Також оновимо frontend/.env
  const envPath = path.join(__dirname, "../frontend/.env");
  const envContent = `VITE_PLATFORM_ADDRESS=${platformAddr}\n`;
  fs.writeFileSync(envPath, envContent);

  console.log("📁 Saved: frontend/src/abis/addresses.json");
  console.log("📁 Updated: frontend/.env");
  console.log("\n🎉 Done! Перезапусти frontend (Ctrl+C → npm run dev)\n");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
