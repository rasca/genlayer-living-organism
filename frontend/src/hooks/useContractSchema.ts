"use client";

import { useState, useEffect } from "react";

export interface MethodParam {
  name: string;
  type: string;
}

export interface MethodInfo {
  name: string;
  params: MethodParam[];
  ret: string;
  readonly: boolean;
  payable?: boolean;
}

export interface SchemaInfo {
  ctor: { params: MethodParam[] };
  methods: MethodInfo[];
}

function parseParamType(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "any";
  return trimmed;
}

function parseMethodsFromCode(code: string): SchemaInfo {
  const lines = code.split("\n");

  const ctor: SchemaInfo["ctor"] = { params: [] };
  const methods: MethodInfo[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Detect constructor
    const ctorMatch = line.match(/^\s*def __init__\(self,?\s*(.*)/);
    if (ctorMatch) {
      const fullSig = collectSignature(lines, i);
      const params = parseParams(fullSig);
      ctor.params = params;
      i++;
      continue;
    }

    // Detect decorated methods
    const decoratorMatch = line.match(/^\s*@gl\.public\.(view|write)/);
    if (decoratorMatch) {
      const kind = decoratorMatch[1]; // "view" or "write"
      // Next non-empty, non-decorator line should be the def
      let j = i + 1;
      while (j < lines.length && (lines[j].trim() === "" || lines[j].trim().startsWith("@"))) {
        j++;
      }
      const defLine = lines[j];
      const defMatch = defLine?.match(/^\s*def (\w+)\(self,?\s*(.*)/);
      if (defMatch) {
        const name = defMatch[1];
        const fullSig = collectSignature(lines, j);

        // Extract return type
        const retMatch = fullSig.match(/->\s*([^:]+):/);
        const ret = retMatch ? retMatch[1].trim() : "None";

        const params = parseParams(fullSig);

        methods.push({
          name,
          params,
          ret,
          readonly: kind === "view",
        });
      }
      i = j + 1;
      continue;
    }

    i++;
  }

  console.log("[useContractSchema] Parsed from code — ctor:", ctor, "methods:", methods);
  return { ctor, methods };
}

/** Collect full method signature across multiple lines until we hit the closing `)` */
function collectSignature(lines: string[], startIdx: number): string {
  let sig = "";
  let depth = 0;
  for (let i = startIdx; i < lines.length; i++) {
    sig += lines[i];
    for (const ch of lines[i]) {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
    }
    if (depth <= 0) break;
  }
  return sig;
}

/** Parse parameter list from a full def signature string */
function parseParams(sig: string): MethodParam[] {
  // Extract content between first ( and last )
  const start = sig.indexOf("(");
  const end = sig.lastIndexOf(")");
  if (start === -1 || end === -1) return [];

  const inner = sig.slice(start + 1, end);

  // Split by commas, respecting brackets
  const parts = splitParams(inner);
  const params: MethodParam[] = [];

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed || trimmed === "self") continue;

    // Parse "name: type = default" or "name = default" or "name: type" or "name"
    const colonIdx = trimmed.indexOf(":");
    const eqIdx = trimmed.indexOf("=");

    let name: string;
    let type: string;
    let defaultVal: string | undefined;

    if (colonIdx !== -1) {
      name = trimmed.slice(0, colonIdx).trim();
      const afterColon = trimmed.slice(colonIdx + 1);
      if (eqIdx !== -1 && eqIdx > colonIdx) {
        const eqInAfter = afterColon.indexOf("=");
        type = parseParamType(afterColon.slice(0, eqInAfter));
        defaultVal = afterColon.slice(eqInAfter + 1).trim();
      } else {
        type = parseParamType(afterColon);
      }
    } else if (eqIdx !== -1) {
      name = trimmed.slice(0, eqIdx).trim();
      defaultVal = trimmed.slice(eqIdx + 1).trim();
      type = "any";
    } else {
      name = trimmed;
      type = "any";
    }

    params.push({
      name,
      type: defaultVal !== undefined ? `${type} = ${defaultVal}` : type,
    });
  }

  return params;
}

/** Split comma-separated params respecting bracket depth */
function splitParams(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    if (ch === ")" || ch === "]" || ch === "}") depth--;
    if (ch === "," && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current);
  return parts;
}

export function useContractSchema(code: string) {
  const [schema, setSchema] = useState<SchemaInfo | null>(null);

  useEffect(() => {
    if (!code) return;
    console.log("[useContractSchema] Parsing schema from source code...");
    const parsed = parseMethodsFromCode(code);
    setSchema(parsed);
  }, [code]);

  return { schema };
}
