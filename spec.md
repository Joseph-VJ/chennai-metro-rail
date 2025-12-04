Yes. Here is the same specification as a ready-to-save Markdown (`SPECIFICATION.md`) file.

You can copy everything from the next line down into a file named `SPECIFICATION.md`.

```markdown
# Metro Management System: Software Specification

## 1. Project Overview

The Metro Management System is an **offline, educational college project** designed to demonstrate fundamental software engineering principles including graph algorithms, data modeling, and user interface design. This self-contained application enables users to plan metro journeys by finding optimal routes between stations and calculating fares. It includes an administrative interface for building custom metro networks by defining stations and lines. The system operates entirely without internet connectivity, using local JSON files for data persistence, making it ideal for learning environments and demonstrating core computer science concepts such as graph traversal, pathfinding algorithms, and CRUD operations.

**Target Audience:** Students, educators, and developers learning software architecture, data structures, and algorithm implementation.

**Scope:** This is a demonstration project, not a production system. It excludes real-time data, authentication, cloud services, payment processing, and scalability features.

---

## 2. Data Models

### 2.1. Station

- **Description:** Represents a single stop in the metro system. Each station can be served by one or multiple metro lines and acts as a node in the metro network graph.
- **Attributes:**
  - `id`: String (Unique identifier, alphanumeric format, e.g., "STA001", "STA002")
  - `name`: String (Human-readable display name, e.g., "Central Park", "Market Street", "University Square")
  - `lines`: Array of Strings (List of line IDs that serve this station, e.g., ["RED", "BLU"]. Empty array if station is not yet connected to any line)

**Validation Rules:**
- `id` must be unique across all stations  
- `name` must not be empty and should be limited to 100 characters  
- `lines` array can contain duplicate values if the same line passes through the station multiple times (loop scenario), though this is uncommon  

**Example Instance:**
```
{
  "id": "STA001",
  "name": "Central Park",
  "lines": ["RED", "BLU"]
}
```

---

### 2.2. Line

- **Description:** Represents a metro line (route) with a unique identifier and color designation. A line connects multiple stations in a specific sequential order, forming a path through the metro network.
- **Attributes:**
  - `id`: String (Unique identifier, typically a color code or name abbreviation, e.g., "RED", "BLU", "GRN", "YEL")
  - `name`: String (Human-readable display name, e.g., "Red Line", "Blue Line", "Green Line")
  - `color`: String (Hex color code for UI visualization, e.g., "#FF0000" for red, "#0000FF" for blue; optional but recommended)
  - `stations`: Array of Strings (An ordered list of station IDs representing the line's route from start to end, e.g., ["STA001", "STA002", "STA003"])

**Validation Rules:**
- `id` must be unique across all lines  
- `name` must not be empty  
- `stations` array must contain at least 2 stations to form a valid line  
- Station IDs in `stations` array must reference existing stations in the system  

**Bidirectional Travel Assumption:**  
The system assumes that metro lines allow bidirectional travel (trains run in both directions). Therefore, if the `stations` array is ["STA001", "STA002", "STA003"], passengers can travel from STA001→STA002→STA003 OR in reverse STA003→STA002→STA001.

**Example Instance:**
```
{
  "id": "RED",
  "name": "Red Line",
  "color": "#FF0000",
  "stations": ["STA001", "STA002", "STA003", "STA004"]
}
```

---

### 2.3. Ticket

- **Description:** Represents a ticket for a single journey. This is a transient data object generated at runtime when a user plans a trip. Tickets are NOT persisted to files in this basic version but can be extended to include ticket history if needed.
- **Attributes:**
  - `ticketId`: String (Unique identifier for the ticket, e.g., "TKT-20231204-1130-4927")
  - `startStationId`: String (ID of the departure station)
  - `startStationName`: String (Display name of the departure station)
  - `endStationId`: String (ID of the destination station)
  - `endStationName`: String (Display name of the destination station)
  - `route`: Array of Strings (Ordered list of station IDs representing the complete journey path, including start and end stations)
  - `routeNames`: Array of Strings (Ordered list of station names corresponding to the `route` array)
  - `stops`: Integer (Total number of stations in the route, including start and end)
  - `fare`: Number (Calculated fare amount in currency units, e.g., 2.75)
  - `timestamp`: String (ISO 8601 format timestamp, e.g., "2023-12-04T11:30:00Z")

**Validation Rules:**
- `startStationId` and `endStationId` must reference valid existing stations  
- `startStationId` and `endStationId` must be different  
- `route` array must have at least 2 elements  
- `stops` must equal the length of the `route` array  
- `fare` must be a positive number  

**Example Instance:**
```
{
  "ticketId": "TKT-20231204-1130-4927",
  "startStationId": "STA001",
  "startStationName": "Central Park",
  "endStationId": "STA004",
  "endStationName": "River Plaza",
  "route": ["STA001", "STA002", "STA003", "STA004"],
  "routeNames": ["Central Park", "Market Street", "University Square", "River Plaza"],
  "stops": 4,
  "fare": 3.25,
  "timestamp": "2023-12-04T11:30:00Z"
}
```

---

## 3. Data Persistence

### 3.1. Storage Mechanism

The system's state (all stations and lines) will be persisted in **local JSON files**. These files serve as the database for the application. The application will read these files during startup to construct its internal representation of the metro network (graph data structure) and will write to these files when the admin modifies the network.

- **File Location:** `data/` directory at the project root.  
- **File Format:** JSON, for readability and easy parsing.

---

### 3.2. File Structure Definitions

#### 3.2.1. `stations.json`

Stores an array of all station objects.

**Format:**
```
[
  {
    "id": "STA001",
    "name": "Central Park",
    "lines": ["RED", "BLU"]
  },
  {
    "id": "STA002",
    "name": "Market Street",
    "lines": ["RED"]
  },
  {
    "id": "STA003",
    "name": "University Square",
    "lines": ["RED", "GRN"]
  },
  {
    "id": "STA004",
    "name": "River Plaza",
    "lines": ["RED"]
  },
  {
    "id": "STA005",
    "name": "Downtown Hub",
    "lines": ["BLU", "GRN"]
  }
]
```

If the file does not exist or is empty, the application creates it with `[]` and informs the user to populate data via the Admin Panel.

---

#### 3.2.2. `lines.json`

Stores an array of all line objects.

**Format:**
```
[
  {
    "id": "RED",
    "name": "Red Line",
    "color": "#FF0000",
    "stations": ["STA001", "STA002", "STA003", "STA004"]
  },
  {
    "id": "BLU",
    "name": "Blue Line",
    "color": "#0000FF",
    "stations": ["STA001", "STA005"]
  },
  {
    "id": "GRN",
    "name": "Green Line",
    "color": "#00FF00",
    "stations": ["STA005", "STA003", "STA006"]
  }
]
```

If the file does not exist or is empty, the application creates it with `[]`.

---

### 3.3. Data Loading Process

On application startup:

1. Ensure `data/stations.json` and `data/lines.json` exist; create with `[]` if not.  
2. Read and parse JSON from both files.  
3. Validate structure and required fields.  
4. Construct an internal graph representation (adjacency list).  
5. If parsing fails or structure is invalid, show an error and prevent further use until fixed.

---

### 3.4. Data Saving Process

On Admin Panel operations (Add/Edit/Delete):

1. Modify in-memory station/line arrays.  
2. Validate all changes (IDs unique, references valid).  
3. Serialize data to JSON.  
4. Overwrite `stations.json` and/or `lines.json`.  
5. Show appropriate success or error messages.

No concurrency or locking is needed (single-user offline app).

---

## 4. Core Logic / Backend Features

### 4.1. RouteFinder Module

- **Inputs:** `startStationId` (String), `endStationId` (String)  
- **Output (RouteResult):**
  - `success`: Boolean  
  - `route`: Array of station IDs  
  - `stops`: Integer (length of route)  
  - `errorMessage`: String (if `success == false`)  

#### 4.1.1. Graph Construction

Graph model: **Undirected, unweighted graph** using an adjacency list.

- **Adjacency List:**  
  - Key: station ID  
  - Value: array/set of neighboring station IDs  

**Construction Algorithm:**

1. Initialize empty adjacency list `graph`.  
2. For each line in `lines.json`:
   - Let `stations = line.stations`.  
   - For each pair of consecutive stations `(A, B)`:
     - Add B to `graph[A]`.  
     - Add A to `graph[B]`.  
3. For stations present in `stations.json` but not in any line, ensure they appear in `graph` with an empty neighbor list.

**Example Adjacency List:**
```
{
  "STA001": ["STA002", "STA005"],
  "STA002": ["STA001", "STA003"],
  "STA003": ["STA002", "STA004", "STA005"],
  "STA004": ["STA003"],
  "STA005": ["STA001", "STA003"],
  "STA006": ["STA003"]
}
```

---

#### 4.1.2. BFS Algorithm (Shortest Route by Number of Stations)

Use **Breadth-First Search (BFS)** for shortest path in an unweighted graph.

**Function Signature:**
```
findRoute(startStationId: String, endStationId: String) -> RouteResult
```

**Algorithm:**

1. **Validation:**
   - If `startStationId` not in graph: return `success=false`, `errorMessage="Start station not found"`.  
   - If `endStationId` not in graph: return `success=false`, `errorMessage="End station not found"`.  
   - If `startStationId == endStationId`:  
     - Option A (allow): return `success=true`, `route=[startStationId]`, `stops=1`.  
     - Option B (disallow): return `success=false`, `errorMessage="Start and end station cannot be the same"`.  
   - Decide one behavior and keep it consistent.

2. **Initialize:**
   - `queue`: FIFO queue, initially `[startStationId]`.  
   - `visited`: set containing `startStationId`.  
   - `parent`: map; `parent[startStationId] = null`.  

3. **BFS Loop:**
   - While `queue` not empty:
     - Dequeue `current`.  
     - If `current == endStationId`:  
       - Reconstruct route by walking back via `parent` from `endStationId` to `startStationId`.  
       - Reverse the reconstructed list to get start→end order.  
       - Let `stops = route.length`.  
       - Return `success=true`, `route`, `stops`.  
     - For each `neighbor` in `graph[current]`:
       - If `neighbor` not in `visited`:
         - Add to `visited`.  
         - Set `parent[neighbor] = current`.  
         - Enqueue `neighbor`.  

4. **No Path Case:**
   - If BFS finishes without reaching `endStationId`, return:
     - `success=false`, `route=[]`, `stops=0`, `errorMessage="No route exists between the selected stations"`.

---

#### 4.1.3. Route Name Resolution

After computing the `route` IDs, resolve them to display names.

- **Function:** `getStationNames(routeIds: Array<String>) -> Array<String>`  
- For each ID, look up the corresponding station in loaded `stations` and append `station.name`.

The result is used for display in the UI.

---

### 4.2. FareCalculator Module

- **Inputs:** `numberOfStops` (Integer)  
- **Output:** `fare` (Number)  

**Fare Model (Simple Distance-Based):**

- `BASE_FARE` = 2.50  
- `PER_STOP_CHARGE` = 0.25  
- `AdditionalStops = numberOfStops - 1` (stations after the first)  

**Formula:**
```
fare = BASE_FARE + (AdditionalStops * PER_STOP_CHARGE)
```

**Examples:**

| Total Stops | Additional Stops | Fare Calculation              | Fare  |
|-------------|------------------|------------------------------|-------|
| 1           | 0                | 2.50 + 0 × 0.25              | 2.50 |
| 2           | 1                | 2.50 + 1 × 0.25              | 2.75 |
| 3           | 2                | 2.50 + 2 × 0.25              | 3.00 |
| 4           | 3                | 2.50 + 3 × 0.25              | 3.25 |
| 10          | 9                | 2.50 + 9 × 0.25              | 4.75 |

**Algorithm:**

1. Ensure `numberOfStops >= 1`.  
2. `additionalStops = numberOfStops - 1`.  
3. `fare = BASE_FARE + additionalStops * PER_STOP_CHARGE`.  
4. Round to 2 decimal places.  
5. Return `fare`.

---

### 4.3. TicketManager Module

#### 4.3.1. `issueTicket`

- **Inputs:**
  - `startStationId` (String)  
  - `endStationId` (String)  
  - `route` (Array<String>)  
  - `fare` (Number)  

- **Outputs:** `Ticket` object.

**Algorithm:**

1. Generate `ticketId` using date-time and a random component, e.g.:  
   - `"TKT-" + YYYYMMDD + "-" + HHMM + "-" + 4-digit-random`.  
2. Lookup `startStationName` and `endStationName` from stations list.  
3. Build `routeNames` by mapping all IDs in `route` to their names.  
4. Set `stops = route.length`.  
5. Set `timestamp` to current time in ISO 8601.  
6. Construct and return a `Ticket` as per section 2.3.

---

#### 4.3.2. `validateTicket`

- **Inputs:** `ticketObject` (Ticket)  
- **Output (ValidationResult):**
  - `valid`: Boolean  
  - `errorMessage`: String  

**Validation Rules:**

1. `ticketId` present and non-empty.  
2. `startStationId` and `endStationId` present and not equal.  
3. `route` is an array with length ≥ 2.  
4. `stops` equals `route.length`.  
5. `fare` is a positive number.  
6. `timestamp` present (optionally, check ISO 8601 format).

Return `valid=true` if all pass, else `valid=false` with an appropriate `errorMessage`.

---

## 5. User Interface (UI) Specification

### 5.1. Main View (Journey Planner)

**Purpose:** Let users plan a journey, see the route and fare.

Recommended technologies (examples, not mandatory):
- Desktop: Python + Tkinter, Java + Swing, C# + WinForms  
- Web: HTML/CSS/JS, optionally packaged with Electron for file access  

---

#### 5.1.1. Components

1. **Title/Header**
   - Text: "Metro Journey Planner"
   - Large, bold, centered or left-aligned.

2. **Start Station Selector**
   - Type: Dropdown or autocomplete text input.  
   - Label: "From" or "Departure Station".  
   - Options: All station names from `stations.json`, sorted.  

3. **End Station Selector**
   - Type: Dropdown or autocomplete text input.  
   - Label: "To" or "Destination Station".  
   - Options: Same as above.  
   - Validation: Should not be identical to start (if disallowed) or handled appropriately.

4. **Find Route Button**
   - Label: "Find Route".  
   - On click:
     1. Read selected start and end IDs.  
     2. Call `findRoute`.  
     3. If `success=true`:
        - Call `calculateFare(stops)`.  
        - Call `issueTicket(...)`.  
        - Display results.  
     4. If `success=false`:
        - Show error in error area.

5. **Results Display Area**
   - Shows:
     - Route (station names in order, e.g., "Central Park → Market Street → University Square → River Plaza").  
     - Total Stops (e.g., "Total Stops: 4").  
     - Fare (e.g., "Fare: ₹XX" or "$XX").  
     - Ticket ID and timestamp (optional).  

   **Example layout:**
   ```
   Your Route:
   ------------------
   Central Park
    ↓
   Market Street
    ↓
   University Square
    ↓
   River Plaza
   ------------------
   Total Stops: 4
   Fare: $3.25
   Ticket ID: TKT-20231204-1130-4927
   Generated: 2023-12-04 11:30 AM
   ```

6. **Error Message Area**
   - Text label or box, red text.  
   - Displays messages like:
     - "Please select both stations."  
     - "No route found between X and Y."  
     - "Error loading data. Check JSON files."

7. **Clear/Reset Button (Optional)**
   - Clears dropdowns and result text.

---

#### 5.1.2. User Flow

1. App starts, loads data, builds graph.  
2. User sees Main View with populated station selectors.  
3. User selects `From` and `To`.  
4. User clicks "Find Route".  
5. System validates inputs and runs BFS.  
6. If route found:
   - Fare calculated.  
   - Ticket issued.  
   - Details displayed.  
7. If no route or error:
   - Show error message.  
8. User may clear and search again.

---

### 5.2. Admin Panel View

**Purpose:** Manage stations and lines (CRUD). No authentication.

Can be a separate screen/tab or modal opened via an "Admin Panel" button.

---

#### 5.2.1. Station Management

**Components:**

1. **Station List**
   - Table columns:
     - Station ID  
     - Station Name  
     - Connected Lines (e.g., "RED, BLU")  
   - Each row has "Edit" and "Delete" buttons.  
   - If no stations: "No stations found. Add your first station."

2. **Add New Station Form**
   - Fields:
     - Station ID (text, e.g., "STA006")  
     - Station Name (text, e.g., "Airport Terminal")  
     - Connected Lines (multi-select or text, optional)  
   - Button: "Add Station".  
   - On submit:
     - Validate ID uniqueness, non-empty name.  
     - Append station to list.  
     - Save to `stations.json`.  
     - Refresh list and show success message.

3. **Edit Station**
   - When clicking "Edit":
     - Pre-fill form with selected station info.  
     - Allow changes to Name and Connected Lines.  
     - Optionally prevent editing ID (or handle all references if changed).  
   - On "Update Station":
     - Validate, update memory and `stations.json`, refresh list.

4. **Delete Station**
   - On "Delete":
     - Confirm dialog.  
     - If confirmed:
       - Remove station from stations list.  
       - Remove station ID from all lines’ `stations` arrays.  
       - Save `stations.json` and `lines.json`.  
       - Refresh list.

---

#### 5.2.2. Line Management

**Components:**

1. **Line List**
   - Table columns:
     - Line ID  
     - Line Name  
     - Color  
     - Number of Stations  
     - (Optional) Station sequence preview  
   - Each row has "Edit" and "Delete".

2. **Add New Line Form**
   - Fields:
     - Line ID (e.g., "YEL")  
     - Line Name (e.g., "Yellow Line")  
     - Color (e.g., "#FFFF00")  
     - Stations (ordered list of station IDs)  
       - UI: dual-list or drag-and-drop ordering recommended.  
   - Button: "Add Line".  
   - On submit:
     - Validate unique ID, non-empty name, minimum 2 stations, all station IDs valid.  
     - Create line object.  
     - For each station in line, ensure line ID appears in station’s `lines` array.  
     - Save `lines.json` and `stations.json`.  
     - Refresh list.

3. **Edit Line**
   - On "Edit":
     - Pre-fill Line ID (usually read-only), Name, Color, Stations.  
     - After update:
       - Validate all fields.  
       - Compute difference between old and new station lists.  
       - For removed stations: remove line ID from their `lines` arrays.  
       - For added stations: add line ID to their `lines` arrays.  
       - Save `lines.json` and `stations.json`, refresh list.

4. **Delete Line**
   - On "Delete":
     - Confirm.  
     - Remove line from lines array.  
     - Remove line ID from all stations’ `lines` arrays.  
     - Save `lines.json` and `stations.json`, refresh.

---

#### 5.2.3. Admin Panel Flow

Example: Adding a new line.

1. Open Admin Panel → Line Management.  
2. Fill form (ID, Name, Color, Stations in order).  
3. Click "Add Line".  
4. Data validated and saved, stations updated.  
5. Line appears in list, success message shown.  

---

## 6. Additional Features & Considerations

### 6.1. Data Validation and Error Handling

- Validate all form inputs (non-empty, correct format).  
- Handle missing/corrupt JSON gracefully (show message, disable main functions until fixed).  
- Prevent operations that break referential integrity (e.g., deleting station used in lines without cleanup).

---

### 6.2. Visual Feedback

- Optional loading messages during heavy operations.  
- Clear success/error banners or dialogs after admin operations.

---

### 6.3. Optional Enhancements

- Simple network graph visualization.  
- Highlight route visually.  
- Search/filter in station/line lists.  
- Export/Import entire network to a single JSON file.

---

### 6.4. Assumptions & Limitations

- All lines are bidirectional.  
- Fare depends only on number of stations, not time or distance.  
- No online features, no real-time updates.  
- Single-user, offline, file-based storage.  
- BFS optimizes station count, not travel time.

---

## 7. Testing Strategy

### 7.1. Unit Tests

- **RouteFinder:** BFS correctness, no-path cases, start=end, isolated nodes.  
- **FareCalculator:** different `numberOfStops`, rounding.  
- **TicketManager:** correct object creation, validation failure cases.

### 7.2. Integration Tests

- Data loading from JSON.  
- End-to-end flow: UI → Route → Fare → Ticket → Display.  
- Admin CRUD reflected correctly in JSON and main planner.

### 7.3. Sample Test Data

Stations:
```
[
  {"id": "STA001", "name": "Central Park", "lines": ["RED", "BLU"]},
  {"id": "STA002", "name": "Market Street", "lines": ["RED"]},
  {"id": "STA003", "name": "University Square", "lines": ["RED", "GRN"]},
  {"id": "STA004", "name": "River Plaza", "lines": ["RED"]},
  {"id": "STA005", "name": "Downtown Hub", "lines": ["BLU", "GRN"]},
  {"id": "STA006", "name": "Airport Terminal", "lines": ["GRN"]}
]
```

Lines:
```
[
  {"id": "RED", "name": "Red Line", "color": "#FF0000", "stations": ["STA001", "STA002", "STA003", "STA004"]},
  {"id": "BLU", "name": "Blue Line", "color": "#0000FF", "stations": ["STA001", "STA005"]},
  {"id": "GRN", "name": "Green Line", "color": "#00FF00", "stations": ["STA005", "STA003", "STA006"]}
]
```

Example Test Cases:

| ID    | Start   | End    | Expected Route (IDs)                        | Stops |
|-------|---------|--------|---------------------------------------------|-------|
| TC-01 | STA001  | STA004 | STA001 → STA002 → STA003 → STA004          | 4     |
| TC-02 | STA001  | STA005 | STA001 → STA005                             | 2     |
| TC-03 | STA005  | STA006 | STA005 → STA003 → STA006                   | 3     |
| TC-04 | STA001  | STA006 | e.g. STA001 → STA005 → STA003 → STA006     | 4     |

---

## 8. Conceptual Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      User Interface Layer                   │
│  ┌─────────────────────┐       ┌──────────────────────────┐ │
│  │   Main View         │       │   Admin Panel View       │ │
│  │ (Journey Planner)   │       │  (Network Management)    │ │
│  └──────────┬──────────┘       └────────────┬─────────────┘ │
└─────────────┼──────────────────────────────┼────────────────┘
              │                               │
              ▼                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    Business Logic Layer                     │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │ RouteFinder  │  │FareCalculator│  │ TicketManager    │   │
│  └──────────────┘  └─────────────┘  └──────────────────┘   │
└─────────────┬───────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Data Persistence Layer                  │
│  ┌────────────────┐              ┌────────────────┐         │
│  │ stations.json  │              │  lines.json    │         │
│  └────────────────┘              └────────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. Suggested Tech Stacks

- **Python + Tkinter** (recommended for beginners)  
- **Java + Swing/JavaFX**  
- **C# + WinForms/WPF**  
- **HTML/CSS/JS** (with Node/Electron if you need filesystem access)

---

## 10. Implementation Roadmap (High-Level)

1. **Week 1:** Project setup, data models, JSON load/save.  
2. **Week 2:** Graph construction, BFS, fare calculation, ticket logic, unit tests.  
3. **Week 3:** Main View UI and integration with backend.  
4. **Week 4:** Admin Panel UI and CRUD, JSON updates.  
5. **Week 5:** Integration testing, polish, optional enhancements.  
6. **Week 6:** Documentation, README, final demo.

---

## 11. Deliverables

- `SPECIFICATION.md` (this file)  
- Source code with clear structure and comments  
- `data/stations.json`, `data/lines.json` with sample network  
- User manual and developer notes  
- Test cases and report  
- Slides/demo video for presentation  

---

## 12. Conclusion

This specification fully defines an offline Metro Management System suitable for a college-level project. It covers data models, JSON persistence, BFS-based route finding, simple fare calculation, ticket generation, and two core UIs (Journey Planner and Admin Panel). A novice developer or code-generation AI can implement the system directly from this document without ambiguity.
```

If you want, I can also generate a shorter “student handout” DOC-style version (more narrative, less technical) in addition to this SPECIFICATION.