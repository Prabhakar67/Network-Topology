import { useCallback, useEffect, useState, useRef } from "react";
import ReactFlow, {
    Background,
    Controls,
    MiniMap,
    ReactFlowProvider,
    useReactFlow,
    applyNodeChanges,
    type Node,
    type Edge,
} from "reactflow";
import "reactflow/dist/style.css";

import { useDevices } from "../../../hooks/useDevices";
import { useConnections } from "../../../hooks/useConnections";

import DeviceNode from "../DeviceNode";
import ConnectionEdge from "../ConnectionEdge/ConnectionEdge";
import AnimatedEdge from "../AnimatedEdge/AnimatedEdge";
import ConnectionLine from "../ConnectionLine/ConnectionLine";

import Drawer from "../../ui/Drawer/Drawer";
import DeviceDrawer from "../../ui/Drawer/DeviceDrawer";
import ConnectionDrawer from "../../ui/Drawer/ConnectionDrawer";

import DeviceFilters from "../../devices/DeviceFilters";

import deviceService from "../../../services/deviceService";
import connectionService from "../../../services/connectionService";

import { notify } from "../../ui/Toast/toast";
import ButtonComponent from "../../ui/Button/Button";
import { useFilteredDevices } from "../../../hooks/useFilteredDevices";
import { getLayoutedNodes } from "../../../utils/layout";

const createEmptyDevice = () => ({
    name: "",
    type: "server",
    status: "online",
    ip_address: "",
    position_x: 200,
    position_y: 200,
});

const nodeTypes = {
    device: DeviceNode,
};

const edgeTypes = {
    animated: AnimatedEdge,
};

