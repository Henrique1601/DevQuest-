export interface DsaSortStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  pivot?: number;
  activeLine: number;
  description: string;
}

export type DsaSortAlgorithm = "bubble-sort" | "insertion-sort" | "quick-sort" | "merge-sort";

export const DSA_SORT_CODE: Record<DsaSortAlgorithm, { title: string; complexity: string; lines: string[] }> = {
  "bubble-sort": {
    title: "Bubble Sort",
    complexity: "O(n²)",
    lines: [
      "function bubbleSort(arr) {",
      "  for (let i = 0; i < arr.length; i++) {",
      "    for (let j = 0; j < arr.length - i - 1; j++) {",
      "      if (arr[j] > arr[j + 1]) {",
      "        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];",
      "      }",
      "    }",
      "  }",
      "  return arr;",
      "}",
    ],
  },
  "insertion-sort": {
    title: "Insertion Sort",
    complexity: "O(n²)",
    lines: [
      "function insertionSort(arr) {",
      "  for (let i = 1; i < arr.length; i++) {",
      "    let key = arr[i], j = i - 1;",
      "    while (j >= 0 && arr[j] > key) {",
      "      arr[j + 1] = arr[j];",
      "      j--;",
      "    }",
      "    arr[j + 1] = key;",
      "  }",
      "  return arr;",
      "}",
    ],
  },
  "quick-sort": {
    title: "Quick Sort",
    complexity: "O(n log n)",
    lines: [
      "function quickSort(arr, low = 0, high = arr.length - 1) {",
      "  if (low < high) {",
      "    const pivotIdx = partition(arr, low, high);",
      "    // Compara elementos com o pivô arr[high]",
      "    // Troca menores para a esquerda do pivô",
      "    quickSort(arr, low, pivotIdx - 1);",
      "    quickSort(arr, pivotIdx + 1, high);",
      "  }",
      "  return arr;",
      "}",
    ],
  },
  "merge-sort": {
    title: "Merge Sort",
    complexity: "O(n log n)",
    lines: [
      "function mergeSort(arr, l = 0, r = arr.length - 1) {",
      "  if (l >= r) return;",
      "  const mid = Math.floor((l + r) / 2);",
      "  mergeSort(arr, l, mid);",
      "  mergeSort(arr, mid + 1, r);",
      "  merge(arr, l, mid, r); // Intercala ordenando",
      "}",
    ],
  },
};

