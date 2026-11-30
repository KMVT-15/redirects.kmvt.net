const PHASE = "http_request_dynamic_redirect";
const RAW_STRING = /r(#*)"(.*?)"\1/g;
const WILDCARD_RULE = "http.request.full_uri wildcard";

type TargetUrl = { value?: string; expression?: string };

type Rule = {
  id: string;
  action: string;
  expression: string;
  enabled: boolean;
  description?: string;
  action_parameters?: {
    from_value?: {
      status_code?: number;
      target_url?: TargetUrl;
      preserve_query_string?: boolean;
    };
  };
};

export type Redirect = {
  id: string;
  paths: string[];
  targetUrl: string;
  statusCode: number;
};

function config() {
  const { CLOUDFLARE_API_TOKEN, CLOUDFLARE_ZONE_ID } = process.env;
  if (!CLOUDFLARE_API_TOKEN || !CLOUDFLARE_ZONE_ID) {
    throw new Error("Set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ZONE_ID in .env.local (or .env)");
  }
  return { token: CLOUDFLARE_API_TOKEN, zone: CLOUDFLARE_ZONE_ID };
}

async function api(path: string, init?: RequestInit) {
  const { token } = config();
  const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const body = await response.json();
  if (!body.success) {
    throw new Error(body.errors?.map((e: { message: string }) => e.message).join(", ") || "Cloudflare request failed");
  }
  return body.result;
}

function literals(expression: string) {
  return [...expression.matchAll(RAW_STRING)].map((match) => match[2]);
}

function quote(text: string) {
  const hashes = /[#"]/.test(text) ? "##" : "";
  return `r${hashes}"${text}"${hashes}`;
}

// Each path is matched with and without a trailing slash; both collapse back to one path here.
export function pathsOf(rule: Pick<Rule, "expression">) {
  if (!rule.expression.includes(WILDCARD_RULE)) return [];
  const paths = literals(rule.expression).map((pattern) => pattern.match(/^https?\*?:\/\/[^/]+(\/.+?)\/?$/)?.[1]);
  return [...new Set(paths.filter((path) => path !== undefined))];
}

function targetOf(target?: TargetUrl) {
  if (target?.value) return target.value;
  return target?.expression ? literals(target.expression).at(-1) ?? "" : "";
}

export function ruleBody(domain: string, paths: string[], targetUrl: string, statusCode: number) {
  const patterns = paths.flatMap((path) => [`http*://${domain}${path}`, `http*://${domain}${path}/`]);
  return {
    action: "redirect",
    expression: `(${patterns.map((pattern) => `${WILDCARD_RULE} ${quote(pattern)}`).join(" or ")})`,
    description: paths.map((path) => path.slice(1)).join(", "),
    enabled: true,
    action_parameters: {
      from_value: {
        status_code: statusCode,
        preserve_query_string: false,
        // A static target: wildcard_replace() can only take one pattern, and a rule may have several.
        target_url: { value: targetUrl },
      },
    },
  };
}

async function load() {
  const { zone } = config();
  const [{ name: domain }, ruleset] = await Promise.all([
    api(`/zones/${zone}`),
    api(`/zones/${zone}/rulesets/phases/${PHASE}/entrypoint`),
  ]);

  const rules: Rule[] = ruleset.rules ?? [];
  return { zone, domain: domain as string, rulesetId: ruleset.id as string, rules };
}

function managed(rules: Rule[]): Redirect[] {
  return rules.flatMap((rule) => {
    const paths = pathsOf(rule);
    if (!paths.length) return [];
    return [
      {
        id: rule.id,
        paths,
        targetUrl: targetOf(rule.action_parameters?.from_value?.target_url),
        statusCode: rule.action_parameters?.from_value?.status_code ?? 302,
      },
    ];
  });
}

// Cloudflare's wildcard operator ignores case, so /Donate and /donate are the same link.
function assertPathsAreFree(redirects: Redirect[], paths: string[], exceptId?: string) {
  const taken = new Set(redirects.filter((r) => r.id !== exceptId).flatMap((r) => r.paths.map((p) => p.toLowerCase())));
  const clash = paths.find((path) => taken.has(path.toLowerCase()));
  if (clash) throw new Error(`${clash} already has its own redirect. Delete that one first.`);
}

export async function listRedirects() {
  const { domain, rules } = await load();
  return { domain, redirects: managed(rules) };
}

export async function createRedirect(paths: string[], targetUrl: string) {
  const { zone, domain, rulesetId, rules } = await load();
  assertPathsAreFree(managed(rules), paths);

  await api(`/zones/${zone}/rulesets/${rulesetId}/rules`, {
    method: "POST",
    body: JSON.stringify(ruleBody(domain, paths, targetUrl, 302)),
  });

  return listRedirects();
}

export async function updateRedirect(id: string, paths: string[], targetUrl: string) {
  const { zone, domain, rulesetId, rules } = await load();
  const existing = rules.find((rule) => rule.id === id);
  if (!existing || !pathsOf(existing).length) throw new Error("That redirect no longer exists");

  assertPathsAreFree(managed(rules), paths, id);
  const statusCode = existing.action_parameters?.from_value?.status_code ?? 302;

  await api(`/zones/${zone}/rulesets/${rulesetId}/rules/${id}`, {
    method: "PATCH",
    body: JSON.stringify(ruleBody(domain, paths, targetUrl, statusCode)),
  });

  return listRedirects();
}

export async function deleteRedirect(id: string) {
  const { zone, rulesetId, rules } = await load();
  const existing = rules.find((rule) => rule.id === id);
  if (!existing || !pathsOf(existing).length) throw new Error("That redirect no longer exists");

  await api(`/zones/${zone}/rulesets/${rulesetId}/rules/${id}`, { method: "DELETE" });
  return listRedirects();
}
