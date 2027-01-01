export type Role = "keyword" | "control" | "string" | "function" | "variable" | "constant" | "comment" | "number" | "type" | "punctuation" | "space";
export interface Token { text: string; role: Role }

const KEYWORDS = new Set("abstract class const declare enum extends false function implements in instanceof interface keyof let namespace new null of private protected public readonly satisfies static super this true type typeof undefined var void".split(" "));
const CONTROL = new Set("as async await break case catch continue default do else export finally for from if import return switch throw try while yield".split(" "));
const PRIMITIVES = new Set("any bigint boolean never number object string symbol unknown".split(" "));

// Comments, strings, numbers, names, white space, then any single mark
const PIECES = /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d[\w.]*)|([A-Za-z_$][\w$]*)|(\s+)|(=>|[^\s\w$])/g;

/**
 * Splits TypeScript or JavaScript into tokens, each with the part it plays in the program.
 * Give it the whole file: a name's role can depend on a line further down.
 */
export function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  for (const [text, comment, string, number, name, space] of code.matchAll(PIECES)) {
    tokens.push({ text, role: comment ? "comment" : string ? "string" : number ? "number" : name ? "variable" : space ? "space" : "punctuation" });
  }

  const solid = tokens.filter(({ role }) => role !== "space" && role !== "comment");
  const textAt = (i: number) => solid[i]?.text ?? "";
  const isName = (i: number) => solid[i]?.role !== "string" && /^[A-Za-z_$]/.test(textAt(i));
  const isMember = (i: number) => textAt(i - 1) === "." && textAt(i - 2) !== ".";
  /** A name in front of a colon labels a property or a parameter, whatever it spells */
  const isLabel = (i: number) => textAt(i + 1) === ":" && textAt(i - 1) !== "const";
  /** Called directly, or with type arguments in between, as in `read<Note>(…)` */
  const isCalled = (i: number) => {
    let next = i + 1;
    if (textAt(next) === "<") {
      let depth = 0;
      do { depth += textAt(next) === "<" ? 1 : textAt(next) === ">" ? -1 : 0; next++; } while (depth > 0 && next < solid.length);
    }
    return textAt(next) === "(";
  };
  const isReserved = (i: number) => !isMember(i) && !isLabel(i) && (KEYWORDS.has(textAt(i)) || CONTROL.has(textAt(i)));

  // What the file itself says about its names: which are functions, and which are constants
  const functions = new Set<string>(), constants = new Set<string>();
  solid.forEach(({ text }, i) => {
    if (!isName(i) || isReserved(i)) return;
    if (textAt(i - 1) === "const") constants.add(text);
    else if (isCalled(i) && !isMember(i) && textAt(i - 1) !== "new") functions.add(text);
  });

  solid.forEach((token, i) => {
    if (!isName(i)) return;
    const { text } = token;
    if (isReserved(i)) token.role = CONTROL.has(text) ? "control" : "keyword";
    else if (isMember(i)) token.role = isCalled(i) ? "function" : "variable";
    else if (isLabel(i)) token.role = "variable";
    else if (PRIMITIVES.has(text) || /^[A-Z](?=.*[a-z])/.test(text)) token.role = "type";
    else if (functions.has(text)) token.role = "function";
    else if (constants.has(text)) token.role = "constant";
  });
  return tokens;
}
