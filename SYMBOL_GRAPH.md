# Symbol Graph Layer

The symbol graph layer provides code intelligence features through cross-reference analysis.

## Core Concepts

### Symbol
A named entity in code: function, class, method, variable, type, interface.

```typescript
{
  id: "sym_123",
  fileId: "file_456",
  name: "processData",
  type: "function",
  startLine: 42,
  endLine: 58,
  signature: "(data: string[]) => Promise<Result>"
}
```

### Reference
A relationship between symbols.

```typescript
{
  fromSymbolId: "sym_123",  // processData
  toSymbolId: "sym_789",     // validateInput
  referenceType: "call",
  line: 45,
  column: 12
}
```

### Reference Types

- **call** — Function/method invocation
- **instantiation** — Class instantiation
- **inheritance** — Class extends another
- **implementation** — Class implements interface
- **type_reference** — Type usage
- **import** — Module import
- **read** — Variable read
- **write** — Variable write

## API Endpoints

### Get Symbols in File
```
GET /api/symbols/file/:fileId
```
Returns all symbols defined in a file.

### Find Symbol References
```
GET /api/symbols/:symbolId/references
```
Returns all references to/from a symbol.

### Get Call Graph
```
GET /api/symbols/:symbolId/call-graph
```
Returns call edges:
- `calls` — Functions this symbol calls
- `calledBy` — Functions that call this symbol

### Get Inheritance Chain
```
GET /api/symbols/:symbolId/inheritance
```
Returns inheritance relationships:
- `extends` — Base classes
- `implements` — Interfaces
- `extendedBy` — Derived classes
- `implementedBy` — Implementing classes

### Find Symbols by Name
```
GET /api/symbols/repo/:repositoryId/find?name=processData
```
Search for symbols by name across a repository.

## Use Cases

### 1. Find All Callers
```
GET /api/symbols/sym_123/call-graph

Response:
{
  "calledBy": [
    { "targetSymbolId": "sym_456", "targetName": "handler", "targetFile": "routes.ts", "line": 23 },
    { "targetSymbolId": "sym_789", "targetName": "controller", "targetFile": "api.ts", "line": 67 }
  ]
}
```

### 2. Find Implementations
```
GET /api/symbols/sym_interface_123/inheritance

Response:
{
  "implementedBy": [
    { "id": "sym_class_456", "name": "RedisCache", "fileId": "..." },
    { "id": "sym_class_789", "name": "MemoryCache", "fileId": "..." }
  ]
}
```

### 3. Find Definition
```
GET /api/symbols/repo/repo_123/find?name=UserService

Response: [
  {
    "id": "sym_service_123",
    "name": "UserService",
    "type": "class",
    "file": { "path": "/src/services/UserService.ts" }
  }
]
```

## Storage

### PostgreSQL Tables
- `Symbol` — Symbol definitions
- `SymbolReference` — Cross-references between symbols

### Indexes
- `Symbol.name` — Fast symbol lookup by name
- `Symbol.type` — Filter by symbol type
- `SymbolReference.fromSymbolId` — Outgoing references
- `SymbolReference.toSymbolId` — Incoming references
- `SymbolReference.referenceType` — Filter by reference type

## Performance

**Symbol extraction:** Performed during ingestion  
**Reference resolution:** Built incrementally  
**Query complexity:** O(1) for direct lookups, O(E) for graph traversal

## Mobile Integration

Call graphs and inheritance chains are computed **server-side** and returned as JSON.

Mobile app renders them using simple list views or WebView-based visualizations.

No D3/heavy graph libraries on mobile.
