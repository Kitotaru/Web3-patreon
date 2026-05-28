// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CreatorPlatform
 * @notice Web3 платформа для підтримки авторів через блокчейн (без NFT)
 *
 * Логіка:
 * 1. Автор реєструється on-chain
 * 2. Автор створює тири підтримки (Bronze, Silver, Gold...)
 * 3. Фан підтримує автора через support() — 95% автору, 5% платформі
 * 4. Автор виводить кошти через withdraw() (pull pattern - безпечно)
 */
contract CreatorPlatform {

    struct Creator {
        address wallet;
        string  handle;
        string  metadataURI;
        uint256 createdAt;
        bool    active;
        uint256 totalEarned;
        uint256 supporterCount;
    }

    struct Tier {
        uint256 id;
        address creator;
        string  name;
        string  description;
        uint256 pricePerMonth;
        uint256 currentSupporters;
        bool    active;
    }

    struct Subscription {
        uint256 tierId;
        uint256 startedAt;
        uint256 expiresAt;
        bool    active;
    }

    // ─── State ───────────────────────────────────────────────────────────
    address public immutable owner;
    address public treasury;
    uint256 public platformFeeBps = 500; // 5% = 500 basis points

    mapping(address => Creator) public creators;
    mapping(string  => address) public handleToAddress;
    mapping(uint256 => Tier)    public tiers;
    mapping(address => mapping(address => Subscription)) public subscriptions;
    mapping(address => uint256) public pendingWithdrawals;

    uint256 public tierCounter;
    address[] public creatorList;
    uint256 public totalPlatformEarned;

    // ─── Events ──────────────────────────────────────────────────────────
    event CreatorRegistered(address indexed wallet, string handle);
    event TierCreated(uint256 indexed tierId, address indexed creator, string name, uint256 price);
    event Supported(address indexed fan, address indexed creator, uint256 tierId, uint256 amount, uint256 expiresAt);
    event Withdrawal(address indexed creator, uint256 amount);

    // ─── Errors ──────────────────────────────────────────────────────────
    error HandleTaken();
    error CreatorNotFound();
    error TierNotFound();
    error TierInactive();
    error AlreadySupporting();
    error InsufficientPayment();
    error NothingToWithdraw();

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier creatorExists(address wallet) {
        if (!creators[wallet].active) revert CreatorNotFound();
        _;
    }

    constructor(address _treasury) {
        require(_treasury != address(0), "Zero address");
        owner    = msg.sender;
        treasury = _treasury;
    }

    // ─── Creator Functions ───────────────────────────────────────────────

    function registerCreator(string calldata handle, string calldata metadataURI) external {
        if (handleToAddress[handle] != address(0)) revert HandleTaken();
        if (creators[msg.sender].active) revert HandleTaken();

        creators[msg.sender] = Creator({
            wallet:         msg.sender,
            handle:         handle,
            metadataURI:    metadataURI,
            createdAt:      block.timestamp,
            active:         true,
            totalEarned:    0,
            supporterCount: 0
        });

        handleToAddress[handle] = msg.sender;
        creatorList.push(msg.sender);
        emit CreatorRegistered(msg.sender, handle);
    }

    function updateProfile(string calldata newMetadataURI) external creatorExists(msg.sender) {
        creators[msg.sender].metadataURI = newMetadataURI;
    }

    // ─── Tier Functions ──────────────────────────────────────────────────

    function createTier(
        string calldata name,
        string calldata description,
        uint256 pricePerMonth
    ) external creatorExists(msg.sender) returns (uint256 tierId) {
        require(pricePerMonth > 0, "Price must be > 0");
        tierId = ++tierCounter;
        tiers[tierId] = Tier({
            id:                tierId,
            creator:           msg.sender,
            name:              name,
            description:       description,
            pricePerMonth:     pricePerMonth,
            currentSupporters: 0,
            active:            true
        });
        emit TierCreated(tierId, msg.sender, name, pricePerMonth);
    }

    function deactivateTier(uint256 tierId) external {
        require(tiers[tierId].creator == msg.sender, "Not your tier");
        tiers[tierId].active = false;
    }

    // ─── Support Functions ───────────────────────────────────────────────

    function support(address creatorWallet, uint256 tierId) external payable creatorExists(creatorWallet) {
        Tier storage tier = tiers[tierId];
        if (tier.creator != creatorWallet) revert TierNotFound();
        if (!tier.active) revert TierInactive();
        if (msg.value < tier.pricePerMonth) revert InsufficientPayment();

        Subscription storage existing = subscriptions[msg.sender][creatorWallet];
        if (existing.active && block.timestamp < existing.expiresAt) revert AlreadySupporting();

        uint256 expiry = block.timestamp + 30 days;
        subscriptions[msg.sender][creatorWallet] = Subscription({
            tierId:    tierId,
            startedAt: block.timestamp,
            expiresAt: expiry,
            active:    true
        });

        tier.currentSupporters++;
        creators[creatorWallet].supporterCount++;
        creators[creatorWallet].totalEarned += msg.value;

        // 5% платформі, 95% автору
        uint256 platformCut = (msg.value * platformFeeBps) / 10_000;
        uint256 creatorCut  = msg.value - platformCut;

        pendingWithdrawals[creatorWallet] += creatorCut;
        totalPlatformEarned += platformCut;

        // Платформі - одразу
        (bool ok,) = treasury.call{value: platformCut}("");
        require(ok, "Treasury transfer failed");

        emit Supported(msg.sender, creatorWallet, tierId, msg.value, expiry);
    }

    function withdraw() external {
        uint256 amount = pendingWithdrawals[msg.sender];
        if (amount == 0) revert NothingToWithdraw();
        pendingWithdrawals[msg.sender] = 0;
        (bool ok,) = msg.sender.call{value: amount}("");
        require(ok, "Transfer failed");
        emit Withdrawal(msg.sender, amount);
    }

    // ─── View Functions ──────────────────────────────────────────────────

    function isSupporting(address fan, address creator) external view returns (bool) {
        Subscription storage s = subscriptions[fan][creator];
        return s.active && block.timestamp < s.expiresAt;
    }

    function getCreatorList() external view returns (address[] memory) {
        return creatorList;
    }

    function getCreatorByHandle(string calldata handle) external view returns (Creator memory) {
        address wallet = handleToAddress[handle];
        if (wallet == address(0)) revert CreatorNotFound();
        return creators[wallet];
    }

    function getTier(uint256 tierId) external view returns (Tier memory) {
        return tiers[tierId];
    }

    function pendingFor(address creator) external view returns (uint256) {
        return pendingWithdrawals[creator];
    }

    function getCreatorCount() external view returns (uint256) {
        return creatorList.length;
    }

    // ─── Admin ───────────────────────────────────────────────────────────

    function setTreasury(address newTreasury) external onlyOwner {
        require(newTreasury != address(0), "Zero address");
        treasury = newTreasury;
    }

    function setPlatformFee(uint256 newFeeBps) external onlyOwner {
        require(newFeeBps <= 1000, "Max 10%");
        platformFeeBps = newFeeBps;
    }
}
