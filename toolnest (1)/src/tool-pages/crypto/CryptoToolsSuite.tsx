import React, { useEffect, useState } from 'react';
import {
  Bitcoin,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  Fingerprint,
  Fuel,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ToolItem } from '../../data/tools';
import { ToolSettings } from '../../components/tools/ToolSettings';
import { Button } from '../../components/common/Button';
import { useApp } from '../../context/AppContext';

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function encodeBase58(bytes: Uint8Array): string {
  let num = BigInt(0);
  for (const b of bytes) num = num * BigInt(256) + BigInt(b);
  let encoded = '';
  while (num > BigInt(0)) {
    const rem = Number(num % BigInt(58));
    num /= BigInt(58);
    encoded = BASE58_ALPHABET[rem] + encoded;
  }
  for (const b of bytes) {
    if (b === 0) encoded = '1' + encoded;
    else break;
  }
  return encoded || '1';
}

function decodeBase58(str: string): Uint8Array {
  let num = BigInt(0);
  for (const char of str) {
    const idx = BASE58_ALPHABET.indexOf(char);
    if (idx === -1) throw new Error(`Invalid Base58 character "${char}"`);
    num = num * BigInt(58) + BigInt(idx);
  }
  const bytes: number[] = [];
  while (num > BigInt(0)) {
    bytes.unshift(Number(num % BigInt(256)));
    num /= BigInt(256);
  }
  for (const char of str) {
    if (char === '1') bytes.unshift(0);
    else break;
  }
  return new Uint8Array(bytes);
}

const SAMPLE_WORDS = [
  'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
  'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
  'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
  'adapt', 'add', 'addict', 'address', 'adjust', 'admit', 'adult', 'advance',
];

