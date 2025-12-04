/**
 * Chennai Metro Route Finding Algorithm
 * Uses BFS for shortest path with line change consideration
 */

const MetroGraph = (function() {
    
    // Build adjacency graph from stations
    function buildGraph() {
        const stations = MetroData.getActiveStations();
        const graph = {};
        
        // Initialize graph nodes
        stations.forEach(station => {
            graph[station.id] = {
                station: station,
                neighbors: []
            };
        });
        
        // Build connections for each line
        const lines = MetroData.getActiveLines();
        
        lines.forEach(line => {
            const lineStations = stations
                .filter(s => s.line === line.id)
                .sort((a, b) => a.order - b.order);
            
            // Connect consecutive stations
            for (let i = 0; i < lineStations.length - 1; i++) {
                const current = lineStations[i];
                const next = lineStations[i + 1];
                
                // Add bidirectional connections
                if (graph[current.id]) {
                    graph[current.id].neighbors.push({
                        stationId: next.id,
                        line: line.id,
                        distance: calculateDistance(current, next)
                    });
                }
                if (graph[next.id]) {
                    graph[next.id].neighbors.push({
                        stationId: current.id,
                        line: line.id,
                        distance: calculateDistance(current, next)
                    });
                }
            }
        });
        
        // Connect interchange stations (same physical location, different lines)
        connectInterchangeStations(graph, stations);
        
        return graph;
    }
    
    // Calculate distance between two stations (in km)
    function calculateDistance(station1, station2) {
        if (!station1.lat || !station2.lat) {
            // Default distance if coordinates not available
            return 1.5;
        }
        
        const R = 6371; // Earth's radius in km
        const dLat = toRad(station2.lat - station1.lat);
        const dLng = toRad(station2.lng - station1.lng);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(toRad(station1.lat)) * Math.cos(toRad(station2.lat)) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
    
    function toRad(deg) {
        return deg * (Math.PI / 180);
    }
    
    // Connect interchange stations (Chennai Central, Alandur)
    function connectInterchangeStations(graph, stations) {
        const interchangeGroups = {};
        
        // Group stations by interchange location
        stations.filter(s => s.isInterchange).forEach(station => {
            // Use name similarity to group interchange stations
            const baseName = station.name.replace(/\s*(Metro|Station)?\s*$/i, '').trim();
            
            if (!interchangeGroups[baseName]) {
                interchangeGroups[baseName] = [];
            }
            interchangeGroups[baseName].push(station);
        });
        
        // Also check by proximity (within 200 meters)
        const interchangeStations = stations.filter(s => s.isInterchange);
        for (let i = 0; i < interchangeStations.length; i++) {
            for (let j = i + 1; j < interchangeStations.length; j++) {
                const dist = calculateDistance(interchangeStations[i], interchangeStations[j]);
                if (dist < 0.3) { // Within 300 meters
                    // Connect these stations
                    if (graph[interchangeStations[i].id] && graph[interchangeStations[j].id]) {
                        // Check if not already connected
                        const existingI = graph[interchangeStations[i].id].neighbors.find(
                            n => n.stationId === interchangeStations[j].id
                        );
                        if (!existingI) {
                            graph[interchangeStations[i].id].neighbors.push({
                                stationId: interchangeStations[j].id,
                                line: 'interchange',
                                distance: 0.1, // Walking distance
                                isInterchange: true
                            });
                        }
                        
                        const existingJ = graph[interchangeStations[j].id].neighbors.find(
                            n => n.stationId === interchangeStations[i].id
                        );
                        if (!existingJ) {
                            graph[interchangeStations[j].id].neighbors.push({
                                stationId: interchangeStations[i].id,
                                line: 'interchange',
                                distance: 0.1,
                                isInterchange: true
                            });
                        }
                    }
                }
            }
        }
    }
    
    // BFS to find shortest path
    function findShortestPath(fromId, toId) {
        if (fromId === toId) {
            return {
                found: true,
                path: [fromId],
                stations: [MetroData.getStationById(fromId)],
                distance: 0,
                lineChanges: 0,
                lines: [],
                segments: []
            };
        }
        
        const graph = buildGraph();
        
        if (!graph[fromId] || !graph[toId]) {
            return { found: false, error: 'Station not found' };
        }
        
        const queue = [{
            stationId: fromId,
            path: [fromId],
            distance: 0,
            lines: [],
            currentLine: null
        }];
        
        const visited = new Set();
        visited.add(fromId);
        
        while (queue.length > 0) {
            const current = queue.shift();
            
            if (current.stationId === toId) {
                return buildRouteResult(current, graph);
            }
            
            const node = graph[current.stationId];
            if (!node) continue;
            
            for (const neighbor of node.neighbors) {
                if (!visited.has(neighbor.stationId)) {
                    visited.add(neighbor.stationId);
                    
                    const newLines = [...current.lines];
                    if (neighbor.line !== 'interchange' && 
                        (newLines.length === 0 || newLines[newLines.length - 1] !== neighbor.line)) {
                        newLines.push(neighbor.line);
                    }
                    
                    queue.push({
                        stationId: neighbor.stationId,
                        path: [...current.path, neighbor.stationId],
                        distance: current.distance + neighbor.distance,
                        lines: newLines,
                        currentLine: neighbor.line
                    });
                }
            }
        }
        
        return { found: false, error: 'No route found' };
    }
    
    // Build detailed route result
    function buildRouteResult(pathData, graph) {
        const stations = pathData.path.map(id => MetroData.getStationById(id));
        const segments = [];
        let currentSegment = null;
        
        for (let i = 0; i < pathData.path.length - 1; i++) {
            const currentId = pathData.path[i];
            const nextId = pathData.path[i + 1];
            const currentStation = stations[i];
            const nextStation = stations[i + 1];
            
            // Find the connection between these stations
            const connection = graph[currentId].neighbors.find(n => n.stationId === nextId);
            const line = connection ? connection.line : 'unknown';
            
            if (!currentSegment || currentSegment.line !== line) {
                if (currentSegment) {
                    segments.push(currentSegment);
                }
                currentSegment = {
                    line: line,
                    lineInfo: MetroData.getLineById(line),
                    stations: [currentStation],
                    isInterchange: line === 'interchange'
                };
            }
            
            currentSegment.stations.push(nextStation);
        }
        
        if (currentSegment) {
            segments.push(currentSegment);
        }
        
        // Count line changes (excluding interchange walks)
        const lineChanges = segments.filter(s => !s.isInterchange).length - 1;
        
        return {
            found: true,
            path: pathData.path,
            stations: stations,
            distance: Math.round(pathData.distance * 100) / 100,
            lineChanges: Math.max(0, lineChanges),
            lines: pathData.lines.filter(l => l !== 'interchange'),
            segments: segments,
            stationCount: pathData.path.length,
            estimatedTime: calculateEstimatedTime(pathData.distance, lineChanges)
        };
    }
    
    // Calculate estimated travel time
    function calculateEstimatedTime(distance, lineChanges) {
        // Average speed: 35 km/h, plus 2 minutes per station, plus 5 minutes per line change
        const travelTime = (distance / 35) * 60; // in minutes
        const lineChangeTime = lineChanges * 5;
        const totalTime = Math.ceil(travelTime + lineChangeTime);
        return Math.max(totalTime, 5); // Minimum 5 minutes
    }
    
    // Get all possible routes (for advanced routing)
    function findAllPaths(fromId, toId, maxPaths = 3) {
        const graph = buildGraph();
        const paths = [];
        
        function dfs(currentId, path, distance, visited, lines) {
            if (paths.length >= maxPaths) return;
            
            if (currentId === toId) {
                paths.push({
                    path: [...path],
                    distance: distance,
                    lines: [...lines]
                });
                return;
            }
            
            if (path.length > 30) return; // Limit path length
            
            const node = graph[currentId];
            if (!node) return;
            
            for (const neighbor of node.neighbors) {
                if (!visited.has(neighbor.stationId)) {
                    visited.add(neighbor.stationId);
                    
                    const newLines = [...lines];
                    if (neighbor.line !== 'interchange' && 
                        (newLines.length === 0 || newLines[newLines.length - 1] !== neighbor.line)) {
                        newLines.push(neighbor.line);
                    }
                    
                    dfs(
                        neighbor.stationId,
                        [...path, neighbor.stationId],
                        distance + neighbor.distance,
                        visited,
                        newLines
                    );
                    
                    visited.delete(neighbor.stationId);
                }
            }
        }
        
        const visited = new Set([fromId]);
        dfs(fromId, [fromId], 0, visited, []);
        
        return paths.map(p => buildRouteResult(p, graph)).filter(r => r.found);
    }
    
    // Get neighbors of a station
    function getNeighbors(stationId) {
        const graph = buildGraph();
        const node = graph[stationId];
        
        if (!node) return [];
        
        return node.neighbors.map(n => ({
            station: MetroData.getStationById(n.stationId),
            line: n.line,
            distance: n.distance
        }));
    }
    
    // Validate if a route is possible
    function isRouteValid(fromId, toId) {
        const result = findShortestPath(fromId, toId);
        return result.found;
    }
    
    // Public API
    return {
        buildGraph,
        findShortestPath,
        findAllPaths,
        getNeighbors,
        isRouteValid,
        calculateDistance,
        calculateEstimatedTime
    };
})();

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MetroGraph;
}
