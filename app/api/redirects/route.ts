import { NextResponse } from "next/server";
import { createRedirect, listRedirects } from "@/lib/cloudflare";
import { normalizePaths, normalizeUrl } from "@/lib/url";

export function failure(error: unknown, status: number) {
  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Something went wrong" },
    { status },
  );
}

export async function GET() {
  try {
    return NextResponse.json(await listRedirects());
  } catch (error) {
    return failure(error, 500);
  }
}

export async function POST(request: Request) {
  const { paths, targetUrl } = await request.json();

  let clean;
  try {
    clean = { paths: normalizePaths(paths), targetUrl: normalizeUrl(String(targetUrl ?? "")) };
  } catch (error) {
    return failure(error, 400);
  }

  try {
    return NextResponse.json(await createRedirect(clean.paths, clean.targetUrl));
  } catch (error) {
    return failure(error, 500);
  }
}
