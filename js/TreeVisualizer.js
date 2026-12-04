/**
 * TreeVisualizer.js
 * Motor de renderizado visual en SVG para:
 * 1. Árbol de Intervalos BST Aumentado (nodos con [low, high], max, altura).
 * 2. Visualización paso a paso de la búsqueda O(log n).
 * 3. Árbol de Cola de Prioridad (Max-Heap) y su representación en Array.
 * 4. Grafo de Conflictos (Vértices coloreados con aristas de empalme).
 */

import { minutesToString as minutesToTime } from './YieldManager.js';

export class TreeVisualizer {
  /**
   * Renderiza el Árbol de Intervalos (BST) en un contenedor SVG
   */
  static renderIntervalTree(svgElement, tree, options = {}) {
    if (!svgElement) return;
    svgElement.innerHTML = '';

    const root = tree.root;
    if (!root) {
      svgElement.innerHTML = `
        <text x="50%" y="50%" text-anchor="middle" fill="#94a3b8" font-size="14" font-family="sans-serif">
          El Árbol de Intervalos está vacío para este recurso.
        </text>
      `;
      return;
    }

    const {
      highlightNodeId = null,
      highlightType = 'active', // 'active', 'conflict', 'pruned', 'success'
      visitedNodeIds = new Set(),
      prunedNodeIds = new Set()
    } = options;

    // Calcular coordenadas mediante recorrido
    const nodeWidth = 140;
    const nodeHeight = 65;
    const levelHeight = 90;

    // Asignar posiciones X mediante in-order traversal para evitar solapamientos
    let currentX = 30;
    const positions = new Map();

    const computePositions = (node, depth = 0) => {
      if (!node) return;
      computePositions(node.left, depth + 1);

      positions.set(node.id, {
        x: currentX,
        y: 40 + depth * levelHeight,
        node
      });
      currentX += nodeWidth + 30;

      computePositions(node.right, depth + 1);
    };

    computePositions(root);

    // Ajustar viewBox del SVG al tamaño del árbol
    const svgWidth = Math.max(currentX + 50, 750);
    const maxDepth = Math.max(...Array.from(positions.values()).map(p => p.y)) + nodeHeight + 40;
    svgElement.setAttribute('viewBox', `0 0 ${svgWidth} ${maxDepth}`);
    svgElement.setAttribute('width', '100%');
    svgElement.setAttribute('height', `${Math.min(maxDepth, 480)}px`);

    const gLines = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const gNodes = document.createElementNS('http://www.w3.org/2000/svg', 'g');

    // Dibujar aristas primero
    const drawEdges = (node) => {
      if (!node) return;
      const parentPos = positions.get(node.id);

      if (node.left) {
        const leftPos = positions.get(node.left.id);
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const startX = parentPos.x + nodeWidth / 2;
        const startY = parentPos.y + nodeHeight;
        const endX = leftPos.x + nodeWidth / 2;
        const endY = leftPos.y;
        line.setAttribute('d', `M ${startX} ${startY} C ${startX} ${startY + 35}, ${endX} ${endY - 35}, ${endX} ${endY}`);
        line.setAttribute('stroke', '#cbd5e1');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('fill', 'none');
        gLines.appendChild(line);
        drawEdges(node.left);
      }

      if (node.right) {
        const rightPos = positions.get(node.right.id);
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const startX = parentPos.x + nodeWidth / 2;
        const startY = parentPos.y + nodeHeight;
        const endX = rightPos.x + nodeWidth / 2;
        const endY = rightPos.y;
        line.setAttribute('d', `M ${startX} ${startY} C ${startX} ${startY + 35}, ${endX} ${endY - 35}, ${endX} ${endY}`);
        line.setAttribute('stroke', '#cbd5e1');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('fill', 'none');
        gLines.appendChild(line);
        drawEdges(node.right);
      }
    };
    drawEdges(root);

    // Dibujar nodos
    for (const [id, pos] of positions.entries()) {
      const node = pos.node;
      const isTarget = highlightNodeId === id;
      const isVisited = visitedNodeIds.has(id);
      const isPruned = prunedNodeIds.has(id);

      let strokeColor = '#94a3b8';
      let fillColor = '#ffffff';
      let strokeWidth = '1.5';
      let opacity = '1';

      if (isTarget) {
        if (highlightType === 'conflict') {
          strokeColor = '#ef4444';
          fillColor = '#fee2e2';
          strokeWidth = '3';
        } else if (highlightType === 'active') {
          strokeColor = '#f59e0b';
          fillColor = '#fef3c7';
          strokeWidth = '3';
        } else if (highlightType === 'success') {
          strokeColor = '#10b981';
          fillColor = '#d1fae5';
          strokeWidth = '3';
        }
      } else if (isVisited) {
        strokeColor = '#3b82f6';
        fillColor = '#eff6ff';
        strokeWidth = '2';
      } else if (isPruned) {
        opacity = '0.4';
      }

      const gNode = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      gNode.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
      gNode.setAttribute('opacity', opacity);
      gNode.style.cursor = 'pointer';

      // Rectángulo contenedor
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('width', nodeWidth);
      rect.setAttribute('height', nodeHeight);
      rect.setAttribute('rx', '8');
      rect.setAttribute('fill', fillColor);
      rect.setAttribute('stroke', strokeColor);
      rect.setAttribute('stroke-width', strokeWidth);
      rect.setAttribute('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.05))');
      gNode.appendChild(rect);

      // Título del evento
      const textTitle = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textTitle.setAttribute('x', '10');
      textTitle.setAttribute('y', '20');
      textTitle.setAttribute('font-size', '11');
      textTitle.setAttribute('font-weight', '600');
      textTitle.setAttribute('fill', '#1e293b');
      const truncatedTitle = (node.data.title || 'Evento').length > 18
        ? (node.data.title || 'Evento').substr(0, 16) + '..'
        : (node.data.title || 'Evento');
      textTitle.textContent = truncatedTitle;
      gNode.appendChild(textTitle);

      // Intervalo [low, high]
      const textInterval = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textInterval.setAttribute('x', '10');
      textInterval.setAttribute('y', '38');
      textInterval.setAttribute('font-size', '10');
      textInterval.setAttribute('font-family', 'monospace');
      textInterval.setAttribute('fill', '#475569');
      textInterval.textContent = `[${minutesToTime(node.interval.low)} - ${minutesToTime(node.interval.high)}]`;
      gNode.appendChild(textInterval);

      // Badge Max endpoint
      const textMax = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textMax.setAttribute('x', '10');
      textMax.setAttribute('y', '54');
      textMax.setAttribute('font-size', '10');
      textMax.setAttribute('font-family', 'monospace');
      textMax.setAttribute('font-weight', '700');
      textMax.setAttribute('fill', '#0284c7');
      textMax.textContent = `max: ${minutesToTime(node.max)}`;
      gNode.appendChild(textMax);

      // Badge Altura / Balance
      const textH = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textH.setAttribute('x', nodeWidth - 10);
      textH.setAttribute('y', '54');
      textH.setAttribute('text-anchor', 'end');
      textH.setAttribute('font-size', '9');
      textH.setAttribute('fill', '#94a3b8');
      textH.textContent = `h=${node.height}`;
      gNode.appendChild(textH);

      gNodes.appendChild(gNode);
    }

    svgElement.appendChild(gLines);
    svgElement.appendChild(gNodes);
  }

