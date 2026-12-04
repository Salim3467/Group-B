const KEY = "kri:central-submissions:v1";

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Central submission storage is not configured. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel.");
  return { url: url.replace(/\/$/, ""), token };
}

async function command<T>(parts: (string | number)[][]): Promise<T[]> {
  const { url, token } = redisConfig();
  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(parts),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Central storage request failed.");
  const results = await response.json() as { result: T; error?: string }[];
  const failure = results.find(item => item.error);
  if (failure?.error) throw new Error("Central storage rejected the request.");
  return results.map(item => item.result);
}

export async function listCentralSubmissions() {
  const [items] = await command<string[]>([["LRANGE", KEY, "0", "-1"]]);
  return (items ?? []).map(item => JSON.parse(item) as Record<string, unknown>).reverse();
}

export async function saveCentralSubmission(value: Record<string, unknown>) {
  await command<number>([["RPUSH", KEY, JSON.stringify(value)]]);
}


export async function deleteCentralSubmissionsByDepartment(department: string) {
  // Keep the filter and rewrite atomic so submissions from other departments survive.
  const script = `
    local items = redis.call("LRANGE", KEYS[1], 0, -1)
    local kept = {}
    local removed = 0
    for _, raw in ipairs(items) do
      local ok, item = pcall(cjson.decode, raw)
      if ok and item.department == ARGV[1] then
        removed = removed + 1
      else
        table.insert(kept, raw)
      end
    end
    redis.call("DEL", KEYS[1])
    for _, raw in ipairs(kept) do
      redis.call("RPUSH", KEYS[1], raw)
    end
    return removed
  `;
  const [removed] = await command<number>([["EVAL", script, 1, KEY, department]]);
  return removed ?? 0;
}
