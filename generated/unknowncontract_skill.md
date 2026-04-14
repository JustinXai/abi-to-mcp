---
name: unknowncontract
description: Interact with UnknownContract smart contract on Ethereum
---

# UnknownContract Skill

## Overview

This skill enables AI agents to interact with the **UnknownContract** smart contract.

## Environment Setup

Before using this skill, ensure the following environment variables are configured:

```bash
export RPC_URL="https://mainnet.infura.io/v3/YOUR_PROJECT_ID"
export PRIVATE_KEY="0x..."
export CONTRACT_ADDRESS="0x..."
```

## Read Functions (View)

### name

**Signature:** `name()`

**Returns:** string

**Description:** Read name(none) => string

### symbol

**Signature:** `symbol()`

**Returns:** string

**Description:** Read symbol(none) => string

### decimals

**Signature:** `decimals()`

**Returns:** uint8

**Description:** Read decimals(none) => uint8

### totalSupply

**Signature:** `totalSupply()`

**Returns:** uint256

**Description:** Read totalSupply(none) => uint256

### balanceOf

**Signature:** `balanceOf(address account)`

**Returns:** uint256

**Description:** Read balanceOf(address account) => uint256

**Parameters:**
- `account` (address)

### allowance

**Signature:** `allowance(address owner, address spender)`

**Returns:** uint256

**Description:** Read allowance(address owner, address spender) => uint256

**Parameters:**
- `owner` (address)
- `spender` (address)

## Write Functions (State Changing)

### transfer

**Signature:** `transfer(address to, uint256 amount)`

**Returns:** bool

**Description:** Write transfer(address to, uint256 amount) => bool

**Warning:** This function modifies contract state and requires gas.

**Parameters:**
- `to` (address)
- `amount` (uint256)

### approve

**Signature:** `approve(address spender, uint256 amount)`

**Returns:** bool

**Description:** Write approve(address spender, uint256 amount) => bool

**Warning:** This function modifies contract state and requires gas.

**Parameters:**
- `spender` (address)
- `amount` (uint256)

### transferFrom

**Signature:** `transferFrom(address from, address to, uint256 amount)`

**Returns:** bool

**Description:** Write transferFrom(address from, address to, uint256 amount) => bool

**Warning:** This function modifies contract state and requires gas.

**Parameters:**
- `from` (address)
- `to` (address)
- `amount` (uint256)

### mint

**Signature:** `mint(address to, uint256 amount)`

**Returns:** bool

**Description:** Write mint(address to, uint256 amount) => bool

**Warning:** This function modifies contract state and requires gas.

**Parameters:**
- `to` (address)
- `amount` (uint256)

### burn

**Signature:** `burn(uint256 amount)`

**Returns:** bool

**Description:** Write burn(uint256 amount) => bool

**Warning:** This function modifies contract state and requires gas.

**Parameters:**
- `amount` (uint256)

## Events

Monitor these events for real-time contract activity:

### Transfer

**Inputs:** [indexed] address from, [indexed] address to, uint256 value

### Approval

**Inputs:** [indexed] address owner, [indexed] address spender, uint256 value

## Usage Example

```typescript
import { tools, call } from './unknowncontract-mcp-server.ts';

// Read function example
const result = await call('balanceOf', { account: '0x...' });

// Write function example
const tx = await call('transfer', { to: '0x...', amount: '1000000' });
```

## Notes

- All numeric values (uint256, etc.) are handled as strings to avoid precision loss
- Addresses must be valid Ethereum addresses (0x...)
- Transaction results include both the transaction hash and events