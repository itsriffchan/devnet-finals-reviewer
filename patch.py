with open("index.html", "r", encoding="utf-8") as f:
    src = f.read()

old = """  else if (/^[1-6]$/.test(e.key) && q.options) {
    const idx = parseInt(e.key, 10) - 1;
    if (idx < q.options.length) selectOption(q.id, idx, q.type === "multi");
  }"""

new = """  else if (/^[1-6]$/.test(e.key) && q.options) {
    const dispPos = parseInt(e.key, 10) - 1;
    const optOrder = typeof getChoiceOrder === "function" ? getChoiceOrder(q) : null;
    if (optOrder && dispPos < optOrder.length) {
      selectOption(q.id, optOrder[dispPos], q.type === "multi");
    } else if (dispPos < q.options.length) {
      selectOption(q.id, dispPos, q.type === "multi");
    }
  }"""

assert old in src, "Target snippet not found"
with open("index.html", "w", encoding="utf-8") as f:
    f.write(src.replace(old, new, 1))