function TopologyCanvasInner() {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [selectedDevice, setSelectedDevice] = useState<any>(null);
    const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const loadInputRef = useRef<HTMLInputElement>(null);

    const { fitView, zoomIn, zoomOut } = useReactFlow();
    const { devices, refresh: refreshDevices } = useDevices();
    const { connections, refresh: refreshConnections } = useConnections();


    const filteredDevices = useFilteredDevices(
        devices,
        searchTerm,
        statusFilter
    );

    useEffect(() => {
        const formattedNodes: Node[] = filteredDevices.map((device) => ({
            id: String(device.id),
            type: "device",
            position: {
                x: device.position_x,
                y: device.position_y,
            },
            data: {
                label: device.name,
                status: device.status,
                onClick: async () => {
                    const fullDevice = await deviceService.getById(device.id);
                    setSelectedDevice(fullDevice);
                },
            },
        }));

        setNodes(formattedNodes);
    }, [filteredDevices]);

    const { edges, onConnect } = ConnectionEdge({
        connections,
        onEdgeClick: setSelectedEdge,
        refreshConnections,
    });

    const onNodesChange = useCallback((changes: any) => {
        setNodes((nds) => applyNodeChanges(changes, nds));
    }, []);

    const onNodeDragStop = useCallback(
        async (_: any, node: Node) => {
            try {
                await deviceService.updatePosition(
                    Number(node.id),
                    node.position.x,
                    node.position.y
                );
                if (node.dragging) {
                    notify.success("Device position updated successfully");
                };
            } catch (error) {
                console.error("Position update failed", error);
                notify.error("Failed to update device position");
            }
        },
        []
    );

    const handleAddDevice = useCallback(() => {
        setSelectedDevice(createEmptyDevice());
    }, []);

    const handleSaveDevice = async (device: any) => {
        try {
            if (device.id) {
                await deviceService.update(device.id, device);
                notify.success("Device updated successfully");
            } else {
                await deviceService.create(device);
                notify.success("Device added successfully");
            }

            await refreshDevices();
            setSelectedDevice(null);
        } catch (error) {
            console.error("Save device failed", error);
            notify.error("Failed to save device");
        }
    };

    const handleDeleteDevice = async (id: number) => {
        try {
            await deviceService.delete(id);
            await refreshDevices();
            setSelectedDevice(null);
            notify.success("Device deleted successfully");
        } catch (error) {
            console.error("Delete device failed", error);
            notify.error("Failed to delete device");
        }
    };

    const handleSaveConnection = async (edge: any) => {
        try {
            await connectionService.update(Number(edge.id), {
                label: edge.label,
            });
            await refreshConnections();
            setSelectedEdge(null);
            notify.success("Connection updated successfully");
        } catch (error) {
            console.error("Update connection failed", error);
            notify.error("Failed to update connection");
        }
    };

    const handleDeleteConnection = async (id: number) => {
        try {
            await connectionService.delete(id);
            await refreshConnections();
            setSelectedEdge(null);
            notify.success("Connection deleted successfully");
        } catch (error) {
            console.error("Delete connection failed", error);
            notify.error("Failed to delete connection");
        }
    };

    const handleAutoLayout = useCallback(async () => {
        const layouted = getLayoutedNodes(nodes, edges);
        setNodes(layouted);
        try {
            for (const node of layouted) {
                await deviceService.updatePosition(
                    Number(node.id),
                    node.position.x,
                    node.position.y
                );
            }
            await refreshDevices();
            notify.success("Layout applied and saved");
        } catch (e) {
            console.error(e);
            notify.error("Failed to save layout");
        }
    }, [nodes, edges, refreshDevices]);

    const handleExportTopology = useCallback(() => {
        const payload = { devices, connections, exportedAt: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `topology-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        notify.success("Topology exported");
    }, [devices, connections]);

    const handleImportTopology = useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
                const text = await file.text();
                const { devices: importedDevices, connections: importedConnections } = JSON.parse(text);
                if (!Array.isArray(importedDevices) || !Array.isArray(importedConnections)) {
                    notify.error("Invalid topology JSON");
                    return;
                }
                const oldToNewId: Record<number, number> = {};
                for (const d of importedDevices) {
                    const { id: oldId, created_at, updated_at, ...rest } = d;
                    const created = await deviceService.create({
                        ...rest,
                        position_x: rest.position_x ?? 100,
                        position_y: rest.position_y ?? 100,
                    });
                    if (oldId != null) oldToNewId[oldId] = created.id;
                }
                for (const c of importedConnections) {
                    const src = oldToNewId[c.source_device_id];
                    const tgt = oldToNewId[c.target_device_id];
                    if (typeof src === "number" && typeof tgt === "number")
                        await connectionService.create({
                            source_device_id: src,
                            target_device_id: tgt,
                            connection_type: c.connection_type || "ethernet",
                            bandwidth: c.bandwidth || "1Gbps",
                            label: c.label || "",
                            status: c.status || "online",
                        });
                }
                await refreshDevices();
                await refreshConnections();
                notify.success("Topology imported");
            } catch (err) {
                console.error(err);
                notify.error("Import failed");
            }
            e.target.value = "";
        },
        [refreshDevices, refreshConnections]
    );

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Delete" || e.key === "Backspace") {
                if (selectedEdge?.id) {
                    e.preventDefault();
                    handleDeleteConnection(Number(selectedEdge.id));
                }
            } else if (e.key === "Escape") {
                setSelectedDevice(null);
                setSelectedEdge(null);
            } else if (e.key === "+" || e.key === "=") {
                zoomIn();
            } else if (e.key === "-") {
                zoomOut();
            } else if (e.key === "0" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                fitView();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selectedEdge, handleDeleteConnection, zoomIn, zoomOut, fitView]);

    return (
        <div className="flex h-full w-full flex-col bg-gray-50 dark:bg-gray-900">
            <div className="flex flex-wrap items-center justify-center gap-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 py-2">
                <ButtonComponent
                    title="Add Device"
                    onClick={handleAddDevice}
                    className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 px-2 py-2 text-white"
                />
                <ButtonComponent
                    title="Auto layout"
                    onClick={handleAutoLayout}
                    className="bg-slate-600 hover:bg-slate-700 dark:bg-slate-500 dark:hover:bg-slate-600 px-2 py-2 text-white"
                />
                <ButtonComponent
                    title="Export JSON"
                    onClick={handleExportTopology}
                    className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 px-2 py-2 text-white"
                />
                <ButtonComponent
                    title="Load JSON"
                    onClick={() => loadInputRef.current?.click()}
                    className="bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 px-2 py-2 text-white"
                />
                <input
                    ref={loadInputRef}
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={handleImportTopology}
                />
                <DeviceFilters
                    onSearch={setSearchTerm}
                    onStatusFilter={setStatusFilter}
                />
                <span className="text-xs text-gray-500 dark:text-gray-400">
                    Del: delete connection · Esc: close · +/-: zoom · Ctrl+0: fit
                </span>
            </div>

            <div className="flex-1 min-h-0">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    nodeTypes={nodeTypes}
                    edgeTypes={edgeTypes}
                    onNodesChange={onNodesChange}
                    onConnect={onConnect}
                    onNodeDragStop={onNodeDragStop}
                    onEdgeClick={(_, edge) => setSelectedEdge(edge)}
                    connectionLineComponent={ConnectionLine}
                    fitView
                    className="bg-gray-50 dark:bg-gray-900"
                >
                    <Background className="dark:bg-gray-900" />
                    <Controls className="dark:[&_button]:bg-gray-700 dark:[&_button]:text-gray-200" />
                    <MiniMap
                        className="!bg-gray-200 dark:!bg-gray-800"
                        nodeColor={(n) => (n.data?.status === "online" ? "#22c55e" : "#94a3b8")}
                    />
                </ReactFlow>
            </div>

            {/* Device Drawer */}
            <Drawer
                open={!!selectedDevice}
                onClose={() => setSelectedDevice(null)}
            >
                {selectedDevice && (
                    <DeviceDrawer
                        device={selectedDevice}
                        onClose={() => setSelectedDevice(null)}
                        onSave={handleSaveDevice}
                        onDelete={handleDeleteDevice}
                    />
                )}
            </Drawer>

            {/* Connection Drawer */}
            <Drawer
                open={!!selectedEdge}
                onClose={() => setSelectedEdge(null)}
            >
                {selectedEdge && (
                    <ConnectionDrawer
                        edge={selectedEdge}
                        onClose={() => setSelectedEdge(null)}
                        onSave={handleSaveConnection}
                        onDelete={handleDeleteConnection}
                    />
                )}
            </Drawer>
        </div>
    );
}

function TopologyCanvas() {
    return (
        <ReactFlowProvider>
            <TopologyCanvasInner />
        </ReactFlowProvider>
    );
}

export default TopologyCanvas;