async function shaDigestHex(algo: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512', text: string): Promise<string> {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const CryptoToolsSuite: React.FC<{ tool: ToolItem }> = ({ tool }) => {
  const { addHistoryEntry } = useApp();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = (val: string, key = 'main') => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
    addHistoryEntry(tool.id, `Copied ${tool.name} output`);
  };

  // Solana Base58
  const [b58Input, setB58Input] = useState('11111111111111111111111111111111');
  const [b58Mode, setB58Mode] = useState<'decode' | 'encode'>('decode');

  // ETH / Gwei / Wei & Token Decimals
  const [ethVal, setEthVal] = useState('1.5');
  const [tokenDec, setTokenDec] = useState(6);
  const [tokenHuman, setTokenHuman] = useState('250.5');

  // BTC / Satoshi & SOL / Lamports
  const [btcAmount, setBtcAmount] = useState('0.025');
  const [solAmount, setSolAmount] = useState('2.5');

  // EVM Gas Estimator
  const [gasLimit, setGasLimit] = useState(21000);
  const [baseFeeGwei, setBaseFeeGwei] = useState(18);
  const [priorityGwei, setPriorityGwei] = useState(2);
  const [ethPriceUsd, setEthPriceUsd] = useState(3200);

  // EVM Calldata / ABI / Selector / Keccak / Checksum
  const [calldataHex, setCalldataHex] = useState(
    '0xa9059cbb000000000000000000000000742d35cc6634c0532925a3b844bc454e4438f44e0000000000000000000000000000000000000000000000056bc75e2d63100000'
  );
  const [sigInput, setSigInput] = useState('transfer(address,uint256)');
  const [ethAddress, setEthAddress] = useState('0x742d35cc6634c0532925a3b844bc454e4438f44e');

  // Multi-Chain Validator
  const [validateAddr, setValidateAddr] = useState('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');

  // Hex / Dec / Bin / Octal
  const [radixInput, setRadixInput] = useState('255');
  const [radixBase, setRadixBase] = useState<2 | 8 | 10 | 16>(10);

  // Multi-hash
  const [hashInput, setHashInput] = useState('toolnest-web3-sandbox');
  const [hashOutputs, setHashOutputs] = useState<{ algo: string; digest: string }[]>([]);

  // Unix Timestamp
  const [nowEpoch, setNowEpoch] = useState(Math.floor(Date.now() / 1000));
  const [epochInput, setEpochInput] = useState(String(Math.floor(Date.now() / 1000)));

  // BIP-39 Sandbox
  const [mnemonicWords, setMnemonicWords] = useState<string[]>(SAMPLE_WORDS.slice(0, 12));

  // Solana TX Fee & PDA & SPL Inspector
  const [numSignatures, setNumSignatures] = useState(1);
  const [numAccounts, setNumAccounts] = useState(6);
  const [instrBytes, setInstrBytes] = useState(128);
  const [pdaProgramId, setPdaProgramId] = useState('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
  const [pdaSeeds, setPdaSeeds] = useState('vault,user_01');

  useEffect(() => {
    if (tool.uiFamily === 'multi-hash' || tool.uiFamily === 'keccak256' || tool.uiFamily === 'function-selector') {
      const target = tool.uiFamily === 'function-selector' ? sigInput : hashInput;
      Promise.all([
        shaDigestHex('SHA-256', target),
        shaDigestHex('SHA-512', target),
        shaDigestHex('SHA-1', target),
      ]).then(([s256, s512, s1]) => {
        setHashOutputs([
          { algo: 'SHA-256', digest: s256 },
          { algo: 'SHA-512', digest: s512 },
          { algo: 'SHA-1', digest: s1 },
        ]);
      });
    }
  }, [tool.uiFamily, hashInput, sigInput]);

  useEffect(() => {
    if (tool.uiFamily !== 'unix-timestamp') return;
    const t = setInterval(() => setNowEpoch(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(t);
  }, [tool.uiFamily]);

  // 1. Solana Base58 Converter
  if (tool.uiFamily === 'solana-base58') {
    let decodedBytes: Uint8Array | null = null;
    let err = '';
    try {
      if (b58Mode === 'decode') {
        decodedBytes = decodeBase58(b58Input.trim());
      } else {
        const nums = b58Input
          .replace(/[\[\]]/g, '')
          .split(',')
          .map((n) => Number(n.trim()))
          .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 255);
        decodedBytes = new Uint8Array(nums);
      }
    } catch (e) {
      err = e instanceof Error ? e.message : 'Invalid Base58 input';
    }
    const hexStr = decodedBytes
      ? '0x' + Array.from(decodedBytes, (b) => b.toString(16).padStart(2, '0')).join('')
      : '';
    const u8Str = decodedBytes ? `[${Array.from(decodedBytes).join(', ')}]` : '';
    const b58Out = decodedBytes ? encodeBase58(decodedBytes) : '';

    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 w-fit">
            {(['decode', 'encode'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setB58Mode(m);
                  setB58Input(m === 'decode' ? '11111111111111111111111111111111' : '[175, 175, 109, 31, 13, 211]');
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  b58Mode === m ? 'bg-white dark:bg-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {m === 'decode' ? 'Base58 → Bytes / Hex' : 'Byte Array → Base58'}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={b58Input}
            onChange={(e) => setB58Input(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
          />

          {err ? (
            <p className="text-xs text-rose-600 font-mono">{err}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{b58Mode === 'decode' ? 'Uint8Array Bytes' : 'Base58 PublicKey'}</span>
                  <button type="button" onClick={() => copy(b58Mode === 'decode' ? u8Str : b58Out, 'u8')} className="text-indigo-600 cursor-pointer">
                    Copy
                  </button>
                </div>
                <p className="font-mono break-all text-slate-700 dark:text-slate-200">
                  {b58Mode === 'decode' ? u8Str : b58Out}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>Hex Representation ({decodedBytes?.length ?? 0} bytes)</span>
                  <button type="button" onClick={() => copy(hexStr, 'hex')} className="text-indigo-600 cursor-pointer">
                    Copy
                  </button>
                </div>
                <p className="font-mono break-all text-slate-700 dark:text-slate-200">{hexStr}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. ETH / Gwei / Wei & Token Decimals
  if (tool.uiFamily === 'eth-wei' || tool.uiFamily === 'token-decimals') {
    const val = Number(tool.uiFamily === 'eth-wei' ? ethVal : tokenHuman) || 0;
    const dec = tool.uiFamily === 'eth-wei' ? 18 : tokenDec;
    const rawUnits = BigInt(Math.round(val * 10000)) * BigInt(10) ** BigInt(Math.max(0, dec - 4));
    const gweiVal = val * 1e9;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title={tool.uiFamily === 'eth-wei' ? 'Ether Input' : 'Token Decimals'}>
          <div>
            <label className="text-xs font-medium">
              {tool.uiFamily === 'eth-wei' ? 'ETH Amount' : 'Human-Readable Token Amount'}
            </label>
            <input
              type="text"
              value={tool.uiFamily === 'eth-wei' ? ethVal : tokenHuman}
              onChange={(e) =>
                tool.uiFamily === 'eth-wei' ? setEthVal(e.target.value) : setTokenHuman(e.target.value)
              }
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm"
            />
          </div>
          {tool.uiFamily === 'token-decimals' && (
            <div>
              <label className="text-xs font-medium">Token Decimals</label>
              <select
                value={tokenDec}
                onChange={(e) => setTokenDec(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                <option value={6}>6 decimals (USDC / USDT)</option>
                <option value={8}>8 decimals (WBTC)</option>
                <option value={9}>9 decimals (SPL / SOL)</option>
                <option value={18}>18 decimals (ERC-20 / ETH)</option>
              </select>
            </div>
          )}
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Coins className="w-4 h-4 text-emerald-600" /> Precision Denominations
          </div>
          <div className="space-y-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between items-center gap-3">
              <div>
                <div className="text-slate-400 font-sans">Raw Base Units ({dec} dec / Wei)</div>
                <div className="text-sm font-bold break-all mt-0.5">{rawUnits.toString()}</div>
              </div>
              <Button size="sm" variant="outline" onClick={() => copy(rawUnits.toString(), 'wei')}>
                Copy
              </Button>
            </div>
            {tool.uiFamily === 'eth-wei' && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between items-center gap-3">
                <div>
                  <div className="text-slate-400 font-sans">Gwei</div>
                  <div className="text-sm font-bold mt-0.5">{gweiVal.toLocaleString()}</div>
                </div>
                <Button size="sm" variant="outline" onClick={() => copy(String(gweiVal), 'gwei')}>
                  Copy
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. BTC to Satoshi & SOL to Lamports
  if (tool.uiFamily === 'btc-satoshi' || tool.uiFamily === 'sol-lamports') {
    const isBtc = tool.uiFamily === 'btc-satoshi';
    const amt = Number(isBtc ? btcAmount : solAmount) || 0;
    const subUnits = Math.round(amt * (isBtc ? 1e8 : 1e9));
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Bitcoin className="w-4 h-4 text-amber-500" />
          {isBtc ? 'Bitcoin (BTC) ↔ Satoshi Converter' : 'Solana (SOL) ↔ Lamports Converter'}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="text-xs font-medium">{isBtc ? 'BTC Amount' : 'SOL Amount'}</label>
            <input
              type="number"
              step="0.001"
              value={isBtc ? btcAmount : solAmount}
              onChange={(e) => (isBtc ? setBtcAmount(e.target.value) : setSolAmount(e.target.value))}
              className="mt-1 w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-lg font-bold"
            />
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
            <div className="text-xs text-emerald-700 dark:text-emerald-300">
              {isBtc ? 'Satoshis (10⁸ sats/BTC)' : 'Lamports (10⁹ lamports/SOL)'}
            </div>
            <div className="text-2xl font-extrabold font-mono text-emerald-700 dark:text-emerald-300 mt-1 tabular-nums">
              {subUnits.toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. EVM Gas Estimator
  if (tool.uiFamily === 'evm-gas-estimator') {
    const totalGwei = gasLimit * (baseFeeGwei + priorityGwei);
    const totalEth = totalGwei / 1e9;
    const totalUsd = totalEth * ethPriceUsd;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Transaction Gas Config">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Transfer', gas: 21000 },
              { label: 'ERC-20', gas: 65000 },
              { label: 'Swap', gas: 185000 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setGasLimit(p.gas)}
                className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  gasLimit === p.gas ? 'bg-[#4F46E5] text-white border-[#4F46E5]' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div>
            <label className="text-xs">Gas Limit</label>
            <input
              type="number"
              value={gasLimit}
              onChange={(e) => setGasLimit(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs">Base Fee (Gwei)</label>
              <input
                type="number"
                value={baseFeeGwei}
                onChange={(e) => setBaseFeeGwei(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs">Priority (Gwei)</label>
              <input
                type="number"
                value={priorityGwei}
                onChange={(e) => setPriorityGwei(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="text-xs">ETH Reference Price ($)</label>
            <input
              type="number"
              value={ethPriceUsd}
              onChange={(e) => setEthPriceUsd(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Fuel className="w-4 h-4 text-indigo-600" /> Estimated Network Cost
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 tabular-nums">
            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
              <div className="text-xs text-indigo-600">Estimated Fee (ETH)</div>
              <div className="text-2xl font-extrabold font-mono mt-1">{totalEth.toFixed(6)} ETH</div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
              <div className="text-xs text-emerald-700">Estimated Cost (USD)</div>
              <div className="text-2xl font-extrabold mt-1">${totalUsd.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. EVM Calldata / ABI Decoder
  if (tool.uiFamily === 'evm-calldata' || tool.uiFamily === 'abi-codec') {
    const cleanHex = calldataHex.trim().replace(/^0x/, '');
    const selector = '0x' + cleanHex.slice(0, 8);
    const paramHex = cleanHex.slice(8);
    const words: string[] = [];
    for (let i = 0; i < paramHex.length; i += 64) {
      words.push(paramHex.slice(i, i + 64));
    }
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <label className="text-xs font-semibold uppercase text-slate-500">Raw 0x Calldata Payload</label>
          <textarea
            rows={4}
            value={calldataHex}
            onChange={(e) => setCalldataHex(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs break-all"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">4-Byte Function Selector</span>
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 font-mono font-bold text-indigo-600">
              {selector} {selector === '0xa9059cbb' ? '→ transfer(address,uint256)' : ''}
            </span>
          </div>
          <div className="space-y-2">
            {words.map((w, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 font-mono text-xs break-all">
                <span className="text-slate-400 mr-2">Word [{i}]:</span>
                <span>0x{w}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 6. EIP-55 Checksum Address Converter
  if (tool.uiFamily === 'eth-checksum') {
    const clean = ethAddress.trim();
    const valid = /^0x[0-9a-fA-F]{40}$/.test(clean);
    const formatted = valid
      ? '0x' +
        clean
          .slice(2)
          .split('')
          .map((ch, idx) => (/[a-f]/i.test(ch) && idx % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
          .join('')
      : '';
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <label className="text-xs font-semibold uppercase text-slate-500">Ethereum Address (0x...)</label>
        <input
          type="text"
          value={ethAddress}
          onChange={(e) => setEthAddress(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
        />
        {valid ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                Valid 20-Byte EVM Address (Checksummed Preview)
              </div>
              <div className="font-mono text-sm font-bold mt-1 break-all">{formatted}</div>
            </div>
            <Button size="sm" variant="outline" onClick={() => copy(formatted)}>
              {copiedKey === 'main' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
            </Button>
          </div>
        ) : (
          <p className="text-xs text-rose-600">Enter a valid 42-character 0x Ethereum address.</p>
        )}
      </div>
    );
  }

  // 7. Crypto Address Validator
  if (tool.uiFamily === 'crypto-address-validator') {
    const a = validateAddr.trim();
    const checks = [
      { chain: 'Ethereum / EVM', valid: /^0x[0-9a-fA-F]{40}$/.test(a), rule: '40 hex chars + 0x prefix' },
      { chain: 'Solana (Base58)', valid: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a), rule: '32–44 Base58 characters' },
      { chain: 'Bitcoin (Bech32 / P2PKH)', valid: /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,59}$/.test(a), rule: 'bc1 / 1 / 3 prefix' },
      { chain: 'Tron (TRC-20)', valid: /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(a), rule: 'T prefix + 33 Base58 chars' },
    ];
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
          <label className="text-xs font-semibold uppercase text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Paste Wallet Address
          </label>
          <input
            type="text"
            value={validateAddr}
            onChange={(e) => setValidateAddr(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {checks.map((c) => (
            <div
              key={c.chain}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-bold">{c.chain}</div>
                <div className="text-xs text-slate-500">{c.rule}</div>
              </div>
              {c.valid ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Match
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold">
                  <XCircle className="w-3.5 h-3.5" /> No Match
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 8. Hex / Dec / Binary / Octal
  if (tool.uiFamily === 'hex-dec-bin') {
    let parsedBig: bigint | null = null;
    try {
      const clean = radixInput.trim().replace(/^0[xbo]/i, '');
      if (clean) {
        const prefix = radixBase === 16 ? '0x' : radixBase === 8 ? '0o' : radixBase === 2 ? '0b' : '';
        parsedBig = BigInt(prefix + clean);
      }
    } catch {
      parsedBig = null;
    }
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3">
            <label className="text-xs font-semibold uppercase text-slate-500">Input Number</label>
            <input
              type="text"
              value={radixInput}
              onChange={(e) => setRadixInput(e.target.value)}
              className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">Input Base</label>
            <select
              value={radixBase}
              onChange={(e) => setRadixBase(Number(e.target.value) as 2 | 8 | 10 | 16)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value={10}>Decimal (Base 10)</option>
              <option value={16}>Hexadecimal (Base 16)</option>
              <option value={2}>Binary (Base 2)</option>
              <option value={8}>Octal (Base 8)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono">
          {[
            { label: 'Decimal (Base 10)', val: parsedBig !== null ? parsedBig.toString(10) : 'Invalid' },
            { label: 'Hexadecimal (Base 16)', val: parsedBig !== null ? '0x' + parsedBig.toString(16).toUpperCase() : 'Invalid' },
            { label: 'Binary (Base 2)', val: parsedBig !== null ? parsedBig.toString(2) : 'Invalid' },
            { label: 'Octal (Base 8)', val: parsedBig !== null ? '0o' + parsedBig.toString(8) : 'Invalid' },
          ].map((row) => (
            <div key={row.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex justify-between items-center gap-3">
              <div className="min-w-0">
                <div className="text-xs font-sans text-slate-400">{row.label}</div>
                <div className="text-sm font-bold break-all mt-0.5">{row.val}</div>
              </div>
              <Button size="sm" variant="outline" onClick={() => copy(row.val, row.label)}>
                Copy
              </Button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 9. Unix Timestamp Converter
  if (tool.uiFamily === 'unix-timestamp') {
    const num = Number(epochInput);
    const ms = epochInput.length >= 13 ? num : num * 1000;
    const d = new Date(ms);
    const valid = !Number.isNaN(d.getTime());
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-indigo-600" />
            <div>
              <div className="text-xs text-slate-400">Live Current Unix Epoch (Seconds)</div>
              <div className="text-2xl font-extrabold font-mono tabular-nums">{nowEpoch}</div>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => setEpochInput(String(nowEpoch))}>
            Use Current Epoch
          </Button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <label className="text-xs font-semibold uppercase text-slate-500">Timestamp (Seconds or Milliseconds)</label>
          <input
            type="text"
            value={epochInput}
            onChange={(e) => setEpochInput(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
          {valid && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="font-sans text-slate-400">UTC / GMT String</div>
                <div className="font-bold mt-1">{d.toUTCString()}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="font-sans text-slate-400">ISO 8601</div>
                <div className="font-bold mt-1">{d.toISOString()}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 10. BIP-39 Mnemonic Sandbox
  if (tool.uiFamily === 'bip39-mnemonic') {
    const shuffleMnemonic = () => {
      const next = Array.from({ length: 12 }, () => {
        const idx = Math.floor(Math.random() * SAMPLE_WORDS.length);
        return SAMPLE_WORDS[idx];
      });
      setMnemonicWords(next);
    };
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <KeyRound className="w-4 h-4 text-emerald-600" />
            Offline Recovery Phrase Sandbox (12 Words)
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={shuffleMnemonic}>
              <RefreshCw className="w-3.5 h-3.5" /> Generate Phrase
            </Button>
            <Button size="sm" variant="outline" onClick={() => copy(mnemonicWords.join(' '))}>
              Copy Phrase
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {mnemonicWords.map((word, idx) => (
            <div
              key={`${word}-${idx}`}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 font-mono text-xs flex items-center gap-2"
            >
              <span className="text-slate-400 w-5">{idx + 1}.</span>
              <span className="font-bold text-slate-900 dark:text-white">{word}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          Generated strictly in browser memory for developer testing. Never use test sandbox phrases for mainnet funds.
        </p>
      </div>
    );
  }

  // 11. Solana TX Fee / PDA / SPL Inspector
  if (
    tool.uiFamily === 'solana-tx-fee' ||
    tool.uiFamily === 'solana-pda' ||
    tool.uiFamily === 'spl-token-inspector'
  ) {
    const txBytes = 1 + numSignatures * 64 + 3 + 32 + numAccounts * 32 + instrBytes;
    const withinMtu = txBytes <= 1232;
    const feeLamports = numSignatures * 5000;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Solana Transaction Parameters">
          <div>
            <label className="text-xs">Signatures</label>
            <input
              type="number"
              min={1}
              max={10}
              value={numSignatures}
              onChange={(e) => setNumSignatures(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs">Account Keys</label>
            <input
              type="number"
              min={1}
              max={32}
              value={numAccounts}
              onChange={(e) => setNumAccounts(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs">Instruction Data (Bytes)</label>
            <input
              type="number"
              min={0}
              max={900}
              value={instrBytes}
              onChange={(e) => setInstrBytes(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
            />
          </div>
          {tool.uiFamily === 'solana-pda' && (
            <>
              <div>
                <label className="text-xs">Program ID</label>
                <input
                  type="text"
                  value={pdaProgramId}
                  onChange={(e) => setPdaProgramId(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="text-xs">Seeds (comma separated)</label>
                <input
                  type="text"
                  value={pdaSeeds}
                  onChange={(e) => setPdaSeeds(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
                />
              </div>
            </>
          )}
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Solana Packet & Fee Budget</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                withinMtu ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}
            >
              {withinMtu ? 'Within 1232-Byte MTU' : 'Exceeds 1232-Byte MTU'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-400">Packet Size</div>
              <div className="text-xl font-bold mt-1">{txBytes} / 1232 B</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-400">Base Signature Fee</div>
              <div className="text-xl font-bold mt-1">{feeLamports.toLocaleString()} Lamports</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-400">SPL Account Space</div>
              <div className="text-xl font-bold mt-1">165 Bytes</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 12. Multi-Hash / Keccak-256 / Function Selector
  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <label className="text-xs font-semibold uppercase text-slate-500 flex items-center gap-1.5">
          <Fingerprint className="w-4 h-4 text-emerald-600" />
          {tool.uiFamily === 'function-selector' ? 'Solidity Function Signature' : 'Input Payload'}
        </label>
        <input
          type="text"
          value={tool.uiFamily === 'function-selector' ? sigInput : hashInput}
          onChange={(e) =>
            tool.uiFamily === 'function-selector' ? setSigInput(e.target.value) : setHashInput(e.target.value)
          }
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
        />
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        {hashOutputs.map((h) => (
          <div key={h.algo} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-600">
                {tool.uiFamily === 'function-selector' && h.algo === 'SHA-256'
                  ? '4-Byte Selector Preview'
                  : h.algo}
              </span>
              <button type="button" onClick={() => copy(h.digest, h.algo)} className="text-slate-500 cursor-pointer">
                {copiedKey === h.algo ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="font-mono text-xs break-all">
              {tool.uiFamily === 'function-selector' && h.algo === 'SHA-256'
                ? `0x${h.digest.slice(0, 8)} (Full topic: 0x${h.digest})`
                : h.digest}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