  /**
   * Renderiza el Max-Heap en visualización de Árbol y de Vector Array
   */
  static renderPriorityHeap(containerTree, containerArray, heapInstance) {
    if (!heapInstance) return;
    const array = heapInstance.toArray();

    // 1. Renderizar Vector Array
    if (containerArray) {
      containerArray.innerHTML = '';
      if (array.length === 0) {
        containerArray.innerHTML = '<span class="text-xs text-slate-400">Cola de prioridad vacía</span>';
      } else {
        array.forEach((item, idx) => {
          const badge = document.createElement('div');
          badge.className = `flex-shrink-0 flex flex-col items-center justify-center p-2 rounded border text-xs ${
            idx === 0
              ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold shadow-sm'
              : 'bg-white border-slate-200 text-slate-700'
          }`;
          badge.innerHTML = `
            <div class="flex items-center gap-1">
              <span class="text-[10px] text-slate-400">#${idx}</span>
              <span class="font-bold text-indigo-600">P${item.priority}</span>
            </div>
            <div class="truncate max-w-[110px] font-medium" title="${item.title}">${item.title}</div>
            <div class="text-[10px] text-slate-500 font-mono">${minutesToTime(item.low)} - ${minutesToTime(item.high)}</div>
          `;
          containerArray.appendChild(badge);
        });
      }
    }

    // 2. Renderizar Árbol del Heap en SVG
    if (containerTree) {
      containerTree.innerHTML = '';
      if (array.length === 0) {
        containerTree.innerHTML = `
          <text x="50%" y="50%" text-anchor="middle" fill="#94a3b8" font-size="12">
            Max-Heap vacío
          </text>
        `;
        return;
      }

      const svgWidth = 600;
      const svgHeight = 220;
      containerTree.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);

      const gLines = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const gNodes = document.createElementNS('http://www.w3.org/2000/svg', 'g');

      // Calcular posiciones de hasta 15 nodos para visualización clara
      const maxNodesToDraw = Math.min(array.length, 15);
      const coords = [];

      for (let i = 0; i < maxNodesToDraw; i++) {
        const level = Math.floor(Math.log2(i + 1));
        const indexInLevel = i - (Math.pow(2, level) - 1);
        const totalInLevel = Math.pow(2, level);
        const segment = svgWidth / (totalInLevel + 1);
        const x = segment * (indexInLevel + 1);
        const y = 35 + level * 55;
        coords.push({ x, y, item: array[i], index: i });
      }

      // Dibujar aristas del heap
      for (let i = 0; i < maxNodesToDraw; i++) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;

        if (left < maxNodesToDraw) {
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', coords[i].x);
          line.setAttribute('y1', coords[i].y);
          line.setAttribute('x2', coords[left].x);
          line.setAttribute('y2', coords[left].y);
          line.setAttribute('stroke', '#cbd5e1');
          line.setAttribute('stroke-width', '1.5');
          gLines.appendChild(line);
        }
        if (right < maxNodesToDraw) {
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', coords[i].x);
          line.setAttribute('y1', coords[i].y);
          line.setAttribute('x2', coords[right].x);
          line.setAttribute('y2', coords[right].y);
          line.setAttribute('stroke', '#cbd5e1');
          line.setAttribute('stroke-width', '1.5');
          gLines.appendChild(line);
        }
      }

