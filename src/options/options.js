const api = typeof browser !== "undefined" ? browser : chrome;

async function load() {
  const { notion_token, notion_parent } = await api.storage.local.get(["notion_token", "notion_parent"]);
  if (notion_token) document.getElementById("token").value = notion_token;
  if (notion_parent) document.getElementById("parent").value = notion_parent;
}

document.getElementById("save").addEventListener("click", async () => {
  await api.storage.local.set({
    notion_token: document.getElementById("token").value.trim(),
    notion_parent: document.getElementById("parent").value.trim()
  });
  document.getElementById("status").textContent = "Saved.";
  setTimeout(() => (document.getElementById("status").textContent = ""), 2000);
});

load();

// --- License ---
async function licRefresh() {
  const st = await api.runtime.sendMessage({ type: "license-status" });
  document.getElementById("lic-status").textContent = st && st.pro ? " ✓ Pro active" : "";
  if (st && st.purchaseUrl) document.getElementById("buy").href = st.purchaseUrl;
}
document.getElementById("activate").addEventListener("click", async () => {
  const key = document.getElementById("license").value.trim();
  if (!key) return;
  const res = await api.runtime.sendMessage({ type: "license-activate", key });
  document.getElementById("lic-status").textContent = res && res.ok ? " ✓ Pro active" : " ✗ " + ((res && res.error) || "Activation failed");
  licRefresh();
});
licRefresh();
