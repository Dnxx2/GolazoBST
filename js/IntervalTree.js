/**
 * IntervalTree.js
 * Implementación de Árbol de Intervalos Aumentado sobre un Árbol AVL Balanceado (BST).
 * 
 * Garantiza:
 * - Altura O(log n) mediante rotaciones AVL.
 * - Inserción y eliminación en O(log n).
 * - Búsqueda de cruce / solapamiento (overlap) en O(log n).
 * - Búsqueda de todos los k cruces en O(k log n).
 * - Trazabilidad paso a paso para visualización pedagógica.
 */

export class IntervalNode {
  constructor(interval, data = {}) {
    this.id = data.id || `node-${Math.random().toString(36).substr(2, 9)}`;
    this.interval = {
      low: Number(interval.low),
      high: Number(interval.high)
    };
    this.max = Number(interval.high);
    this.height = 1;
    this.data = data;
    this.left = null;
    this.right = null;
  }
}

export class IntervalTree {
  constructor() {
    this.root = null;
    this.size = 0;
  }

  // Verifica si dos intervalos se solapan: [low1, high1] y [low2, high2]
  // Dos clases se solapan si low1 < high2 Y low2 < high1 (asumiendo intervalos semiabiertos [inicio, fin))
  static doOverlap(i1, i2) {
    return i1.low < i2.high && i2.low < i1.high;
  }

  getHeight(node) {
    return node ? node.height : 0;
  }

  getMax(node) {
    return node ? node.max : -Infinity;
  }

  getBalanceFactor(node) {
    return node ? this.getHeight(node.left) - this.getHeight(node.right) : 0;
  }

  updateNode(node) {
    if (!node) return;
    node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
    node.max = Math.max(
      node.interval.high,
      this.getMax(node.left),
      this.getMax(node.right)
    );
  }

  rotateRight(y) {
    const x = y.left;
    const T2 = x.right;

    x.right = y;
    y.left = T2;

    this.updateNode(y);
    this.updateNode(x);

    return x;
  }

  rotateLeft(x) {
    const y = x.right;
    const T2 = y.left;

    y.left = x;
    x.right = T2;

    this.updateNode(x);
    this.updateNode(y);

    return y;
  }

  /**
   * Inserción AVL con mantenimiento de la propiedad 'max' en O(log n)
   */
  insert(interval, data = {}) {
    const newNode = new IntervalNode(interval, data);
    this.root = this._insertNode(this.root, newNode);
    this.size++;
    return newNode;
  }

  _insertNode(node, newNode) {
    if (!node) return newNode;

    // Criterio BST: Ordenar por intervalo.low; si son iguales, por intervalo.high
    if (newNode.interval.low < node.interval.low) {
      node.left = this._insertNode(node.left, newNode);
    } else {
      node.right = this._insertNode(node.right, newNode);
    }

    this.updateNode(node);

    const balance = this.getBalanceFactor(node);

    // Caso Left-Left
    if (balance > 1 && newNode.interval.low < node.left.interval.low) {
      return this.rotateRight(node);
    }
    // Caso Right-Right
    if (balance < -1 && newNode.interval.low >= node.right.interval.low) {
      return this.rotateLeft(node);
    }
    // Caso Left-Right
    if (balance > 1 && newNode.interval.low >= node.left.interval.low) {
      node.left = this.rotateLeft(node.left);
      return this.rotateRight(node);
    }
    // Caso Right-Left
    if (balance < -1 && newNode.interval.low < node.right.interval.low) {
      node.right = this.rotateRight(node.right);
      return this.rotateLeft(node);
    }

    return node;
  }

  /**
   * Eliminación por id en O(log n)
   */
  delete(id) {
    let deleted = false;
    const removeById = (node) => {
      if (!node) return null;

      if (node.id === id) {
        deleted = true;
        // Caso 1 o 2: 0 o 1 hijo
        if (!node.left) return node.right;
        if (!node.right) return node.left;

        // Caso 3: 2 hijos -> Sucesor en in-order
        let successor = node.right;
        while (successor.left) successor = successor.left;

        // Copiar datos del sucesor al nodo actual
        node.id = successor.id;
        node.interval = { ...successor.interval };
        node.data = { ...successor.data };

        // Eliminar el sucesor de la rama derecha
        node.right = removeById(node.right);
      } else {
        node.left = removeById(node.left);
        node.right = removeById(node.right);
      }

      this.updateNode(node);

      const balance = this.getBalanceFactor(node);
      if (balance > 1 && this.getBalanceFactor(node.left) >= 0) {
        return this.rotateRight(node);
      }
      if (balance > 1 && this.getBalanceFactor(node.left) < 0) {
        node.left = this.rotateLeft(node.left);
        return this.rotateRight(node);
      }
      if (balance < -1 && this.getBalanceFactor(node.right) <= 0) {
        return this.rotateLeft(node);
      }
      if (balance < -1 && this.getBalanceFactor(node.right) > 0) {
        node.right = this.rotateRight(node.right);
        return this.rotateLeft(node);
      }

      return node;
    };

    this.root = removeById(this.root);
    if (deleted) this.size--;
    return deleted;
  }

