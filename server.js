const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;


const isValidEdge = (str) => /^[A-Z]->[A-Z]$/.test(str) && str[0] !== str[3];

app.post("/bfhl", (req, res) => {
  const data = req.body.data || [];

  let invalid_entries = [];
  let duplicate_edges = [];
  let seen = new Set();
  let edges = [];

  
  data.forEach((item) => {
    const trimmed = item.trim();

    if (!isValidEdge(trimmed)) {
      invalid_entries.push(item);
    } else if (seen.has(trimmed)) {
      if (!duplicate_edges.includes(trimmed)) {
        duplicate_edges.push(trimmed);
      }
    } else {
      seen.add(trimmed);
      edges.push(trimmed);
    }
  });

  let graph = {};
  let childSet = new Set();

  edges.forEach((edge) => {
    const [parent, child] = edge.split("->");

    if (!graph[parent]) graph[parent] = [];
    graph[parent].push(child);

    childSet.add(child);
  });


  let nodes = new Set();
  edges.forEach(e => {
    nodes.add(e[0]);
    nodes.add(e[3]);
  });

  let roots = [...nodes].filter(n => !childSet.has(n));
  if (roots.length === 0) roots = [...nodes].sort(); 

  let visited = new Set();
  let hierarchies = [];
  let total_trees = 0;
  let total_cycles = 0;
  let largest_tree_root = "";
  let maxDepth = 0;

  function buildTree(node, path) {
    if (path.has(node)) return { cycle: true };

    path.add(node);
    let tree = {};

    if (graph[node]) {
      for (let child of graph[node]) {
        let res = buildTree(child, new Set(path));
        if (res.cycle) return { cycle: true };
        tree[child] = res.tree;
      }
    }

    return { tree };
  }

  function getDepth(node) {
    if (!graph[node]) return 1;
    return 1 + Math.max(...graph[node].map(getDepth));
  }

  roots.forEach((root) => {
    if (visited.has(root)) return;

    let result = buildTree(root, new Set());

    if (result.cycle) {
      total_cycles++;
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
    } else {
      total_trees++;
      let depth = getDepth(root);

      if (depth > maxDepth || (depth === maxDepth && root < largest_tree_root)) {
        maxDepth = depth;
        largest_tree_root = root;
      }

      hierarchies.push({
        root,
        tree: { [root]: result.tree },
        depth
      });
    }

    visited.add(root);
  });

  res.json({
    user_id: "Hrithik_777",
    email_id: "hp7435@srmist.edu.in",
    college_roll_number: "RA2311003020457",
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root
    }
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));