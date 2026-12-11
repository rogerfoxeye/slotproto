#!/usr/bin/env node
// 解析 proto 仓库下的全部 .proto 文件，自动生成分层协议地图 docs/repo-map.md。
// 用法：
//   node generate-repo-map.mjs                 # 写入 docs/repo-map.md
//   node generate-repo-map.mjs --filter pinata # 按关键字过滤并输出到 stdout（不写盘）

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.join(SCRIPT_DIR, 'docs', 'repo-map.md');

function parseArgs(argv) {
  const opts = { filter: '', out: OUTPUT_PATH, stdoutOnly: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--filter') {
      if (i + 1 >= argv.length || !argv[i + 1].trim() || argv[i + 1].startsWith('--')) {
        throw new Error('参数 --filter 缺少非空关键字');
      }
      opts.filter = argv[++i].trim().toLowerCase();
      opts.stdoutOnly = true;
    } else if (arg === '--out') {
      if (i + 1 >= argv.length || !argv[i + 1].trim() || argv[i + 1].startsWith('--')) {
        throw new Error('参数 --out 缺少目标路径');
      }
      opts.out = path.resolve(argv[++i]);
    } else if (arg === '--stdout') {
      opts.stdoutOnly = true;
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }
  return opts;
}

function cleanComment(raw) {
  return raw
    .replace(/^\/\/\s?/, '')
    .replace(/^\/\*\s?/, '')
    .replace(/\*\/$/, '')
    .trim();
}

function parseInlineEnumValues(body, lineNum) {
  const values = [];
  for (const part of body.split(';')) {
    const stmt = part.trim();
    if (!stmt) continue;
    const m = stmt.match(/^(\w+)\s*=\s*(-?\d+)\s*(?:\[[^\]]*\])?$/);
    if (m) {
      values.push({
        name: m[1],
        value: Number(m[2]),
        line: lineNum,
        comment: '',
      });
    }
  }
  return values;
}

function parseProtoFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  const name = path.basename(filePath);

  const info = {
    file: name,
    pkg: '',
    goPackage: '',
    imports: [],
    enums: [],
    messages: [],
  };

  let depth = 0;
  let currentEnum = null;
  let pendingTopComment = '';
  let pendingEnumComment = '';

  for (let idx = 0; idx < lines.length; idx++) {
    const trimmed = lines[idx].trim();

    if (trimmed === '') {
      if (depth === 0) pendingTopComment = '';
      if (depth === 1) pendingEnumComment = '';
      continue;
    }

    if (trimmed.startsWith('//')) {
      const text = cleanComment(trimmed);
      if (depth === 0) {
        pendingTopComment = pendingTopComment ? `${pendingTopComment} ${text}` : text;
      } else if (depth === 1 && currentEnum) {
        pendingEnumComment = pendingEnumComment ? `${pendingEnumComment} ${text}` : text;
      }
      continue;
    }

    let codePart = trimmed;
    let inlineComment = '';
    const slashIdx = trimmed.indexOf('//');
    if (slashIdx >= 0) {
      codePart = trimmed.slice(0, slashIdx).trim();
      inlineComment = cleanComment(trimmed.slice(slashIdx));
    }

    if (depth === 0) {
      let m;
      if ((m = codePart.match(/^package\s+([^;]+);/))) {
        info.pkg = m[1].trim();
      } else if ((m = codePart.match(/^option\s+go_package\s*=\s*"([^"]+)";/))) {
        info.goPackage = m[1].trim();
      } else if ((m = codePart.match(/^import\s+(?:public\s+)?"([^"]+)";/))) {
        info.imports.push(m[1].trim());
      } else if ((m = codePart.match(/^enum\s+(\w+)\s*\{?/))) {
        currentEnum = {
          name: m[1],
          line: idx + 1,
          comment: inlineComment || pendingTopComment,
          values: [],
        };
        // 兼容单行 enum 定义，例如 enum BoardAction { A = 0; B = 1; }
        const openBrace = codePart.indexOf('{');
        const closeBrace = codePart.lastIndexOf('}');
        if (openBrace >= 0 && closeBrace > openBrace) {
          const inner = codePart.slice(openBrace + 1, closeBrace);
          currentEnum.values.push(...parseInlineEnumValues(inner, idx + 1));
        }
        info.enums.push(currentEnum);
      } else if ((m = codePart.match(/^message\s+(\w+)\s*\{?/))) {
        info.messages.push({
          name: m[1],
          line: idx + 1,
          comment: inlineComment || pendingTopComment,
        });
      }
      pendingTopComment = '';
    } else if (depth === 1 && currentEnum) {
      const m = codePart.match(/^(\w+)\s*=\s*(-?\d+)\s*(?:\[[^\]]*\])?\s*;/);
      if (m) {
        currentEnum.values.push({
          name: m[1],
          value: Number(m[2]),
          line: idx + 1,
          comment: inlineComment || pendingEnumComment,
        });
      }
      pendingEnumComment = '';
    }

    const opens = (codePart.match(/\{/g) || []).length;
    const closes = (codePart.match(/\}/g) || []).length;
    depth += opens - closes;
    if (depth <= 0) {
      depth = 0;
      currentEnum = null;
      pendingEnumComment = '';
    }
  }

  return info;
}