  /**
   * Algoritmo Clásico de Cormen (Introduction to Algorithms):
   * Busca cualquier intervalo que se cruce con el dado en O(log n).
   */
  searchOverlap(interval) {
    let curr = this.root;
    while (curr !== null) {
      if (IntervalTree.doOverlap(curr.interval, interval)) {
        return curr;
      }
      // Si el subárbol izquierdo tiene un intervalo con fin mayor al inicio buscado:
      if (curr.left !== null && curr.left.max > interval.low) {
        curr = curr.left;
      } else {
        curr = curr.right;
      }
    }
    return null;
  }

  /**
   * Traza paso a paso de la búsqueda O(log n) para visualización didáctica.
   */
  traceSearchOverlap(interval) {
    const steps = [];
    let curr = this.root;
    let stepNum = 1;

    if (!curr) {
      steps.push({
        step: stepNum,
        nodeId: null,
        status: 'EMPTY_TREE',
        message: 'El árbol está vacío. No existe conflicto de horario.'
      });
      return { found: null, steps };
    }

    while (curr !== null) {
      const isOverlap = IntervalTree.doOverlap(curr.interval, interval);
      const leftMax = curr.left ? curr.left.max : null;
      const willGoLeft = curr.left !== null && curr.left.max > interval.low;

      steps.push({
        step: stepNum++,
        nodeId: curr.id,
        nodeInterval: [curr.interval.low, curr.interval.high],
        nodeMax: curr.max,
        title: curr.data.title || 'Evento',
        isOverlap,
        leftMax,
        willGoLeft,
        reason: isOverlap
          ? `¡CONFLICTO ENCONTRADO! El intervalo [${interval.low}, ${interval.high}] se solapa con [${curr.interval.low}, ${curr.interval.high}] (${curr.data.title}).`
          : willGoLeft
            ? `Subárbol izq. tiene max=${leftMax} > ${interval.low} (inicio solicitado). Por Teorema de Intervalos, si existe cruce puede estar a la izquierda.`
            : `Subárbol izq. no puede tener cruce (max=${leftMax ?? 'N/A'} <= ${interval.low}). Se poda rama izq. y se explora rama derecha.`
      });

      if (isOverlap) {
        return { found: curr, steps };
      }

      curr = willGoLeft ? curr.left : curr.right;
    }

    steps.push({
      step: stepNum,
      nodeId: null,
      status: 'FREE_SLOT',
      message: `Búsqueda finalizada en O(log n). No existe ningún conflicto con el intervalo [${interval.low}, ${interval.high}]. ¡Espacio disponible!`
    });

    return { found: null, steps };
  }

  /**
   * Encuentra TODOS los intervalos que colisionan en O(k log n)
   */
  findAllOverlaps(interval, node = this.root, results = []) {
    if (!node) return results;

    if (IntervalTree.doOverlap(node.interval, interval)) {
      results.push(node);
    }

    // Si el subárbol izquierdo puede tener solapamientos:
    if (node.left && node.left.max > interval.low) {
      this.findAllOverlaps(interval, node.left, results);
    }

    // Si la rama derecha puede tener solapamientos (cuando el inicio del nodo actual es menor al fin del intervalo buscado):
    if (node.right && node.interval.low < interval.high) {
      this.findAllOverlaps(interval, node.right, results);
    }

    return results;
  }

  /**
   * Recorrido In-Order (retorna intervalos ordenados cronológicamente) O(n)
   */
  inOrder(node = this.root, acc = []) {
    if (node) {
      this.inOrder(node.left, acc);
      acc.push(node);
      this.inOrder(node.right, acc);
    }
    return acc;
  }

  clear() {
    this.root = null;
    this.size = 0;
  }
}
