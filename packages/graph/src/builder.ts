import {
  Symbol,
  SymbolReference,
  CallGraphNode,
  CallEdge,
  InheritanceChain,
  SymbolIndex,
  ReferenceType,
  SymbolType,
} from '@source-reader/shared';

export class SymbolGraphBuilder {
  private symbols = new Map<string, Symbol>();
  private references = new Map<string, SymbolReference[]>();
  private callGraph = new Map<string, CallGraphNode>();
  private inheritance = new Map<string, InheritanceChain>();

  addSymbol(symbol: Symbol) {
    this.symbols.set(symbol.id, symbol);
  }

  addReference(ref: SymbolReference) {
    if (!this.references.has(ref.fromSymbolId)) {
      this.references.set(ref.fromSymbolId, []);
    }
    this.references.get(ref.fromSymbolId)!.push(ref);
  }

  buildCallGraph() {
    this.symbols.forEach((symbol) => {
      if (
        symbol.type === SymbolType.FUNCTION ||
        symbol.type === SymbolType.METHOD
      ) {
        const refs = this.references.get(symbol.id) || [];
        const calls: CallEdge[] = refs
          .filter((r) => r.referenceType === ReferenceType.CALL)
          .map((r) => {
            const target = this.symbols.get(r.toSymbolId)!;
            return {
              targetSymbolId: r.toSymbolId,
              targetName: target.name,
              targetFile: target.fileId,
              line: r.line,
            };
          });

        const calledBy: CallEdge[] = [];
        this.references.forEach((refList, fromId) => {
          refList
            .filter(
              (r) =>
                r.toSymbolId === symbol.id &&
                r.referenceType === ReferenceType.CALL
            )
            .forEach((r) => {
              const caller = this.symbols.get(fromId)!;
              calledBy.push({
                targetSymbolId: fromId,
                targetName: caller.name,
                targetFile: caller.fileId,
                line: r.line,
              });
            });
        });

        this.callGraph.set(symbol.id, {
          symbolId: symbol.id,
          name: symbol.name,
          type: symbol.type,
          file: symbol.fileId,
          calls,
          calledBy,
        });
      }
    });
  }

  buildInheritanceChains() {
    this.symbols.forEach((symbol) => {
      if (symbol.type === SymbolType.CLASS) {
        const refs = this.references.get(symbol.id) || [];

        const extendsRefs = refs.filter(
          (r) => r.referenceType === ReferenceType.INHERITANCE
        );
        const implementsRefs = refs.filter(
          (r) => r.referenceType === ReferenceType.IMPLEMENTATION
        );

        const extendedBy: string[] = [];
        const implementedBy: string[] = [];

        this.references.forEach((refList) => {
          refList.forEach((r) => {
            if (r.toSymbolId === symbol.id) {
              if (r.referenceType === ReferenceType.INHERITANCE) {
                extendedBy.push(r.fromSymbolId);
              } else if (r.referenceType === ReferenceType.IMPLEMENTATION) {
                implementedBy.push(r.fromSymbolId);
              }
            }
          });
        });

        this.inheritance.set(symbol.id, {
          symbolId: symbol.id,
          name: symbol.name,
          extends: extendsRefs.map((r) => r.toSymbolId),
          implements: implementsRefs.map((r) => r.toSymbolId),
          extendedBy,
          implementedBy,
        });
      }
    });
  }

  getIndex(): SymbolIndex {
    return {
      symbols: this.symbols,
      references: this.references,
      callGraph: this.callGraph,
      inheritance: this.inheritance,
    };
  }

  findCallers(symbolId: string): CallEdge[] {
    const node = this.callGraph.get(symbolId);
    return node?.calledBy || [];
  }

  findCallees(symbolId: string): CallEdge[] {
    const node = this.callGraph.get(symbolId);
    return node?.calls || [];
  }

  findImplementations(symbolId: string): string[] {
    const chain = this.inheritance.get(symbolId);
    return chain?.implementedBy || [];
  }

  findDefinition(symbolName: string, fileId: string): Symbol | null {
    for (const symbol of this.symbols.values()) {
      if (symbol.name === symbolName && symbol.fileId === fileId) {
        return symbol;
      }
    }
    return null;
  }

  findAllReferences(symbolId: string): SymbolReference[] {
    const refs: SymbolReference[] = [];
    
    // Direct references from this symbol
    const direct = this.references.get(symbolId) || [];
    refs.push(...direct);

    // References TO this symbol
    this.references.forEach((refList) => {
      refs.push(...refList.filter((r) => r.toSymbolId === symbolId));
    });

    return refs;
  }
}

export function buildSymbolIndex(
  symbols: Symbol[],
  references: SymbolReference[]
): SymbolIndex {
  const builder = new SymbolGraphBuilder();

  symbols.forEach((s) => builder.addSymbol(s));
  references.forEach((r) => builder.addReference(r));

  builder.buildCallGraph();
  builder.buildInheritanceChains();

  return builder.getIndex();
}
