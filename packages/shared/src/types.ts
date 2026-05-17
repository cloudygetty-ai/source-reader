export interface Symbol {
  id: string;
  fileId: string;
  name: string;
  type: SymbolType;
  startLine: number;
  endLine: number;
  signature?: string;
}

export enum SymbolType {
  FUNCTION = 'function',
  CLASS = 'class',
  METHOD = 'method',
  VARIABLE = 'variable',
  IMPORT = 'import',
  EXPORT = 'export',
  INTERFACE = 'interface',
  TYPE = 'type',
  ENUM = 'enum',
}

export interface SymbolReference {
  id: string;
  fromSymbolId: string;
  toSymbolId: string;
  referenceType: ReferenceType;
  line: number;
  column: number;
}

export enum ReferenceType {
  CALL = 'call',
  INSTANTIATION = 'instantiation',
  INHERITANCE = 'inheritance',
  IMPLEMENTATION = 'implementation',
  TYPE_REFERENCE = 'type_reference',
  IMPORT = 'import',
  READ = 'read',
  WRITE = 'write',
}

export interface CallGraphNode {
  symbolId: string;
  name: string;
  type: SymbolType;
  file: string;
  calls: CallEdge[];
  calledBy: CallEdge[];
}

export interface CallEdge {
  targetSymbolId: string;
  targetName: string;
  targetFile: string;
  line: number;
}

export interface InheritanceChain {
  symbolId: string;
  name: string;
  extends?: string[];
  implements?: string[];
  extendedBy: string[];
  implementedBy: string[];
}

export interface SymbolIndex {
  symbols: Map<string, Symbol>;
  references: Map<string, SymbolReference[]>;
  callGraph: Map<string, CallGraphNode>;
  inheritance: Map<string, InheritanceChain>;
}