export function generateDsaSortSteps(algo: DsaSortAlgorithm, input: number[]): DsaSortStep[] {
  const arr = [...input];
  const steps: DsaSortStep[] = [
    { array: [...arr], comparing: [], swapping: [], sorted: [], activeLine: 0, description: "Estado inicial do array." },
  ];

  if (algo === "bubble-sort") {
    const sorted: number[] = [];
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        steps.push({
          array: [...arr],
          comparing: [j, j + 1],
          swapping: [],
          sorted: [...sorted],
          activeLine: 3,
          description: `Comparando arr[${j}] (${arr[j]}) com arr[${j + 1}] (${arr[j + 1]}).`,
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          steps.push({
            array: [...arr],
            comparing: [],
            swapping: [j, j + 1],
            sorted: [...sorted],
            activeLine: 4,
            description: `Trocando ${arr[j + 1]} e ${arr[j]} de posição.`,
          });
        }
      }
      sorted.push(arr.length - i - 1);
    }
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: arr.map((_, idx) => idx),
      activeLine: 8,
      description: "Bubble Sort concluído!",
    });
  } else if (algo === "insertion-sort") {
    const sorted: number[] = [0];
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      steps.push({
        array: [...arr],
        comparing: [i],
        swapping: [],
        sorted: [...sorted],
        activeLine: 2,
        description: `Selecionando chave key = ${key} no índice ${i}.`,
      });
      while (j >= 0 && arr[j] > key) {
        steps.push({
          array: [...arr],
          comparing: [j, j + 1],
          swapping: [],
          sorted: [...sorted],
          activeLine: 3,
          description: `${arr[j]} > ${key}: deslocando ${arr[j]} para a direita.`,
        });
        arr[j + 1] = arr[j];
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j, j + 1],
          sorted: [...sorted],
          activeLine: 4,
          description: `Movido ${arr[j]} para o índice ${j + 1}.`,
        });
        j--;
      }
      arr[j + 1] = key;
      sorted.push(i);
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [j + 1],
        sorted: [...sorted],
        activeLine: 7,
        description: `Inserindo chave ${key} na posição ${j + 1}.`,
      });
    }
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: arr.map((_, idx) => idx),
      activeLine: 9,
      description: "Insertion Sort concluído!",
    });
  } else if (algo === "quick-sort") {
    const sortedSet = new Set<number>();
    const quick = (low: number, high: number) => {
      if (low < high) {
        const pivot = arr[high];
        let i = low - 1;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [],
          sorted: Array.from(sortedSet),
          pivot: high,
          activeLine: 2,
          description: `Particionando [${low}..${high}] com pivô ${pivot} (índice ${high}).`,
        });
        for (let j = low; j < high; j++) {
          steps.push({
            array: [...arr],
            comparing: [j, high],
            swapping: [],
            sorted: Array.from(sortedSet),
            pivot: high,
            activeLine: 3,
            description: `Comparando ${arr[j]} com pivô ${pivot}.`,
          });
          if (arr[j] < pivot) {
            i++;
            if (i !== j) {
              [arr[i], arr[j]] = [arr[j], arr[i]];
              steps.push({
                array: [...arr],
                comparing: [],
                swapping: [i, j],
                sorted: Array.from(sortedSet),
                pivot: high,
                activeLine: 4,
                description: `${arr[i]} < ${pivot}: trocando índices ${i} e ${j}.`,
              });
            }
          }
        }
        [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
        const pi = i + 1;
        sortedSet.add(pi);
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [pi, high],
          sorted: Array.from(sortedSet),
          pivot: pi,
          activeLine: 5,
          description: `Pivô ${pivot} posicionado definitivamente no índice ${pi}.`,
        });
        quick(low, pi - 1);
        quick(pi + 1, high);
      } else if (low === high && low >= 0 && low < arr.length) {
        sortedSet.add(low);
      }
    };
    quick(0, arr.length - 1);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: arr.map((_, idx) => idx),
      activeLine: 8,
      description: "Quick Sort concluído!",
    });
  } else if (algo === "merge-sort") {
    const mergeSort = (l: number, r: number) => {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      steps.push({
        array: [...arr],
        comparing: [l, r],
        swapping: [],
        sorted: [],
        activeLine: 2,
        description: `Dividindo sub-array [${l}..${r}] no meio (${mid}).`,
      });
      mergeSort(l, mid);
      mergeSort(mid + 1, r);

      const left = arr.slice(l, mid + 1);
      const right = arr.slice(mid + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        steps.push({
          array: [...arr],
          comparing: [l + i, mid + 1 + j],
          swapping: [],
          sorted: [],
          activeLine: 5,
          description: `Intercalando ${left[i]} e ${right[j]}.`,
        });
        if (left[i] <= right[j]) {
          arr[k++] = left[i++];
        } else {
          arr[k++] = right[j++];
        }
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [k - 1],
          sorted: [],
          activeLine: 5,
          description: `Gravado ${arr[k - 1]} na posição ${k - 1}.`,
        });
      }
      while (i < left.length) {
        arr[k++] = left[i++];
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [k - 1],
          sorted: [],
          activeLine: 5,
          description: `Completando restante da esquerda: ${arr[k - 1]}.`,
        });
      }
      while (j < right.length) {
        arr[k++] = right[j++];
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [k - 1],
          sorted: [],
          activeLine: 5,
          description: `Completando restante da direita: ${arr[k - 1]}.`,
        });
      }
    };
    mergeSort(0, arr.length - 1);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: arr.map((_, idx) => idx),
      activeLine: 6,
      description: "Merge Sort concluído!",
    });
  }

  return steps;
}

// --- ÁRVORE BINÁRIA DE BUSCA (BST) ---
export interface BstNode {
  value: number;
  left: BstNode | null;
  right: BstNode | null;
}

export function insertBst(root: BstNode | null, value: number): BstNode {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) {
    return { ...root, left: insertBst(root.left, value) };
  }
  if (value > root.value) {
    return { ...root, right: insertBst(root.right, value) };
  }
  return root;
}

export function searchBstPath(root: BstNode | null, target: number): { found: boolean; path: number[] } {
  const path: number[] = [];
  let curr = root;
  while (curr) {
    path.push(curr.value);
    if (curr.value === target) return { found: true, path };
    curr = target < curr.value ? curr.left : curr.right;
  }
  return { found: false, path };
}

export function traverseBst(root: BstNode | null, order: "inorder" | "preorder" | "postorder"): number[] {
  const result: number[] = [];
  const walk = (node: BstNode | null) => {
    if (!node) return;
    if (order === "preorder") result.push(node.value);
    walk(node.left);
    if (order === "inorder") result.push(node.value);
    walk(node.right);
    if (order === "postorder") result.push(node.value);
  };
  walk(root);
  return result;
}

export interface PositionedBstNode {
  value: number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

export function layoutBstNodes(root: BstNode | null): PositionedBstNode[] {
  const nodes: PositionedBstNode[] = [];
  const walk = (
    node: BstNode | null,
    x: number,
    y: number,
    spread: number,
    parentX?: number,
    parentY?: number
  ) => {
    if (!node) return;
    nodes.push({ value: node.value, x, y, parentX, parentY });
    const nextSpread = Math.max(36, spread * 0.54);
    walk(node.left, x - spread, y + 72, nextSpread, x, y);
    walk(node.right, x + spread, y + 72, nextSpread, x, y);
  };
  walk(root, 320, 44, 130);
  return nodes;
}
