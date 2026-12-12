"""Turns templates/*.html into js/gen/templates.js, the functions that draw the app's pages.

    .venv/bin/python tools/build.py          (run it after changing anything in templates/)

Jinja's own parser reads the templates. A feature this doesn't know stops with an error, never a guess. It needs the jinja2
package: python3 -m venv .venv, then .venv/bin/pip install jinja2
"""

from __future__ import annotations

import hashlib
import html
import json
import re
from pathlib import Path

import jinja2
from jinja2 import nodes

ROOT = Path(__file__).resolve().parent.parent
BASE = "\x01"  # stands for the app's address; filled in when the page is drawn
FULL = "@@APP@@"  # in a template: the app's whole address, with https://
# A plain slash in a script, or the end of an address ("/item/" + id + "/approve"), not an address of its own
NOT_A_LINK = ('split("/")', 'e.key === "/"', '"/reject" : "/approve"')
ORDER = ("queue.html", "_vendors.html", "chat_quick.html", "web_resumes.html", "web_settings.html")


# Runs the buttons' code (see lock_scripts). It also covers buttons added to the page later, like a new job's card.
BINDER = """
window.ON = {};
{
  const kinds = %s, any = kinds.map(k => `[data-on-${k}]`).join();
  const bind = el => { for (const k of kinds) { const id = el.getAttribute("data-on-" + k); if (id && Object.hasOwn(ON, id)) { el["on" + k] = ON[id]; el.removeAttribute("data-on-" + k); } } };
  const look = el => { if (el.nodeType === 1) { if (el.matches(any)) bind(el); el.querySelectorAll(any).forEach(bind); } };
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(look))).observe(document, {childList: true, subtree: true});
}
"""
KINDS = ["change", "click", "dblclick", "input", "keydown", "mousedown", "pointerenter", "submit"]


def lock_scripts(text: str, name: str) -> str:
    """Lets the browser refuse any script that isn't the app's own, so text from an email could never run as code.

    Each page gets a one-time password (a "nonce", see sw.js) that its own scripts carry. Code written inside a button
    (onclick="...") can't carry one, so it moves to a list in a script, and the button keeps only its number in that list."""
    code = {}

    def move(m) -> str:
        kind, js = m[1], html.unescape(m[2])
        if kind not in KINDS:
            raise SystemExit(f"build: add {kind!r} to KINDS (used in {name})")
        args = re.findall(r"'(\{\{[^}]*\}\})'", js)
        if len(set(args)) > 1:
            raise SystemExit(f"build: a button in {name} uses more than one value: {js}")
        js = re.sub(r"'\{\{[^}]*\}\}'", f"this.dataset.{kind}Arg", js)
        if "{{" in js or "{%" in js or "${" in js:
            raise SystemExit(f"build: can't move this button's code in {name}: {js}")
        key = hashlib.sha1(js.encode()).hexdigest()[:10]
        code[key] = js
        return f'data-on-{kind}="{key}"' + (f' data-{kind}-arg="{args[0]}"' if args else "")

    text = re.sub(r'(?<![\w-])on([a-z]+)="([^"]*)"', move, text)
    if left := re.search(r"""(?<![\w.$-])on[a-z]+\s*=\s*["'][^"']""", text):
        raise SystemExit(f"build: code left inside a tag in {name}: {text[left.start():left.start() + 80]!r}")
    own = BINDER % json.dumps(KINDS) if name == "queue.html" else ""
    own += "".join(f"ON[{json.dumps(k)}] = function (event) {{ {js} }};\n" for k, js in sorted(code.items()))
    if own and name == "queue.html":
        text = text.replace("<script>", f"<script>{own}</script>\n<script>", 1)
    elif own:
        text = f"<script>{own}</script>\n{text}"
    return text.replace("<script>", '<script nonce="{{ csp_nonce }}">')


def link_base(text: str) -> str:
    for i, keep in enumerate(NOT_A_LINK):
        text = text.replace(keep, f"\x02{i}\x02")
    text = re.sub(r"""(?<!\+ )(["'`])/(?!g,)(?=[?#"'a-z{])""", lambda m: m.group(1) + BASE + "/", text)
    for i, keep in enumerate(NOT_A_LINK):
        text = text.replace(f"\x02{i}\x02", keep)
    return text


