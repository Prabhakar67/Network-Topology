import {
    getSmoothStepPath,
    type ConnectionLineComponentProps,
} from "reactflow";

/**
 * Custom connection line shown while dragging from a handle (connection preview).
 */
export default function ConnectionLine({
    fromX,
    fromY,
    toX,
    toY,
    fromPosition,
    toPosition,
}: ConnectionLineComponentProps) {
    const [edgePath] = getSmoothStepPath({
        sourceX: fromX,
        sourceY: fromY,
        sourcePosition: fromPosition,
        targetX: toX,
        targetY: toY,
        targetPosition: toPosition,
    });

    return (
        <g>
            <path
                fill="none"
                stroke="#3b82f6"
                strokeWidth={2}
                d={edgePath}
                className="react-flow__connection-path"
            />
            <circle
                cx={toX}
                cy={toY}
                fill="#3b82f6"
                r={4}
                className="react-flow__connectionline"
            />
        </g>
    );
}
