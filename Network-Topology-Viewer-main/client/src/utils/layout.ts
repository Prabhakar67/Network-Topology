import dagre from "dagre";
import type { Node, Edge } from "reactflow";

const NODE_WIDTH = 140;
const NODE_HEIGHT = 60;
const GAP = 60;

/**
 * Compute layout positions for nodes using dagre (hierarchical).
 * Returns nodes with updated positions.
 */
export function getLayoutedNodes(nodes: Node[], edges: Edge[]): Node[] {
    const g = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: "TB", nodesep: GAP, ranksep: GAP });

    nodes.forEach((node) => {
        g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
    });

    edges.forEach((edge) => {
        g.setEdge(edge.source, edge.target);
    });

    dagre.layout(g);

    return nodes.map((node) => {
        const nodeWithPosition = g.node(node.id);
        if (nodeWithPosition) {
            return {
                ...node,
                position: {
                    x: nodeWithPosition.x - NODE_WIDTH / 2,
                    y: nodeWithPosition.y - NODE_HEIGHT / 2,
                },
            };
        }
        return node;
    });
}
