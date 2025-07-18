import { createBlock } from "@reactive-dot/solid";
import { createSignal, onCleanup } from "solid-js";

export function RealtimeStats() {
  const block = createBlock();
  const [blockTime, setBlockTime] = createSignal<number>(0);
  const [tps, setTps] = createSignal<number>(0);
  
  // Update block time every second - demonstrates fine-grained reactivity
  const timer = setInterval(() => {
    if (block()) {
      const now = Date.now();
      const blockTimestamp = Number(block()!.timestamp || 0);
      setBlockTime(Math.floor((now - blockTimestamp) / 1000));
    }
  }, 1000);
  
  onCleanup(() => clearInterval(timer));
  
  // Simulate TPS (in real app, would calculate from extrinsics)
  const tpsTimer = setInterval(() => {
    setTps(Math.floor(Math.random() * 50) + 150);
  }, 3000);
  
  onCleanup(() => clearInterval(tpsTimer));

  return (
    <div style={{
      display: "grid",
      "grid-template-columns": "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "15px",
      "margin-bottom": "30px"
    }}>
      <StatCard
        title="Current Block"
        value={block()?.number.toString() || "..."}
        subtitle={`${blockTime()}s ago`}
        color="#3182ce"
      />
      <StatCard
        title="Block Hash"
        value={block()?.hash.slice(0, 8) + "..." || "..."}
        subtitle="Latest finalized"
        color="#10b981"
      />
      <StatCard
        title="Transactions/sec"
        value={tps().toString()}
        subtitle="Network TPS"
        color="#8b5cf6"
      />
      <StatCard
        title="Finality"
        value="~6s"
        subtitle="Time to finality"
        color="#f59e0b"
      />
    </div>
  );
}

type StatCardProps = {
  title: string;
  value: string;
  subtitle: string;
  color: string;
};

function StatCard(props: StatCardProps) {
  return (
    <div style={{
      padding: "20px",
      background: "white",
      "border-radius": "12px",
      "box-shadow": "0 1px 3px rgba(0,0,0,0.1)",
      "border-left": `4px solid ${props.color}`
    }}>
      <h3 style={{ margin: "0 0 10px 0", "font-size": "14px", color: "#666" }}>
        {props.title}
      </h3>
      <div style={{ "font-size": "24px", "font-weight": "bold", color: props.color }}>
        {props.value}
      </div>
      <div style={{ "font-size": "12px", color: "#999", "margin-top": "5px" }}>
        {props.subtitle}
      </div>
    </div>
  );
}
