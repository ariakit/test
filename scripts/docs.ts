import { readFileSync, writeFileSync } from "node:fs";
import { format } from "oxfmt";
import { Node, Project } from "ts-morph";
import config from "../oxfmt.config.ts";

const project = new Project({ tsConfigFilePath: "tsconfig.json" });
const sections = [
  { entry: "src/index.ts", marker: "", heading: "API reference" },
  { entry: "src/react.tsx", marker: " react", heading: "React API reference" },
  {
    entry: "src/playwright.ts",
    marker: " playwright",
    heading: "Playwright API reference",
  },
];

function codeBlock(text: string) {
  return ["```ts", text, "```"].join("\n");
}

function getSignature(node: Node) {
  if (Node.isVariableDeclaration(node)) {
    return `const ${node.getName()}: ${node.getType().getText(node)};`;
  }
  if (Node.isFunctionDeclaration(node)) {
    const types = node.getTypeParameters().map((type) => type.getText());
    const generics = types.length ? `<${types.join(", ")}>` : "";
    const parameters = node.getParameters().map((param) => param.getText());
    const result =
      node.getReturnTypeNode()?.getText() ?? node.getReturnType().getText(node);
    return `function ${node.getName()}${generics}(${parameters.join(", ")}): ${result};`;
  }
  return node.getText().replace(/^export\s+/, "");
}

function renderSignature(node: Node) {
  const signature = getSignature(node);
  const source = node.getSourceFile();
  const localTypes = [...source.getInterfaces(), ...source.getTypeAliases()]
    .filter((type) => !type.isExported())
    .sort((a, b) => a.getStart() - b.getStart());

  // A signature can name a private type that itself refers to other private
  // types. Include these definitions in their original declaration order.
  const referenced = new Set<string>();
  const collect = (text: string) => {
    for (const name of text.match(/[\w$]+/g) ?? []) {
      if (referenced.has(name)) continue;
      const type = localTypes.find((type) => type.getName() === name);
      if (!type) continue;
      referenced.add(name);
      collect(type.getText());
    }
  };
  collect(signature);
  const definitions = localTypes
    .filter((type) => referenced.has(type.getName()))
    .map((type) => type.getText());
  return codeBlock([...definitions, signature].join("\n\n"));
}

function paragraph(text: string) {
  return text
    .trim()
    .split(/\n\s*\n/g)
    .map((part) => part.replace(/\s*\n\s*/g, " "))
    .join("\n\n");
}

function renderDocs(node: Node) {
  const declaration = Node.isVariableDeclaration(node)
    ? node.getVariableStatementOrThrow()
    : node;
  const lines: string[] = [];
  if (!Node.isJSDocable(declaration)) return lines;
  for (const doc of declaration.getJsDocs()) {
    const description = paragraph(doc.getDescription());
    if (description) {
      lines.push(description);
    }
    for (const tag of doc.getTags()) {
      const comment = tag.getCommentText()?.trim();
      if (!comment) continue;
      switch (tag.getTagName()) {
        case "example":
          lines.push(
            "Example:",
            comment.includes("```") ? comment : codeBlock(comment),
          );
          break;
        case "returns":
          lines.push(`Returns: ${paragraph(comment)}`);
          break;
      }
    }
  }
  return lines;
}

let readme = readFileSync("readme.md", "utf8");
const headings = new Map<string, number>();
for (const { entry, marker, heading } of sections) {
  const source = project.getSourceFileOrThrow(entry);
  const contents: string[] = [];
  const members: string[] = [];
  const anchor = heading.toLowerCase().replaceAll(" ", "-");

  const entries = [];
  for (const [name, declarations] of source.getExportedDeclarations()) {
    const [node] = declarations;
    if (!node) continue;
    // The subpaths also re-export the root API or Playwright. Only document the
    // declarations that the subpath adds.
    if (marker && node.getSourceFile() !== source) continue;
    entries.push({ name, node });
  }
  entries.sort(({ node: a }, { node: b }) => {
    const file = a
      .getSourceFile()
      .getFilePath()
      .localeCompare(b.getSourceFile().getFilePath());
    return file || a.getStart() - b.getStart();
  });
  for (const { name, node } of entries) {
    const slug = name.toLowerCase();
    const seen = headings.get(slug) ?? 0;
    headings.set(slug, seen + 1);
    const id = seen ? `${slug}-${seen}` : slug;
    contents.push(`- [\`${name}\`](#${id})`);
    members.push(
      `### \`${name}\``,
      renderSignature(node),
      ...renderDocs(node),
      `<div align="right">\n  <a href="#${anchor}">&uarr; back to top</a>\n</div>`,
    );
  }

  const start = `<!-- ariakit-docs:start${marker} -->`;
  const end = `<!-- ariakit-docs:end${marker} -->`;
  const from = readme.indexOf(start);
  const to = readme.indexOf(end);
  if (from < 0 || to < from || !members.length) {
    throw new Error(`Could not update ${heading} in readme.md`);
  }
  const lines = [start, `## ${heading}`];
  if (contents.length > 1) {
    lines.push(contents.join("\n"));
  }
  readme =
    readme.slice(0, from) +
    [...lines, ...members, end].join("\n\n") +
    readme.slice(to + end.length);
}
const { code, errors } = await format("readme.md", readme, config);
if (errors.length) {
  throw new Error(errors.map((error) => error.message).join("\n"));
}
writeFileSync("readme.md", code);
