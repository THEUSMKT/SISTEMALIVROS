// Dados do projeto no Supabase (a chave publishable pode ficar pública).
// Use somente a chave "publishable" (sb_publishable_...). NUNCA a "secret".
window.CONFIG = {
  supabaseUrl: "https://lylpwkqktylopgkocoqb.supabase.co",
  supabaseKey: "sb_publishable_S3Yr6Ah2zkrtS8AOG2tEJQ_xWMI-9UK"
};

// Conversa com o banco de dados
window.rpc = async function (funcao, dados) {
  const { supabaseUrl, supabaseKey } = window.CONFIG;
  const headers = { apikey: supabaseKey, "Content-Type": "application/json" };
  if (supabaseKey.startsWith("eyJ")) headers.Authorization = "Bearer " + supabaseKey;
  const limite = new AbortController();
  const timer = setTimeout(() => limite.abort(), 10000);
  try {
    const r = await fetch(supabaseUrl.replace(/\/+$/, "") + "/rest/v1/rpc/" + funcao, {
      method: "POST", headers, body: JSON.stringify(dados || {}),
      signal: limite.signal, cache: "no-store"
    });
    if (!r.ok) throw new Error("erro " + r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
};
