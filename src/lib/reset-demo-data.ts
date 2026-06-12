export function resetLaundryFlowDemoData() {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem("laundryflow-demo-db-v1");
  window.location.reload();
}
