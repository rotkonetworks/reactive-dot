import { createSignal, For } from "solid-js";

type ToastType = "info" | "success" | "error";

type Toast = {
 id: string;
 message: string;
 type: ToastType;
};

const [toasts, setToasts] = createSignal<Toast[]>([]);

export function showToast(message: string, type: ToastType = "info", id?: string) {
 const toastId = id || crypto.randomUUID();
 
 setToasts((prev) => {
   const existing = prev.findIndex((t) => t.id === toastId);
   if (existing >= 0) {
     const updated = [...prev];
     updated[existing] = { id: toastId, message, type };
     return updated;
   }
   return [...prev, { id: toastId, message, type }];
 });

 if (type !== "info") {
   setTimeout(() => {
     setToasts((prev) => prev.filter((t) => t.id !== toastId));
   }, 5000);
 }
}

export function ToastContainer() {
 return (
   <div style={{ position: "fixed", bottom: "20px", right: "20px", "z-index": 1000 }}>
     <For each={toasts()}>
       {(toast) => (
         <div class={`toast ${toast.type}`}>
           {toast.message}
         </div>
       )}
     </For>
   </div>
 );
}
