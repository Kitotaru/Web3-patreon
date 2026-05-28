// src/abis/contracts.js
// ABI - інтерфейс для роботи з контрактом

export const CREATOR_PLATFORM_ABI = [
  // ── Events ──
  { type:"event", name:"CreatorRegistered", inputs:[{name:"wallet",type:"address",indexed:true},{name:"handle",type:"string",indexed:false}] },
  { type:"event", name:"TierCreated", inputs:[{name:"tierId",type:"uint256",indexed:true},{name:"creator",type:"address",indexed:true},{name:"name",type:"string",indexed:false},{name:"price",type:"uint256",indexed:false}] },
  { type:"event", name:"Supported", inputs:[{name:"fan",type:"address",indexed:true},{name:"creator",type:"address",indexed:true},{name:"tierId",type:"uint256",indexed:false},{name:"amount",type:"uint256",indexed:false},{name:"expiresAt",type:"uint256",indexed:false}] },
  { type:"event", name:"Withdrawal", inputs:[{name:"creator",type:"address",indexed:true},{name:"amount",type:"uint256",indexed:false}] },

  // ── Read ──
  {
    type:"function", name:"creators", stateMutability:"view",
    inputs:[{name:"wallet",type:"address"}],
    outputs:[
      {name:"wallet",type:"address"},
      {name:"handle",type:"string"},
      {name:"metadataURI",type:"string"},
      {name:"createdAt",type:"uint256"},
      {name:"active",type:"bool"},
      {name:"totalEarned",type:"uint256"},
      {name:"supporterCount",type:"uint256"},
    ],
  },
  {
    type:"function", name:"getTier", stateMutability:"view",
    inputs:[{name:"tierId",type:"uint256"}],
    outputs:[{
      type:"tuple",
      components:[
        {name:"id",type:"uint256"},
        {name:"creator",type:"address"},
        {name:"name",type:"string"},
        {name:"description",type:"string"},
        {name:"pricePerMonth",type:"uint256"},
        {name:"currentSupporters",type:"uint256"},
        {name:"active",type:"bool"},
      ]
    }],
  },
  {
    type:"function", name:"getCreatorByHandle", stateMutability:"view",
    inputs:[{name:"handle",type:"string"}],
    outputs:[{
      type:"tuple",
      components:[
        {name:"wallet",type:"address"},
        {name:"handle",type:"string"},
        {name:"metadataURI",type:"string"},
        {name:"createdAt",type:"uint256"},
        {name:"active",type:"bool"},
        {name:"totalEarned",type:"uint256"},
        {name:"supporterCount",type:"uint256"},
      ]
    }],
  },
  { type:"function", name:"isSupporting", stateMutability:"view", inputs:[{name:"fan",type:"address"},{name:"creator",type:"address"}], outputs:[{name:"",type:"bool"}] },
  { type:"function", name:"getCreatorList", stateMutability:"view", inputs:[], outputs:[{name:"",type:"address[]"}] },
  { type:"function", name:"tierCounter", stateMutability:"view", inputs:[], outputs:[{name:"",type:"uint256"}] },
  { type:"function", name:"pendingFor", stateMutability:"view", inputs:[{name:"creator",type:"address"}], outputs:[{name:"",type:"uint256"}] },
  { type:"function", name:"getCreatorCount", stateMutability:"view", inputs:[], outputs:[{name:"",type:"uint256"}] },
  { type:"function", name:"platformFeeBps", stateMutability:"view", inputs:[], outputs:[{name:"",type:"uint256"}] },

  // ── Write ──
  { type:"function", name:"registerCreator", stateMutability:"nonpayable", inputs:[{name:"handle",type:"string"},{name:"metadataURI",type:"string"}], outputs:[] },
  { type:"function", name:"createTier", stateMutability:"nonpayable", inputs:[{name:"name",type:"string"},{name:"description",type:"string"},{name:"pricePerMonth",type:"uint256"}], outputs:[{name:"tierId",type:"uint256"}] },
  { type:"function", name:"support", stateMutability:"payable", inputs:[{name:"creatorWallet",type:"address"},{name:"tierId",type:"uint256"}], outputs:[] },
  { type:"function", name:"withdraw", stateMutability:"nonpayable", inputs:[], outputs:[] },
  { type:"function", name:"updateProfile", stateMutability:"nonpayable", inputs:[{name:"newMetadataURI",type:"string"}], outputs:[] },
  { type:"function", name:"deactivateTier", stateMutability:"nonpayable", inputs:[{name:"tierId",type:"uint256"}], outputs:[] },
];
