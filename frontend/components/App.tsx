"use client";
import { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, formatEther, isAddress } from "viem";
import { Shell10, Brand } from "./shells";
import { DefiPanel } from "./DefiPanel";
const CONTRACT = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x0") as `0x${string}`;
const abi = [
  { name: "post", type: "function", stateMutability: "payable", inputs: [{ name: "desc", type: "string" }], outputs: [{ type: "uint256" }] },,  { name: "submit", type: "function", stateMutability: "nonpayable", inputs: [{ name: "bountyId", type: "uint256" }, { name: "proof", type: "string" }], outputs: [{ type: "uint256" }] },,  { name: "approve", type: "function", stateMutability: "nonpayable", inputs: [{ name: "subId", type: "uint256" }], outputs: [] },,  { name: "get", type: "function", stateMutability: "view", inputs: [{ name: "id", type: "uint256" }], outputs: [{ type: "tuple", components: [{ name: "poster", type: "address" }, { name: "desc", type: "string" }, { name: "reward", type: "uint256" }, { name: "open", type: "bool" }, { name: "winner", type: "address" }] }] },,  { name: "total", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;
const cut = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
const fmtUsd = (w?: bigint) => w === undefined ? "0.00" : Number(formatEther(w)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brand: Brand = { name: "Arc Finderfee", sub: "Open challenges", emoji: "🔎", color: "sky", font: '"Trebuchet MS","Segoe UI",sans-serif', shape: "rounded-full", hero: "Get it done", herosub: "Native USDC/EURC pool built in." };
function Tile({ id, me, pending, send }: { id: bigint; me?: string; pending: boolean; send: (fn: string, args: any[], v?: bigint) => void }) {
  const { data: it } = useReadContract({ address: CONTRACT, abi, functionName: "get", args: [id] });
  const [amt, setAmt] = useState("");
  if (!it) return null;
  const done = false;
  return (
    <div className="bg-[var(--card)] border border-[color:var(--cardb)] rounded-[var(--rad)] p-4 space-y-2 hover:border-sky-500/40 transition-colors">
      <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-sky-500/15 grid place-items-center text-lg shrink-0">🔎</div>
        <div className="flex-1 min-w-0"><div className="font-bold text-[color:var(--txt)]">${fmtUsd(it.reward)}</div><div className="text-[11px] text-[color:var(--mut)] truncate">{it.desc || `#${id}`}</div></div>
        <span className="text-[11px] bg-[var(--ipt)] px-2 py-1 rounded-full shrink-0">{done ? "Done ✓" : "Open"}</span></div>
      {!done && <div className="flex flex-wrap items-center gap-2"></div>}
    </div>
  );
}
export default function App() {
  const { address, isConnected } = useAccount();
  const [tab, setTab] = useState("home");
  const [f, setF] = useState<any>({desc:"",amt:""});
  const { data: count } = useReadContract({ address: CONTRACT, abi, functionName: "total" });
  const { writeContract, data: tx, isPending, reset } = useWriteContract();
  const { isSuccess, isLoading: cfm } = useWaitForTransactionReceipt({ hash: tx, query: { enabled: !!tx } });
  useEffect(() => { if (isSuccess) { reset(); setF({desc:"",amt:""}); } }, [isSuccess]); // eslint-disable-line
  const pending = isPending || cfm;
  const n = count !== undefined ? Number(count) : 0;
  const send = (fn: string, args: any[], v?: bigint) => writeContract({ address: CONTRACT, abi, functionName: fn as any, args, value: v });
  return (<Shell10 brand={brand} tabs={[["home", "Gigs"], ["pool", "Depth"], ["swap", "Switch"]]} tab={tab} setTab={setTab}>
    {tab === "home" && <div className="space-y-4">
      <div className="bg-[var(--card)] border border-[color:var(--cardb)] rounded-[var(--rad)] p-6 space-y-3">
        <input value={f.desc} onChange={e=>setF(v=>({...v,desc:e.target.value}))} placeholder="Bounty description" type="text" className="w-full bg-[var(--ipt)] border border-[color:var(--iptb)] rounded-[var(--rad)] px-4 py-2.5 text-sm focus:outline-none focus:border-sky-500" />
        <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--mut)]">$</span><input value={f.amt} onChange={e=>setF(v=>({...v,amt:e.target.value}))} type="number" placeholder="USDC amount" className="w-full bg-[var(--ipt)] border border-[color:var(--iptb)] rounded-[var(--rad)] pl-7 pr-3 py-2.5 text-sm focus:outline-none" /></div>
        <button onClick={() => send("post", [f.desc], parseEther(f.amt||"0"))} disabled={!isConnected || pending || (!(Number(f.amt)>0))} className="w-full py-3 font-bold rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 text-white hover:opacity-90 disabled:opacity-40">{pending ? "…" : "Open gig 🔎"}</button>
      </div>
      {n > 0 ? <div className="space-y-3">{Array.from({ length: n }, (_, i) => BigInt(n - 1 - i)).map(id => <Tile key={id.toString()} id={id} me={address} pending={pending} send={send} />)}</div> : <div className="text-center text-sm text-[color:var(--mut)] py-8">Nothing yet 🔎</div>}
    </div>}
    {tab === "pool" && <DefiPanel color="sky" show={["pool"]} note="Constant-product pool · 0.3% fee · native USDC↔EURC on Arc." />}
    {tab === "swap" && <DefiPanel color="sky" show={["swap"]} note="Constant-product pool · 0.3% fee · native USDC↔EURC on Arc." />}
  </Shell10>);
}