# ---------- Templates to JavaScript ----------

class ToJs:
    """Writes JavaScript for the Jinja features these templates use. Anything else is an error, never a guess."""

    CMP = {"eq": "===", "ne": "!==", "gt": ">", "gteq": ">=", "lt": "<", "lteq": "<="}

    def __init__(self):
        self.scopes: list[set] = [set()]
        self.n = 0

    def js(self, v) -> str:
        return json.dumps(v)

    # --- expressions ---
    def ex(self, x) -> str:
        return getattr(self, "ex_" + type(x).__name__, self.unknown)(x)

    def unknown(self, x):
        raise SystemExit(f"build: template feature not supported on line {getattr(x, 'lineno', '?')}: {type(x).__name__}")

    def ex_Const(self, x):
        return self.js(x.value)

    def ex_TemplateData(self, x):
        return self.js(x.data)

    def ex_Name(self, x):
        for s in reversed(self.scopes):
            if x.name in s:
                return "v_" + x.name
        return f"c.{x.name}"

    def ex_Getattr(self, x):
        return f"R.get({self.ex(x.node)}, {self.js(x.attr)})"

    def ex_Getitem(self, x):
        if isinstance(x.arg, nodes.Slice):
            a = [self.ex(p) if p else "undefined" for p in (x.arg.start, x.arg.stop)]
            return f"R.slice({self.ex(x.node)}, {', '.join(a)})"
        return f"R.get({self.ex(x.node)}, {self.ex(x.arg)})"

    def ex_List(self, x):
        return "[" + ", ".join(self.ex(i) for i in x.items) + "]"

    ex_Tuple = ex_List

    def ex_Dict(self, x):
        return "({" + ", ".join(f"[{self.ex(p.key)}]: {self.ex(p.value)}" for p in x.items) + "})"

    def ex_And(self, x):
        return f"R.and({self.ex(x.left)}, () => {self.ex(x.right)})"

    def ex_Or(self, x):
        return f"R.or({self.ex(x.left)}, () => {self.ex(x.right)})"

    def ex_Not(self, x):
        return f"!R.truth({self.ex(x.node)})"

    def ex_CondExpr(self, x):
        other = self.ex(x.expr2) if x.expr2 else "undefined"
        return f"(R.truth({self.ex(x.test)}) ? {self.ex(x.expr1)} : {other})"

    def ex_Concat(self, x):
        return "R.cat(" + ", ".join(self.ex(n) for n in x.nodes) + ")"

    def ex_Add(self, x):
        return f"R.add({self.ex(x.left)}, {self.ex(x.right)})"

    def ex_Sub(self, x):
        return f"({self.ex(x.left)} - {self.ex(x.right)})"

    def ex_Compare(self, x):
        out, left = [], self.ex(x.expr)
        for op in x.ops:
            right = self.ex(op.expr)
            if op.op in ("in", "notin"):
                out.append(("!" if op.op == "notin" else "") + f"R.has({right}, {left})")
            else:
                out.append(f"({left} {self.CMP[op.op]} {right})")
            left = right
        return "(" + " && ".join(out) + ")"

    def args(self, x):
        if x.kwargs and not isinstance(x, nodes.Filter):
            self.unknown(x)
        if x.dyn_args or x.dyn_kwargs:
            self.unknown(x)
        a = [self.ex(i) for i in x.args]
        if x.kwargs:
            a.append("{" + ", ".join(f"{k.key}: {self.ex(k.value)}" for k in x.kwargs) + "}")
        return a

    def ex_Filter(self, x):
        return f"R.f.{x.name}(" + ", ".join([self.ex(x.node), *self.args(x)]) + ")"

    def ex_Test(self, x):
        if x.name == "defined":
            return f"({self.ex(x.node)} !== undefined)"
        self.unknown(x)

    def ex_Call(self, x):
        if isinstance(x.node, nodes.Getattr):
            return f"R.method({', '.join([self.ex(x.node.node), self.js(x.node.attr), *self.args(x)])})"
        if isinstance(x.node, nodes.Name) and x.node.name == "namespace":
            return "({" + ", ".join(f"{k.key}: {self.ex(k.value)}" for k in x.kwargs) + "})"
        return f"{self.ex(x.node)}({', '.join(self.args(x))})"

    # --- statements ---
    def body(self, stmts) -> str:
        return "".join(getattr(self, "st_" + type(s).__name__, self.unknown)(s) for s in stmts)

    def scoped(self, stmts, names=()) -> str:
        """A block with its own names: what it sets stays inside it (that's how Jinja loops work)."""
        own = {t.name for s in stmts for t in self.sets(s)} - set(names)
        self.scopes.append(own | set(names))
        out = ("let " + ", ".join("v_" + n for n in sorted(own)) + ";\n" if own else "") + self.body(stmts)
        self.scopes.pop()
        return out

    def sets(self, s):
        if isinstance(s, nodes.Assign) and isinstance(s.target, nodes.Name):
            yield s.target
        elif isinstance(s, nodes.Macro):
            yield nodes.Name(s.name, "store")
        elif isinstance(s, nodes.If):
            for inner in [*s.body, *s.elif_, *s.else_]:
                yield from self.sets(inner)

    def st_Output(self, s):
        out = ""
        for n in s.nodes:
            out += f"o += {'' if isinstance(n, nodes.TemplateData) else 'R.out'}({self.ex(n)});\n"
        return out

    def st_Assign(self, s):
        if isinstance(s.target, nodes.NSRef):
            return f"v_{s.target.name}.{s.target.attr} = {self.ex(s.node)};\n"
        if not isinstance(s.target, nodes.Name):
            self.unknown(s)
        return f"v_{s.target.name} = {self.ex(s.node)};\n"

    def st_If(self, s):
        out = f"if (R.truth({self.ex(s.test)})) {{\n{self.body(s.body)}}}"
        for e in s.elif_:
            out += f" else if (R.truth({self.ex(e.test)})) {{\n{self.body(e.body)}}}"
        if s.else_:
            out += f" else {{\n{self.body(s.else_)}}}"
        return out + "\n"

    def st_For(self, s):
        if s.recursive:
            self.unknown(s)
        self.n += 1
        i = self.n
        it = self.ex(s.iter)
        names = [s.target.name] if isinstance(s.target, nodes.Name) else [t.name for t in s.target.items]
        pat = "v_" + names[0] if isinstance(s.target, nodes.Name) else "[" + ", ".join("v_" + n for n in names) + "]"
        if s.test:
            self.scopes.append(set(names))
            it = f"R.list({it}).filter(({pat}) => R.truth({self.ex(s.test)}))"
            self.scopes.pop()
        out = f"const l{i} = R.list({it});\nfor (let i{i} = 0; i{i} < l{i}.length; i{i}++) {{\n"
        out += f"const {pat} = l{i}[i{i}], v_loop = R.loop(i{i}, l{i}.length);\n"
        out += self.scoped(s.body, [*names, "loop"]) + "}\n"
        if s.else_:
            out += f"if (!l{i}.length) {{\n{self.body(s.else_)}}}\n"
        return "{\n" + out + "}\n"

    def st_Macro(self, s):
        if s.defaults:
            self.unknown(s)
        args = [a.name for a in s.args]
        return (f"v_{s.name} = ({', '.join('v_' + a for a in args)}) => {{ let o = \"\";\n"
                + self.scoped(s.body, args) + "return R.f.safe(o); };\n")

    def st_Include(self, s):
        return f"o += T[{self.ex(s.template)}](c, R);\n"


def compile_templates() -> str:
    env = jinja2.Environment(autoescape=True)
    out = ["// Made by tools/build.py from templates/. Don't edit this file; change the template and build again.\n",
           "export const T = {};\n"]
    for name in ORDER:
        js = ToJs()
        js.scopes = []
        tree = env.parse(lock_scripts(link_base((ROOT / "templates" / name).read_text().replace(FULL, BASE + BASE)), name))
        out.append(f"T[{json.dumps(name)}] = (c, R) => {{ let o = \"\";\n{js.scoped(tree.body)}return o; }};\n")
    return "".join(out)


if __name__ == "__main__":
    (ROOT / "js/gen/templates.js").write_text(compile_templates())
    print("Built js/gen/templates.js from templates/.")
