import {
    getSmoothStepPath,
    type EdgeProps,
} from "reactflow";

/**
 * Edge with animated "packet" flow along the path (for online connections).
 */
export default function AnimatedEdge({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    markerEnd,
}: EdgeProps) {
    const [edgePath] = getSmoothStepPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
    });

    const isOnline = data?.status === "online";
    const stroke = isOnline ? "#22c55e" : "#94a3b8";

    return (
        <>
            {/* Base edge line */}
            <path
                id={id}
                d={edgePath}
                fill="none"
                stroke={stroke}
                strokeWidth={2}
                className="react-flow__edge-path"
            />
            {/* Animated dashed flow (when online) */}
            {isOnline && (
                <path
                    d={edgePath}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={2}
                    strokeDasharray="8 8"
                    className="animate-packet-flow"
                    style={{
                        animation: "packetFlow 1s linear infinite",
                    }}
                />
            )}
            {/* Moving packet dot (when online) */}
            {isOnline && (
                <circle r="4" fill="#22c55e" className="animate-packet-dot">
                    <animateMotion
                        dur="1.5s"
                        repeatCount="indefinite"
                        path={edgePath}
                    />
                </circle>
            )}
            {markerEnd}
        </>
    );
}