      // Dibujar nodos
      coords.forEach(({ x, y, item, index }) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('transform', `translate(${x}, ${y})`);

        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('r', '18');
        circle.setAttribute('fill', index === 0 ? '#fef3c7' : '#ffffff');
        circle.setAttribute('stroke', index === 0 ? '#d97706' : '#6366f1');
        circle.setAttribute('stroke-width', index === 0 ? '2.5' : '1.5');
        circle.setAttribute('filter', 'drop-shadow(0 1px 3px rgba(0,0,0,0.1))');
        g.appendChild(circle);

        const textPrio = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textPrio.setAttribute('y', '4');
        textPrio.setAttribute('text-anchor', 'middle');
        textPrio.setAttribute('font-size', '11');
        textPrio.setAttribute('font-weight', 'bold');
        textPrio.setAttribute('fill', index === 0 ? '#b45309' : '#4338ca');
        textPrio.textContent = `P${item.priority}`;
        g.appendChild(textPrio);

        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('y', '27');
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('font-size', '9');
        label.setAttribute('fill', '#64748b');
        const truncated = (item.title || '').length > 10 ? item.title.substr(0, 9) + '..' : item.title;
        label.textContent = truncated;
        g.appendChild(label);

        gNodes.appendChild(g);
      });

      containerTree.appendChild(gLines);
      containerTree.appendChild(gNodes);
    }
  }

  /**
   * Renderiza el Grafo de Conflictos (Interval Graph) y la Coloración
   */
  static renderConflictGraph(svgElement, conflictGraph, resourceColors = {}) {
    if (!svgElement || !conflictGraph) return;
    svgElement.innerHTML = '';

    const events = conflictGraph.events;
    if (events.length === 0) {
      svgElement.innerHTML = '<text x="50%" y="50%" text-anchor="middle" fill="#94a3b8">No hay eventos para generar el grafo</text>';
      return;
    }

    const width = 600;
    const height = 320;
    svgElement.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 45;

    // Colocar nodos en círculo
    const nodeCoords = new Map();
    events.forEach((ev, idx) => {
      const angle = (idx / events.length) * 2 * Math.PI - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      nodeCoords.set(ev.id, { x, y, event: ev });
    });

    const gEdges = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const gNodes = document.createElementNS('http://www.w3.org/2000/svg', 'g');

    // Dibujar aristas de conflicto
    for (const [u, v] of conflictGraph.edges) {
      const p1 = nodeCoords.get(u);
      const p2 = nodeCoords.get(v);
      if (p1 && p2) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', p1.x);
        line.setAttribute('y1', p1.y);
        line.setAttribute('x2', p2.x);
        line.setAttribute('y2', p2.y);
        line.setAttribute('stroke', '#fca5a5');
        line.setAttribute('stroke-width', '1.5');
        line.setAttribute('stroke-dasharray', '3,3');
        gEdges.appendChild(line);
      }
    }

    // Dibujar vértices coloreados
    nodeCoords.forEach(({ x, y, event }) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${x}, ${y})`);

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', '16');

      const assignedColor = resourceColors[event.id] || '#64748b';
      circle.setAttribute('fill', assignedColor);
      circle.setAttribute('stroke', '#ffffff');
      circle.setAttribute('stroke-width', '2');
      circle.setAttribute('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.15))');
      g.appendChild(circle);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('y', '4');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '9');
      text.setAttribute('font-weight', 'bold');
      text.setAttribute('fill', '#ffffff');
      text.textContent = `P${event.priority}`;
      g.appendChild(text);

      // Label título
      const titleText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      titleText.setAttribute('y', y > centerY ? '26' : '-20');
      titleText.setAttribute('text-anchor', 'middle');
      titleText.setAttribute('font-size', '9');
      titleText.setAttribute('font-weight', '500');
      titleText.setAttribute('fill', '#334155');
      const shortTitle = event.title.length > 12 ? event.title.substr(0, 10) + '..' : event.title;
      titleText.textContent = shortTitle;
      g.appendChild(titleText);

      gNodes.appendChild(g);
    });

    svgElement.appendChild(gEdges);
    svgElement.appendChild(gNodes);
  }
}
