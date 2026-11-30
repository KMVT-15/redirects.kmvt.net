"use client";

import { useEffect, useState } from "react";
import type { Redirect } from "@/lib/cloudflare";
import { normalizePath, normalizeUrl } from "@/lib/url";

type Data = { domain: string; redirects: Redirect[] };

const message = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong");

export default function Home() {
  const [data, setData] = useState<Data | null>(null);
  const [drafting, setDrafting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    send("/api/redirects", "GET").catch((problem) => setError(message(problem)));
  }, []);

  async function send(url: string, method: string, body?: object) {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error);
    setData(payload);
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-16 sm:py-24">
      <header className="mb-5">
        <h1 className="text-[clamp(2.25rem,3vw+1.25rem,3.5rem)] leading-[1.05]">Redirects</h1>
        <p className="mt-3 max-w-[68ch]">
          Choose where redirect URLs on {data ? data.domain : "your site"} send visitors.
        </p>
      </header>

      {!data && !error && <p className="text-muted">Loading…</p>}
      {error && (
        <p className="text-base text-accent-red" role="alert">
          {error}
        </p>
      )}

      {data?.redirects.map((redirect) => (
        <Card
          key={redirect.id}
          domain={data.domain}
          redirect={redirect}
          onSave={(body) => send(`/api/redirects/${redirect.id}`, "PUT", body)}
          onDelete={() => send(`/api/redirects/${redirect.id}`, "DELETE")}
        />
      ))}

      {drafting && data && (
        <Card
          domain={data.domain}
          onSave={async (body) => {
            await send("/api/redirects", "POST", body);
            setDrafting(false);
          }}
          onCancel={() => setDrafting(false)}
        />
      )}

      {data && !drafting && (
        <button onClick={() => setDrafting(true)} className="btn mt-2 self-start">
          New redirect
        </button>
      )}
    </main>
  );
}

type CardProps = {
  domain: string;
  redirect?: Redirect;
  onSave: (body: { paths: string[]; targetUrl: string }) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel?: () => void;
};

function Card({ domain, redirect, onSave, onDelete, onCancel }: CardProps) {
  const [paths, setPaths] = useState(redirect?.paths ?? [""]);
  const [targetUrl, setTargetUrl] = useState(redirect?.targetUrl ?? "");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState("");

  const isNew = !redirect;
  const changed = isNew || paths.join() !== redirect.paths.join() || targetUrl !== redirect.targetUrl;
  const setPathAt = (index: number, value: string) => setPaths((all) => all.map((p, i) => (i === index ? value : p)));

  function tidy(value: string, clean: (input: string) => string, apply: (result: string) => void) {
    if (!value.trim()) return;
    try {
      apply(clean(value));
      setProblem("");
    } catch (error) {
      setProblem(message(error));
    }
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try {
      await action();
    } catch (error) {
      setProblem(message(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        run(() => onSave({ paths, targetUrl }));
      }}
      className="flex flex-col gap-4 rounded-lg bg-card p-4 sm:p-5"
    >
      <div className="flex flex-col gap-1.5">
        <span className="flex justify-between">
          <span className="label">{paths.length > 1 ? "Redirect URLs" : "Redirect URL"}</span>
          <span className="text-sm text-muted tabular-nums">{redirect?.statusCode ?? 302}</span>
        </span>
        {paths.map((path, index) => (
          <span key={index} className="flex items-center gap-3">
            <span className="flex min-w-0 flex-1">
              <span className="inline-flex shrink-0 items-center rounded-l-md border border-r-0 border-card-border px-3 text-base text-muted">
                {domain}
              </span>
              <input
                value={path}
                onChange={(event) => setPathAt(index, event.target.value)}
                onBlur={() => tidy(path, normalizePath, (clean) => setPathAt(index, clean))}
                placeholder="/live"
                aria-label={`Redirect URL ${index + 1}`}
                autoFocus={isNew ? index === 0 : index > 0 && !path}
                spellCheck={false}
                className="input rounded-l-none"
              />
            </span>
            {paths.length > 1 && (
              <button
                type="button"
                onClick={() => setPaths((all) => all.filter((_, i) => i !== index))}
                aria-label={`Remove ${path || "this redirect URL"}`}
                className="text-base text-muted transition-colors duration-150 ease-out hover:text-ink"
              >
                Remove
              </button>
            )}
          </span>
        ))}
        <button
          type="button"
          onClick={() => setPaths((all) => [...all, ""])}
          className="self-start text-base text-muted transition-colors duration-150 ease-out hover:text-ink"
        >
          + Add another redirect URL
        </button>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="label">Sends visitors to</span>
        <input
          value={targetUrl}
          onChange={(event) => setTargetUrl(event.target.value)}
          onBlur={() => tidy(targetUrl, normalizeUrl, setTargetUrl)}
          placeholder="youtube.com/@KMVT15/streams"
          spellCheck={false}
          className="input"
        />
      </label>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={busy || !changed} className="btn btn-primary btn-sm">
          {busy ? "Saving…" : isNew ? "Create" : "Save"}
        </button>

        {isNew ? (
          <button
            type="button"
            onClick={onCancel}
            className="text-base text-muted transition-colors duration-150 ease-out hover:text-ink"
          >
            Cancel
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => (confirming ? run(onDelete!) : setConfirming(true))}
            onBlur={() => setConfirming(false)}
            className="ml-auto text-base text-accent-red hover:underline disabled:opacity-50"
          >
            {confirming ? "Really delete?" : "Delete"}
          </button>
        )}
      </div>

      {problem && (
        <p className="text-base text-accent-red" role="alert">
          {problem}
        </p>
      )}
    </form>
  );
}
