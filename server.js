const express = require("express");
const cors = require("cors");

const app = express();
app.use(express.static("frontend"));
app.use(cors());
app.use(express.json());

const USER_ID = "ShivAkashSM_22012006";
const EMAIL_ID = "sm9945@srmist.edu.in";
const ROLL_NUMBER = "RA2311003010287";

function parseEdges(data) {
  let valid = [], invalid = [], dup = [];
  let seen = new Set();

  for (let x of data) {
    x = String(x).trim();

    if (!x.match(/^[A-Z]->[A-Z]$/)) {
      invalid.push(x);
      continue;
    }

    if (seen.has(x)) {
      dup.push(x);
      continue;
    }

    seen.add(x);
    valid.push(x.split("->"));
  }

  return { valid, invalid, dup };
}

function makeTrees(edges) {
  let children = {}, parent = {};

  for (let [p, c] of edges) {
    if (!children[p]) children[p] = [];
    children[p].push(c);
    parent[c] = p;
  }

  function makeTree(node) {
    let obj = {};
    for (let ch of (children[node] || [])) {
      obj[ch] = makeTree(ch);
    }
    return obj;
  }

  let roots = [];
  for (let [p, _] of edges) {
    if (!parent[p]) roots.push(p);
  }

  return roots.map(r => ({
    root: r,
    tree: { [r]: makeTree(r) }
  }));
}

app.post("/bfhl", (req, res) => {
  let data = req.body?.data;

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: "send array pls" });
  }

  let { valid, invalid, dup } = parseEdges(data);
  let trees = makeTrees(valid);

  res.json({
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: ROLL_NUMBER,
    hierarchies: trees,
    invalid_entries: invalid,
    duplicate_edges: dup,
    summary: {
      total_trees: nonCyclic.length,
      total_cycles: cyclic.length,
      largest_tree_root
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("running on " + PORT));