function escapeCell(text) {
  return (text || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function inferGoOutDir(goPackage) {
  if (!goPackage) return '-';
  const importPath = goPackage.split(';')[0];
  if (importPath === 'server/pb') return 'game/pb/';
  if (importPath.startsWith('server/pb/')) {
    return `game/pb/${importPath.slice('server/pb/'.length)}/`;
  }
  return importPath;
}

function matchesFilter(proto, filter) {
  if (!filter) return true;
  if (proto.file.toLowerCase().includes(filter)) return true;
  if (proto.pkg.toLowerCase().includes(filter)) return true;
  if (proto.goPackage.toLowerCase().includes(filter)) return true;
  if (
    proto.enums.some(
      (e) =>
        e.name.toLowerCase().includes(filter) ||
        e.values.some((v) => v.name.toLowerCase().includes(filter))
    )
  ) {
    return true;
  }
  if (proto.messages.some((m) => m.name.toLowerCase().includes(filter))) return true;
  return false;
}

function renderMarkdown(protos, filter) {
  const lines = [];
  lines.push('# proto 协议 Repo Map');
  lines.push('');
  lines.push('> 本文档由 `node generate-repo-map.mjs` 自动生成，请勿手工修改。协议规范见 [AGENTS.md](../AGENTS.md)。');
  lines.push('> Go 生成入口：`sh gen.sh`（输出至 `game/pb/`）；后台协议生成入口：`slotadmin/tools/protocol/generate-slotproto.ps1`；前端部署枚举生成：`node generate-deployment-web.mjs`。');
  if (filter) {
    lines.push(`> 过滤条件：\`${filter}\``);
  }
  lines.push('');

  const internalProto = protos.find((p) => p.file === 'internal.proto');
  const serverTypeEnum = internalProto?.enums.find((e) => e.name === 'ServerType');
  if (
    serverTypeEnum &&
    (!filter ||
      'servertype'.includes(filter) ||
      serverTypeEnum.values.some(
        (v) => v.name.toLowerCase().includes(filter) || String(v.value).includes(filter)
      ))
  ) {
    lines.push('## 1. 服务类型与游戏 ID 登记表（`pb.ServerType`）');
    lines.push('');
    lines.push('| 枚举名 | 编号 | 说明 | 位置 |');
    lines.push('| --- | ---: | --- | --- |');
    for (const v of serverTypeEnum.values) {
      lines.push(`| \`${v.name}\` | \`${v.value}\` | ${escapeCell(v.comment) || '-'} | \`internal.proto:${v.line}\` |`);
    }
    lines.push('');
  }

  const matched = protos.filter((p) => matchesFilter(p, filter));
  lines.push('## 2. 协议文件总览');
  lines.push('');
  lines.push('| 文件 | Package | Go 输出路径 | Enum 数 | Message 数 | 关键 MsgId / 说明 |');
  lines.push('| --- | --- | --- | ---: | ---: | --- |');
  for (const p of matched) {
    const msgIdEnums = p.enums.filter((e) => e.name.toLowerCase().includes('msgid'));
    const msgIdSummary =
      msgIdEnums.length > 0
        ? msgIdEnums.map((e) => `${e.name}(${e.values.length})`).join(', ')
        : p.enums.length > 0
          ? p.enums.map((e) => e.name).slice(0, 3).join(', ')
          : '-';
    lines.push(
      `| \`${p.file}\` | \`${p.pkg || '-'}\` | \`${inferGoOutDir(p.goPackage)}\` | ${p.enums.length} | ${p.messages.length} | ${escapeCell(msgIdSummary)} |`
    );
  }
  lines.push('');

  lines.push('## 3. 各协议文件符号索引');
  lines.push('');
  for (const p of matched) {
    lines.push(`### \`${p.file}\``);
    lines.push('');
    const meta = [];
    meta.push(`package: \`${p.pkg || '-'}\``);
    meta.push(`go_package: \`${p.goPackage || '-'}\``);
    if (p.imports.length > 0) {
      meta.push(`imports: ${p.imports.map((i) => `\`${i}\``).join(', ')}`);
    }
    lines.push(`- ${meta.join(' | ')}`);
    lines.push('');

    if (p.enums.length > 0) {
      let hasCompactEnum = false;
      for (const e of p.enums) {
        const isKeyEnum = e.name === 'ServerType' || e.name.toLowerCase().includes('msgid') || e.name === 'Code';
        if (isKeyEnum) {
          lines.push(`**Enum \`${e.name}\`** (\`${p.file}:${e.line}\`)${e.comment ? ` — ${escapeCell(e.comment)}` : ''}`);
          lines.push('');
          lines.push('| 项 | 值 | 说明 |');
          lines.push('| --- | ---: | --- |');
          for (const v of e.values) {
            lines.push(`| \`${v.name}\` | \`${v.value}\` | ${escapeCell(v.comment) || '-'} |`);
          }
          lines.push('');
        } else {
          hasCompactEnum = true;
          const sample = e.values.slice(0, 8).map((v) => `${v.name}=${v.value}`).join(', ');
          const more = e.values.length > 8 ? ` ... (共 ${e.values.length} 项)` : '';
          lines.push(`- Enum \`${e.name}\` (\`${p.file}:${e.line}\`): ${sample || '-'}${more}`);
        }
      }
      if (hasCompactEnum) {
        lines.push('');
      }
    }

    if (p.messages.length > 0) {
      lines.push('**Messages**:');
      lines.push('');
      for (const m of p.messages) {
        const desc = m.comment ? ` — ${escapeCell(m.comment)}` : '';
        lines.push(`- \`${m.name}\` (\`${p.file}:${m.line}\`)${desc}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').replace(/\n+$/, '\n');
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`参数错误：${err.message}`);
    process.exit(1);
  }

  const protoFiles = fs
    .readdirSync(SCRIPT_DIR)
    .filter((f) => f.endsWith('.proto'))
    .sort((a, b) => a.localeCompare(b));

  const parsed = protoFiles.map((f) => parseProtoFile(path.join(SCRIPT_DIR, f)));
  const markdown = renderMarkdown(parsed, opts.filter);

  if (opts.stdoutOnly) {
    process.stdout.write(markdown);
    return;
  }

  fs.mkdirSync(path.dirname(opts.out), { recursive: true });
  fs.writeFileSync(opts.out, markdown, { encoding: 'utf8' });
  console.log(`已生成 proto Repo Map：${opts.out}（共 ${parsed.length} 个 .proto 文件）`);
}

main();
