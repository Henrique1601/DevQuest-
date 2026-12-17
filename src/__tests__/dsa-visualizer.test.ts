import { describe, it, expect } from "vitest";
import {
  generateDsaSortSteps,
  DSA_SORT_CODE,
  DsaSortAlgorithm,
  insertBst,
  searchBstPath,
  traverseBst,
  layoutBstNodes,
  BstNode,
} from "@/lib/algorithms/dsaEngine";

describe("DSA Visualizer Engine", () => {
  const sample = [34, 12, 55, 8, 21];

  it("deve ordenar corretamente em todos os 4 algoritmos com code-sync", () => {
    const algos: DsaSortAlgorithm[] = ["bubble-sort", "insertion-sort", "quick-sort", "merge-sort"];
    for (const algo of algos) {
      const steps = generateDsaSortSteps(algo, sample);
      expect(steps.length).toBeGreaterThan(2);
      const last = steps[steps.length - 1];
      expect(last.array).toEqual([8, 12, 21, 34, 55]);
      expect(last.activeLine).toBeGreaterThanOrEqual(0);
      expect(last.activeLine).toBeLessThan(DSA_SORT_CODE[algo].lines.length);
    }
  });

  it("deve inserir, buscar e percorrer Árvore Binária de Busca (BST) corretamente", () => {
    let root: BstNode | null = null;
    for (const v of [50, 30, 70, 20, 40]) {
      root = insertBst(root, v);
    }

    expect(traverseBst(root, "inorder")).toEqual([20, 30, 40, 50, 70]);
    expect(traverseBst(root, "preorder")).toEqual([50, 30, 20, 40, 70]);
    expect(traverseBst(root, "postorder")).toEqual([20, 40, 30, 70, 50]);

    const hit = searchBstPath(root, 40);
    expect(hit.found).toBe(true);
    expect(hit.path).toEqual([50, 30, 40]);

    const miss = searchBstPath(root, 99);
    expect(miss.found).toBe(false);
    expect(miss.path).toEqual([50, 70]);

    const positioned = layoutBstNodes(root);
    expect(positioned).toHaveLength(5);
  });
});
